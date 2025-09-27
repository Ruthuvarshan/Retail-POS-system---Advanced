#!/bin/bash
#
# Setup script for the Daily Sales Report Generator
#

echo "Setting up Daily Sales Report Generator..."

# Create required directories
echo "Creating directory structure..."
mkdir -p config
mkdir -p reports/temp

# Make Python scripts executable
echo "Making scripts executable..."
chmod +x daily_sales_report.py
chmod +x test_setup.py

# Copy template file if it exists but config doesn't
if [ -f "config/credentials.json.template" ] && [ ! -f "config/credentials.json" ]; then
    echo "Creating credentials.json template file..."
    cp config/credentials.json.template config/credentials.json
    echo "IMPORTANT: Please edit config/credentials.json with your Google API credentials."
fi

# Create default config if it doesn't exist
if [ ! -f "config/report_config.json" ]; then
    echo "Creating default configuration file..."
    cat > config/report_config.json << EOF
{
    "spreadsheet_id": "",
    "sheet_name": "Sales",
    "email_recipients": [],
    "company_name": "Retail POS System",
    "currency": "\$",
    "days_to_analyze": 7,
    "chart_enabled": true
}
EOF
    echo "IMPORTANT: Please edit config/report_config.json with your specific settings."
fi

echo ""
echo "Setup complete!"
echo ""
echo "Next steps:"
echo "1. Edit config/credentials.json with your Google API credentials"
echo "2. Edit config/report_config.json with your specific settings"
echo "3. Run ./test_setup.py to verify your configuration"
echo "4. Once everything is working, set up a daily schedule using cron (Linux/Mac) or Task Scheduler (Windows)"
echo ""
echo "For more information, please read the README.md file."
