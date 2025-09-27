#!/usr/bin/env python3
"""
Test script for the Daily Sales Report Generator

This script tests the Google API connections without sending emails,
helpful for verifying your setup and credentials.
"""

import os
import sys
from pathlib import Path
from datetime import datetime
import pandas as pd
import json

# Add parent directory to path so we can import from daily_sales_report
SCRIPT_DIR = Path(__file__).parent
sys.path.append(str(SCRIPT_DIR))

# Import functions from the main script
from daily_sales_report import (
    get_google_credentials, 
    get_sales_data,
    analyze_sales_data,
    load_config,
    CONFIG_FILE
)

def test_google_connection():
    """Test Google API connection and credentials"""
    print("\n=== Testing Google API Connection ===\n")
    
    try:
        print("1. Testing OAuth2 credentials...")
        creds = get_google_credentials()
        print("✓ Successfully authenticated with Google!")
        
        # Load config
        config = load_config()
        
        if not config.get("spreadsheet_id"):
            print("\n❌ Error: No spreadsheet ID configured.")
            print(f"Please update the configuration in {CONFIG_FILE}")
            return False
            
        print(f"\n2. Testing Google Sheets connection...")
        print(f"   Attempting to access spreadsheet: {config.get('spreadsheet_id')}")
        print(f"   Sheet: {config.get('sheet_name', 'Sales')}")
        
        sales_data = get_sales_data(
            creds,
            config.get("spreadsheet_id"),
            config.get("sheet_name", "Sales")
        )
        
        if sales_data is not None and not sales_data.empty:
            print("✓ Successfully connected to Google Sheets!")
            print(f"✓ Found {len(sales_data)} rows of data.")
            
            print("\nSample data (first 5 rows):")
            print(sales_data.head().to_string())
            
            print("\n3. Testing data analysis...")
            analysis = analyze_sales_data(sales_data, config)
            print("✓ Data analysis successful!")
            print("\nAnalysis results:")
            print(json.dumps(analysis, indent=2))
            
            return True
        else:
            print("\n❌ Error: Could not retrieve data from Google Sheets.")
            print("Please check your spreadsheet ID and sheet name.")
            return False
            
    except Exception as e:
        print(f"\n❌ Error: {str(e)}")
        return False

if __name__ == "__main__":
    print("=== Daily Sales Report - Test Script ===")
    print("This script will test your Google API connection without sending any emails.")
    
    success = test_google_connection()
    
    if success:
        print("\n✓ All tests passed successfully! Your setup is working correctly.")
        print("You can now schedule the main script to run daily.")
    else:
        print("\n❌ Tests failed. Please fix the issues above before proceeding.")
