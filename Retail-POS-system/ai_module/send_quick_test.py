#!/usr/bin/env python3
"""
Quick Email Sender for Testing

This script sends a test email using a standard SMTP server.
This is just for testing - for production use the main script with OAuth2.
"""

import os
import sys
import json
import smtplib
import getpass
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime, timedelta
from pathlib import Path

def send_test_email():
    """Send a test email using SMTP"""
    # Get HTML content from the test file we generated earlier
    test_email_path = Path(__file__).parent / 'test_email.html'
    try:
        with open(test_email_path, 'r') as f:
            html_content = f.read()
    except FileNotFoundError:
        print(f"Error: Could not find {test_email_path}")
        print("Make sure to run simple_test_email.py first to generate test_email.html")
        sys.exit(1)
        
    recipient = "subashs2573@gmail.com"
    
    # Get sender email and password
    print("\n" + "="*60)
    print("RETAIL POS SYSTEM - QUICK EMAIL TEST")
    print("="*60)
    print("\nThis script will send a test email to:", recipient)
    print("\nYou'll need to provide your Gmail credentials.")
    print("NOTE: For Google accounts, you need an App Password, not your regular password.")
    print("See: https://myaccount.google.com/apppasswords")
    
    sender_email = input("\nEnter your Gmail address: ")
    sender_password = getpass.getpass("Enter your Gmail app password: ")
    
    # Create message
    message = MIMEMultipart("alternative")
    message["Subject"] = f"Retail POS Daily Sales Report - Test ({datetime.now().strftime('%Y-%m-%d')})"
    message["From"] = sender_email
    message["To"] = recipient
    
    # Attach HTML content
    html_part = MIMEText(html_content, "html")
    message.attach(html_part)
    
    try:
        # Create SMTP session
        print("\nConnecting to Gmail SMTP server...")
        server = smtplib.SMTP("smtp.gmail.com", 587)
        server.starttls()  # Enable secure connection
        
        # Login to email
        print("Logging in to your Gmail account...")
        server.login(sender_email, sender_password)
        
        # Send email
        print(f"Sending email to {recipient}...")
        server.sendmail(sender_email, recipient, message.as_string())
        
        # Quit the SMTP server
        server.quit()
        print("\n✓ Email sent successfully!")
        print(f"Please check the inbox for {recipient}.")
        
    except Exception as e:
        print(f"\n❌ Error sending email: {str(e)}")
        print("Common issues:")
        print("- Incorrect email or password")
        print("- Using regular password instead of an App Password")
        print("- Gmail security settings blocking the connection")

if __name__ == "__main__":
    send_test_email()
