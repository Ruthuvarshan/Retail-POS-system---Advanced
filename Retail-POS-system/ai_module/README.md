# Retail POS Daily Sales Report Generator

This Python script automates the process of generating and emailing daily sales reports for a retail POS system using Google Sheets data and Gmail API.

## Features

- Connects to Google Sheets to retrieve daily sales data
- Analyzes sales data to calculate totals, top-selling products, and trends
- Generates professional HTML email reports
- Sends reports via Gmail API using OAuth2 authentication
- Can be scheduled to run daily

## Prerequisites

- Python 3.6+
- Google Cloud Platform account
- Google API credentials (OAuth2)
- Gmail account
- Google Sheets with sales data

## Installation

1. Clone or download this repository
2. Install the required Python packages:

```bash
pip install google-api-python-client google-auth-httplib2 google-auth-oauthlib pandas matplotlib seaborn numpy
```

## Google API Setup

To use the Google Sheets and Gmail APIs, you need to set up a project in Google Cloud Platform:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable the Google Sheets API and Gmail API for the project
4. Configure the OAuth consent screen with the necessary scopes:
   - `https://www.googleapis.com/auth/spreadsheets.readonly`
   - `https://www.googleapis.com/auth/gmail.send`
5. Create OAuth 2.0 Client ID credentials (Desktop application type)
6. Download the credentials JSON file
7. Save the credentials file as `credentials.json` in the `config` directory

## Configuration

1. Copy `credentials.json.template` to `credentials.json` and add your Google API credentials
2. Edit `config/report_config.json` with your specific settings:
   - `spreadsheet_id`: ID of your Google Sheet (found in the URL)
   - `sheet_name`: Name of the sheet containing sales data
   - `email_recipients`: List of email addresses to receive reports
   - `company_name`: Your business name (for the email)
   - `currency`: Currency symbol to use in the report

Example configuration:
```json
{
    "spreadsheet_id": "1abc123def456ghi789jkl",
    "sheet_name": "Sales",
    "email_recipients": ["manager@example.com", "owner@example.com"],
    "company_name": "My Retail Store",
    "currency": "$",
    "days_to_analyze": 7,
    "chart_enabled": true
}
```

## Google Sheets Data Format

Your Google Sheet should have the following columns at minimum:
- `Date`: Date of the sale (YYYY-MM-DD format)
- `Product`: Product name
- `Quantity`: Number of items sold
- `Total`: Total sale amount

## First Run

When you run the script for the first time, it will prompt you to authorize the application in your browser:

```bash
python daily_sales_report.py
```

After authorization, a token file will be saved for future use.

## Scheduling

### Linux/Mac (Cron)

To run the script daily at 6:00 AM:

1. Open your crontab:
```bash
crontab -e
```

2. Add the following line:
```
0 6 * * * cd /path/to/Retail-POS-system/ai_module && /usr/bin/python3 daily_sales_report.py >> cron.log 2>&1
```

3. Save and exit

### Windows (Task Scheduler)

1. Open Task Scheduler
2. Create a new Basic Task
3. Set the trigger to Daily at 6:00 AM
4. Set the action to "Start a Program"
5. Program/script: `C:\Path\to\Python\python.exe`
6. Add arguments: `C:\Path\to\Retail-POS-system\ai_module\daily_sales_report.py`
7. Complete the wizard

## Troubleshooting

- **Authentication Issues**: Delete the `token.pickle` file and run the script again to re-authenticate
- **Missing Data**: Ensure your Google Sheet has the required columns and data format
- **Email Sending Errors**: Verify that the Gmail API is properly enabled and that the authentication scopes include Gmail sending permission

## Security Notes

- Keep your `credentials.json` and `token.pickle` files secure
- Do not commit these files to public repositories
- For production use, consider using more secure credential storage methods

## License

[Include your license information here]
