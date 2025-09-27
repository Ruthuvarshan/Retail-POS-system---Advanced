# How to Set Up Google API Credentials and Send Emails

Follow these step-by-step instructions to set up your Google API credentials and send actual emails from your Retail POS system.

## 1. Set Up Google Cloud Project

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or select an existing one)
3. Enable the required APIs:
   - Search for "Gmail API" and enable it
   - Search for "Google Sheets API" and enable it

## 2. Create OAuth2 Credentials

1. In your Google Cloud Project, go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "OAuth client ID"
3. If prompted, configure the OAuth consent screen:
   - User Type: External
   - App name: "Retail POS System"
   - User support email: Enter your email
   - Developer contact information: Enter your email
   - Add the necessary scopes:
     - https://www.googleapis.com/auth/spreadsheets.readonly
     - https://www.googleapis.com/auth/gmail.send

4. Create the OAuth client ID:
   - Application type: Desktop application
   - Name: "Retail POS Daily Reports"
   - Click "Create"

5. Download the credentials:
   - A JSON file will be downloaded
   - Rename this file to `credentials.json`

## 3. Install the Credentials

1. Place the `credentials.json` file in:
   ```
   /opt/lampp/htdocs/Rpos/Retail-POS-system/ai_module/config/
   ```

## 4. Run the Script to Send Email

1. Run the main script:
   ```bash
   cd /opt/lampp/htdocs/Rpos/Retail-POS-system/ai_module/
   python3 daily_sales_report.py
   ```

2. On first run:
   - A browser window will open for authentication
   - Log in with your Google account
   - Grant permission to the app
   - The script will save a token for future use
   - If successful, an email will be sent to subashs2573@gmail.com

## Troubleshooting

- **Email not sent**: Check that your Gmail account allows less secure apps or that you've properly authenticated through OAuth2
- **Authentication errors**: Delete the token.pickle file (if it exists) and try authenticating again
- **API quota exceeded**: Ensure you're not exceeding the free tier limits for Gmail API

## Schedule Daily Emails

After confirming that manual sending works, you can schedule the script:

```bash
# Edit your crontab
crontab -e

# Add this line to run daily at 6:00 AM
0 6 * * * cd /opt/lampp/htdocs/Rpos/Retail-POS-system/ai_module && /usr/bin/python3 daily_sales_report.py >> /opt/lampp/htdocs/Rpos/Retail-POS-system/ai_module/reports/cron.log 2>&1
```
