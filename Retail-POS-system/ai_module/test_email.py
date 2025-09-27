#!/usr/bin/env python3
"""
Test Email Sender for Daily Sales Report

This script reads sample data from a JSON file and sends a test email
without requiring Google Sheets API access.
"""

import os
import sys
import json
import pandas as pd
from datetime import datetime, timedelta
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from pathlib import Path

# Add parent directory to path to import modules
SCRIPT_DIR = Path(__file__).parent

# Import functions from the main script
sys.path.append(str(SCRIPT_DIR))
from daily_sales_report import (
    analyze_sales_data,
    create_email_content,
    load_config,
    CONFIG_FILE
)

def load_sample_data():
    """Load sample sales data from JSON file"""
    try:
        with open(SCRIPT_DIR / 'test_sample_data.json', 'r') as f:
            data = json.load(f)
            
        # Convert to DataFrame
        df = pd.DataFrame(data['values'][1:], columns=data['values'][0])
        
        # Ensure date column is properly formatted
        if 'Date' in df.columns:
            df['Date'] = pd.to_datetime(df['Date'], errors='coerce')
            
        # Ensure numeric columns are properly formatted
        if 'Quantity' in df.columns:
            df['Quantity'] = pd.to_numeric(df['Quantity'], errors='coerce')
            
        if 'Total' in df.columns:
            df['Total'] = pd.to_numeric(df['Total'], errors='coerce')
            
        return df
        
    except Exception as e:
        print(f"Error loading sample data: {e}")
        return None

def send_test_email(to_email, subject, html_content):
    """Send email using SMTP for testing purposes"""
    print(f"Would send email to: {to_email}")
    print(f"Subject: {subject}")
    print("Email Content Preview:")
    print("----------------------------------------")
    print(html_content[:500] + "...")
    print("----------------------------------------")
    print("\nNOTE: This is a test script that doesn't actually send emails.")
    print("To send real emails, you would need to set up the Gmail API credentials.")
    print("The full HTML email content has been saved to 'test_email.html' for preview.")
    
    # Save the HTML content to a file for preview
    with open(SCRIPT_DIR / 'test_email.html', 'w') as f:
        f.write(html_content)
        
    print(f"\nEmail content saved to {SCRIPT_DIR / 'test_email.html'}")

def main():
    """Main function to run the test email process"""
    print("=" * 60)
    print("DAILY SALES REPORT - TEST EMAIL GENERATOR")
    print("=" * 60)
    print("This script will generate a test email using sample data.")
    print("It will not actually send an email - just show a preview.\n")
    
    # Load configuration
    config = load_config()
    
    # Check if recipients are set
    if not config.get("email_recipients"):
        print("Error: No email recipients set in config file")
        print(f"Please update the configuration in {CONFIG_FILE}")
        return
        
    # Load sample data
    print("Loading sample sales data...")
    sales_data = load_sample_data()
    
    if sales_data is None:
        print("Failed to load sample data. Exiting.")
        return
        
    print(f"Loaded {len(sales_data)} sample records.")
    
    # Analyze the sales data
    print("Analyzing sales data...")
    analysis_results = analyze_sales_data(sales_data, config)
    
    # Create email content
    print("Creating email content...")
    email_content = create_email_content(analysis_results, config)
    
    # Generate email subject
    yesterday = datetime.now() - timedelta(days=1)
    subject = f"Daily Sales Report - {yesterday.strftime('%Y-%m-%d')} (TEST)"
    
    # Show email preview
    print(f"Generating email preview for {', '.join(config.get('email_recipients'))}...")
    send_test_email(
        config.get("email_recipients")[0],
        subject,
        email_content
    )
    
    print("\nTest completed successfully!")

if __name__ == "__main__":
    main()
