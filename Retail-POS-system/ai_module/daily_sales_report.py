#!/usr/bin/env python3
"""
Daily Sales Report Generator for Retail POS System

This script performs the following tasks:
1. Connects to Google Sheets containing daily sales data
2. Analyzes and summarizes the sales data (totals, top products, trends)
3. Generates a professional email with the summary
4. Sends the email using Gmail API
"""

import os
import sys
from datetime import datetime, timedelta
import pandas as pd
import numpy as np
from googleapiclient.discovery import build
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from google.auth.transport.requests import Request
from googleapiclient.errors import HttpError
import base64
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import matplotlib.pyplot as plt
import seaborn as sns
from io import BytesIO
import json
import pickle
from pathlib import Path

# Define the scopes needed for Google APIs
SCOPES = [
    'https://www.googleapis.com/auth/spreadsheets.readonly',
    'https://www.googleapis.com/auth/gmail.send'
]

# Configuration paths
SCRIPT_DIR = Path(__file__).parent
CONFIG_FILE = SCRIPT_DIR / 'config' / 'report_config.json'
CREDENTIALS_FILE = SCRIPT_DIR / 'config' / 'credentials.json'
TOKEN_FILE = SCRIPT_DIR / 'config' / 'token.pickle'
TEMP_DIR = SCRIPT_DIR / 'reports' / 'temp'

# Ensure temp directory exists
TEMP_DIR.mkdir(parents=True, exist_ok=True)

def load_config():
    """Load configuration from JSON file"""
    try:
        with open(CONFIG_FILE, 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        print(f"Config file not found at {CONFIG_FILE}")
        return {
            "spreadsheet_id": "",
            "sheet_name": "Sales",
            "email_recipients": [],
            "company_name": "Retail POS System",
            "currency": "$"
        }

def get_google_credentials():
    """Get and validate OAuth2 credentials for Google APIs"""
    creds = None
    
    # Check if token file exists
    if TOKEN_FILE.exists():
        with open(TOKEN_FILE, 'rb') as token:
            creds = pickle.load(token)
            
    # If credentials don't exist or are invalid, create new ones
    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            if not CREDENTIALS_FILE.exists():
                print(f"Error: Credentials file not found at {CREDENTIALS_FILE}")
                print("Please download your OAuth2 credentials from Google Cloud Console")
                print("and save them as 'credentials.json' in the config directory.")
                sys.exit(1)
                
            flow = InstalledAppFlow.from_client_secrets_file(
                CREDENTIALS_FILE, SCOPES)
            creds = flow.run_local_server(port=0)
            
        # Save the credentials for future use
        with open(TOKEN_FILE, 'wb') as token:
            pickle.dump(creds, token)
            
    return creds

def get_sales_data(creds, spreadsheet_id, sheet_name):
    """Fetch sales data from Google Sheet"""
    try:
        service = build('sheets', 'v4', credentials=creds)
        sheet = service.spreadsheets()
        
        # First get the header row to determine columns
        header_result = sheet.values().get(
            spreadsheetId=spreadsheet_id,
            range=f"{sheet_name}!A1:Z1"
        ).execute()
        
        headers = header_result.get('values', [])[0]
        
        # Now get all data including headers
        result = sheet.values().get(
            spreadsheetId=spreadsheet_id,
            range=f"{sheet_name}!A1:Z"
        ).execute()
        
        values = result.get('values', [])
        
        if not values:
            print("No data found in the sheet.")
            return None
            
        # Convert to DataFrame
        df = pd.DataFrame(values[1:], columns=values[0])
        
        # Ensure date column is properly formatted
        if 'Date' in df.columns:
            df['Date'] = pd.to_datetime(df['Date'], errors='coerce')
            
        # Ensure numeric columns are properly formatted
        if 'Quantity' in df.columns:
            df['Quantity'] = pd.to_numeric(df['Quantity'], errors='coerce')
            
        if 'Total' in df.columns:
            df['Total'] = pd.to_numeric(df['Total'], errors='coerce')
            
        return df
        
    except HttpError as error:
        print(f"An error occurred accessing the Google Sheet: {error}")
        return None

def analyze_sales_data(df, config):
    """Analyze sales data and return insights"""
    if df is None or df.empty:
        return {
            "error": "No data available for analysis"
        }
    
    # Get yesterday's date for filtering
    yesterday = datetime.now() - timedelta(days=1)
    yesterday_date = yesterday.strftime("%Y-%m-%d")
    
    # Filter for yesterday's sales if there is a Date column
    if 'Date' in df.columns:
        daily_sales = df[df['Date'].dt.strftime('%Y-%m-%d') == yesterday_date]
    else:
        daily_sales = df  # Use all data if no date column
    
    # Initialize results dictionary
    results = {
        "date": yesterday_date,
        "currency": config.get("currency", "$")
    }
    
    # If no sales for yesterday, return early with zeros
    if daily_sales.empty:
        results.update({
            "total_sales": 0,
            "total_items": 0,
            "avg_order_value": 0,
            "top_products": [],
            "trends": {
                "sales_trend": "No data available",
                "compare_previous": 0
            }
        })
        return results
    
    # Calculate total sales
    if 'Total' in daily_sales.columns:
        total_sales = daily_sales['Total'].sum()
        results["total_sales"] = round(total_sales, 2)
    else:
        results["total_sales"] = "N/A"
    
    # Calculate total items sold
    if 'Quantity' in daily_sales.columns:
        total_items = daily_sales['Quantity'].sum()
        results["total_items"] = int(total_items)
    else:
        results["total_items"] = "N/A"
    
    # Calculate average order value
    if 'Total' in daily_sales.columns:
        unique_orders = len(daily_sales)
        if unique_orders > 0:
            avg_order = total_sales / unique_orders
            results["avg_order_value"] = round(avg_order, 2)
        else:
            results["avg_order_value"] = 0
    else:
        results["avg_order_value"] = "N/A"
    
    # Get top selling products
    if 'Product' in daily_sales.columns and 'Quantity' in daily_sales.columns:
        top_products = daily_sales.groupby('Product')['Quantity'].sum().sort_values(ascending=False).head(5)
        results["top_products"] = [
            {"name": name, "quantity": int(qty)} 
            for name, qty in top_products.items()
        ]
    else:
        results["top_products"] = []
    
    # Calculate trends (compare to previous day)
    results["trends"] = {"sales_trend": "Stable", "compare_previous": 0}
    
    if 'Date' in df.columns and 'Total' in df.columns:
        # Get the day before yesterday
        day_before_yesterday = yesterday - timedelta(days=1)
        day_before_yesterday_date = day_before_yesterday.strftime("%Y-%m-%d")
        
        previous_sales = df[df['Date'].dt.strftime('%Y-%m-%d') == day_before_yesterday_date]
        
        if not previous_sales.empty:
            prev_total = previous_sales['Total'].sum()
            
            if prev_total > 0:
                percent_change = ((total_sales - prev_total) / prev_total) * 100
                results["trends"]["compare_previous"] = round(percent_change, 2)
                
                if percent_change > 15:
                    results["trends"]["sales_trend"] = "Strong increase"
                elif percent_change > 5:
                    results["trends"]["sales_trend"] = "Moderate increase"
                elif percent_change > -5:
                    results["trends"]["sales_trend"] = "Stable"
                elif percent_change > -15:
                    results["trends"]["sales_trend"] = "Moderate decrease"
                else:
                    results["trends"]["sales_trend"] = "Strong decrease"
    
    return results

def generate_sales_chart(df, config, days=7):
    """Generate a sales chart for the last N days"""
    if df is None or df.empty or 'Date' not in df.columns or 'Total' not in df.columns:
        return None
    
    # Set seaborn style
    sns.set_style("whitegrid")
    
    # Filter last N days
    end_date = datetime.now() - timedelta(days=1)  # Yesterday
    start_date = end_date - timedelta(days=days-1)  # Last N days
    
    date_mask = (df['Date'] >= start_date) & (df['Date'] <= end_date)
    recent_sales = df[date_mask].copy()
    
    if recent_sales.empty:
        return None
    
    # Group by date and sum sales
    daily_totals = recent_sales.groupby(recent_sales['Date'].dt.date)['Total'].sum().reset_index()
    
    # Create the plot
    plt.figure(figsize=(10, 5))
    ax = sns.barplot(x='Date', y='Total', data=daily_totals)
    
    # Format the plot
    plt.title(f"Daily Sales - Last {days} Days", fontsize=14)
    plt.ylabel(f"Sales ({config.get('currency', '$')})", fontsize=12)
    plt.xlabel("Date", fontsize=12)
    plt.xticks(rotation=45)
    
    # Add the values on top of the bars
    for i, bar in enumerate(ax.patches):
        ax.text(
            bar.get_x() + bar.get_width()/2,
            bar.get_height() + 0.3,
            f"{config.get('currency', '$')}{daily_totals['Total'].iloc[i]:.2f}",
            ha='center',
            va='bottom'
        )
    
    plt.tight_layout()
    
    # Save chart to a bytes buffer
    buffer = BytesIO()
    plt.savefig(buffer, format='png', dpi=100)
    buffer.seek(0)
    
    # Save to temp file
    chart_path = TEMP_DIR / f"sales_chart_{datetime.now().strftime('%Y%m%d')}.png"
    plt.savefig(chart_path, format='png', dpi=100)
    plt.close()
    
    return buffer

def create_email_content(analysis_results, config):
    """Create the email body based on analysis results"""
    if "error" in analysis_results:
        # Create error message email
        return f"""
        <html>
        <body>
        <h2>Daily Sales Report - Error</h2>
        <p>There was an error generating the daily sales report:</p>
        <p>{analysis_results['error']}</p>
        </body>
        </html>
        """
    
    # Format date nicely
    report_date = datetime.strptime(analysis_results['date'], '%Y-%m-%d')
    formatted_date = report_date.strftime('%A, %B %d, %Y')
    
    # Define currency symbol
    currency = analysis_results.get("currency", "$")
    
    # Format trend with arrow
    trend = analysis_results['trends']['sales_trend']
    trend_pct = analysis_results['trends']['compare_previous']
    
    if trend == "Strong increase" or trend == "Moderate increase":
        trend_arrow = "&#8679;"  # Up arrow
        trend_color = "green"
    elif trend == "Strong decrease" or trend == "Moderate decrease":
        trend_arrow = "&#8681;"  # Down arrow
        trend_color = "red"
    else:
        trend_arrow = "&#8652;"  # Left-right arrow
        trend_color = "orange"
    
    # Build top products list
    top_products_html = ""
    if analysis_results['top_products']:
        for product in analysis_results['top_products']:
            top_products_html += f"<tr><td>{product['name']}</td><td align='right'>{product['quantity']}</td></tr>"
    else:
        top_products_html = "<tr><td colspan='2' align='center'>No product data available</td></tr>"
    
    # Create the HTML email body
    html_content = f"""
    <html>
    <head>
    <style>
        body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
        .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
        .header {{ background-color: #2c3e50; color: #fff; padding: 15px; text-align: center; border-radius: 5px 5px 0 0; }}
        .content {{ background-color: #f9f9f9; padding: 20px; border-radius: 0 0 5px 5px; }}
        .summary {{ background-color: #fff; padding: 15px; border-radius: 5px; margin-bottom: 20px; }}
        .trend {{ color: {trend_color}; font-weight: bold; }}
        table {{ width: 100%; border-collapse: collapse; margin: 15px 0; }}
        th, td {{ padding: 10px; border-bottom: 1px solid #ddd; }}
        th {{ background-color: #f2f2f2; text-align: left; }}
        .footer {{ font-size: 12px; text-align: center; margin-top: 20px; color: #777; }}
    </style>
    </head>
    <body>
    <div class="container">
        <div class="header">
            <h2>{config.get('company_name', 'Retail POS System')} - Daily Sales Report</h2>
            <p>Sales Summary for {formatted_date}</p>
        </div>
        
        <div class="content">
            <div class="summary">
                <h3>Daily Sales Overview</h3>
                <table>
                    <tr>
                        <td><strong>Total Sales:</strong></td>
                        <td align="right">{currency}{analysis_results['total_sales']}</td>
                    </tr>
                    <tr>
                        <td><strong>Items Sold:</strong></td>
                        <td align="right">{analysis_results['total_items']}</td>
                    </tr>
                    <tr>
                        <td><strong>Average Order Value:</strong></td>
                        <td align="right">{currency}{analysis_results['avg_order_value']}</td>
                    </tr>
                    <tr>
                        <td><strong>Sales Trend:</strong></td>
                        <td align="right">
                            <span class="trend">{trend} {trend_arrow} {trend_pct}%</span>
                        </td>
                    </tr>
                </table>
            </div>
            
            <h3>Top Selling Products</h3>
            <table>
                <tr>
                    <th>Product</th>
                    <th align="right">Quantity Sold</th>
                </tr>
                {top_products_html}
            </table>
            
            <p>For detailed sales information, please access the POS dashboard.</p>
        </div>
        
        <div class="footer">
            <p>This is an automated message from your Retail POS System. Please do not reply to this email.</p>
            <p>© {datetime.now().year} {config.get('company_name', 'Retail POS System')}. All rights reserved.</p>
        </div>
    </div>
    </body>
    </html>
    """
    
    return html_content

def send_email(creds, to_emails, subject, html_content):
    """Send email using Gmail API"""
    try:
        service = build('gmail', 'v1', credentials=creds)
        
        # Create message
        message = MIMEMultipart('alternative')
        message['to'] = ', '.join(to_emails)
        message['subject'] = subject
        
        # Attach HTML content
        html_part = MIMEText(html_content, 'html')
        message.attach(html_part)
        
        # Encode the message
        encoded_message = base64.urlsafe_b64encode(message.as_bytes()).decode()
        
        # Send the message
        send_message = service.users().messages().send(
            userId="me", 
            body={'raw': encoded_message}
        ).execute()
        
        print(f"Message sent! Message ID: {send_message['id']}")
        return send_message
        
    except HttpError as error:
        print(f"An error occurred while sending the email: {error}")
        return None

def main():
    """Main function to run the daily sales report process"""
    print(f"Starting daily sales report generation at {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    
    # Load configuration
    config = load_config()
    
    # Check if spreadsheet ID is set
    if not config.get("spreadsheet_id"):
        print("Error: Spreadsheet ID not set in config file")
        print(f"Please update the configuration in {CONFIG_FILE}")
        return
    
    # Check if recipients are set
    if not config.get("email_recipients"):
        print("Error: No email recipients set in config file")
        print(f"Please update the configuration in {CONFIG_FILE}")
        return
    
    try:
        # Get Google credentials
        creds = get_google_credentials()
        
        # Fetch sales data from Google Sheet
        print("Fetching sales data from Google Sheets...")
        sales_data = get_sales_data(
            creds, 
            config.get("spreadsheet_id"), 
            config.get("sheet_name", "Sales")
        )
        
        # Analyze the sales data
        print("Analyzing sales data...")
        analysis_results = analyze_sales_data(sales_data, config)
        
        # Generate sales chart for visual data (optional)
        # chart_data = generate_sales_chart(sales_data, config)
        
        # Create email content
        print("Creating email content...")
        email_content = create_email_content(analysis_results, config)
        
        # Generate email subject
        yesterday = datetime.now() - timedelta(days=1)
        subject = f"Daily Sales Report - {yesterday.strftime('%Y-%m-%d')}"
        
        # Send email
        print(f"Sending email to {len(config.get('email_recipients'))} recipients...")
        send_email(
            creds,
            config.get("email_recipients"),
            subject,
            email_content
        )
        
        print("Daily sales report sent successfully!")
        
    except Exception as e:
        print(f"An error occurred during report generation: {e}")

if __name__ == "__main__":
    main()
