#!/usr/bin/env python3
"""
Simple Test Email Generator for Daily Sales Report

This script creates a sample HTML email using the same template as the main script
but without requiring any API access.
"""

import os
import json
import pandas as pd
from datetime import datetime, timedelta
from pathlib import Path
import sys

# Load the necessary functions but not the Google API imports
sys.path.append(str(Path(__file__).parent))

# Sample data for today and yesterday
sample_data = {
    "date": (datetime.now() - timedelta(days=1)).strftime("%Y-%m-%d"),
    "currency": "$",
    "total_sales": 386.78,
    "total_items": 34,
    "avg_order_value": 77.36,
    "top_products": [
        {"name": "Widget C", "quantity": 12},
        {"name": "Widget B", "quantity": 8},
        {"name": "Widget E", "quantity": 6},
        {"name": "Widget A", "quantity": 5},
        {"name": "Widget D", "quantity": 3}
    ],
    "trends": {
        "sales_trend": "Moderate increase",
        "compare_previous": 6.8
    }
}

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
            <p>This is an automated message from your Retail POS System sent to <strong>subashs2573@gmail.com</strong>.</p>
            <p>© {datetime.now().year} {config.get('company_name', 'Retail POS System')}. All rights reserved.</p>
            <p><i>Note: This is a test email to verify the daily sales report functionality.</i></p>
        </div>
    </div>
    </body>
    </html>
    """
    
    return html_content

def main():
    """Generate a test email and save it to file"""
    print("Generating test email...")
    
    # Load configuration
    config_path = Path(__file__).parent / 'config' / 'report_config.json'
    try:
        with open(config_path, 'r') as f:
            config = json.load(f)
    except FileNotFoundError:
        print(f"Config file not found at {config_path}")
        config = {
            "company_name": "Retail POS System",
            "currency": "$"
        }
    
    # Create email content
    email_content = create_email_content(sample_data, config)
    
    # Save to file for viewing
    html_path = Path(__file__).parent / 'test_email.html'
    with open(html_path, 'w') as f:
        f.write(email_content)
    
    print(f"Test email saved to {html_path}")
    print("Open this file in a web browser to see how the email would look.")
    print("\nEmail would be sent to: subashs2573@gmail.com")
    print("Subject: Daily Sales Report - Test Email")
    print("\nTo actually send the email, you would need to:")
    print("1. Set up Google Cloud Project")
    print("2. Enable Gmail API")
    print("3. Create OAuth2 credentials")
    print("4. Save them as 'credentials.json' in the config directory")
    print("5. Run the main daily_sales_report.py script")

if __name__ == "__main__":
    main()
