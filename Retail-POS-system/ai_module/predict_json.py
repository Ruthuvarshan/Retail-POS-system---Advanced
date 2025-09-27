#!/usr/bin/env python3
"""
Script to generate mock sales predictions in JSON format for the Retail POS system.
This version includes sales amount and profit forecasts.
"""

import json
import argparse
import sys
import os
from datetime import datetime, date, timedelta
import random

def parse_arguments():
    """Parse command line arguments"""
    parser = argparse.ArgumentParser(description='Generate sales predictions in JSON format')
    parser.add_argument('--start', type=str, help='Start date in YYYY-MM-DD format')
    parser.add_argument('--end', type=str, help='End date in YYYY-MM-DD format')
    parser.add_argument('--salesperson_id', type=int, help='Optional Salesperson ID to filter predictions')
    return parser.parse_args()

def generate_mock_predictions(start_date_str, end_date_str, salesperson_id=None):
    """
    Generate mock prediction data for the date range including profit forecasts
    """
    start_date = datetime.strptime(start_date_str, "%Y-%m-%d").date()
    end_date = datetime.strptime(end_date_str, "%Y-%m-%d").date()
    
    # Categories for our mock data
    categories = ["Electronics", "Groceries", "Clothing", "Home Appliances", "Stationery"]
    
    # Define average profit margins per category (percentage)
    profit_margins = {
        "Electronics": 25,
        "Groceries": 15,
        "Clothing": 40,
        "Home Appliances": 30,
        "Stationery": 45
    }
    
    # Calculate the date range for historical data (7 days before start date)
    historical_start = start_date - timedelta(days=7)
    historical_end = start_date - timedelta(days=1)
    
    predictions = {
        "predictions": [],
        "metadata": {
            "model_version": "1.0.0",
            "generated_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "date_range": f"{start_date_str} to {end_date_str}"
        },
        "summary": {
            "total_predicted_sales": 0,
            "total_predicted_profit": 0,
            "average_daily_sales": 0,
            "average_profit_margin": 0,
            "growth_trend": random.uniform(-3, 8)
        }
    }
    
    # Generate historical data for comparison
    historical_sales = []
    current_date = historical_start
    while current_date <= historical_end:
        base_value = 1000 + (0 if current_date.weekday() >= 5 else 500)
        day_sales = round(base_value * (1 + random.uniform(-0.3, 0.3)), 2)
        historical_sales.append(day_sales)
        current_date += timedelta(days=1)
    
    historical_avg = sum(historical_sales) / len(historical_sales) if historical_sales else 0
    
    # Generate predictions for each day in the range
    total_predicted_sales = 0
    total_predicted_profit = 0
    num_days = 0
    category_totals = {cat: 0 for cat in categories}
    
    current_date = start_date
    while current_date <= end_date:
        date_str = current_date.strftime("%Y-%m-%d")
        day_name = current_date.strftime("%A")
        
        # Base value with some randomness
        # Weekend vs weekday adjustment
        base_value = 1000 + (0 if current_date.weekday() >= 5 else 500)  
        
        # Adding some randomness
        day_sales = round(base_value * (1 + random.uniform(-0.3, 0.5)), 2)
        
        # Generate category breakdown
        category_data = []
        day_profit = 0
        
        for category in categories:
            category_sales = round(day_sales * random.uniform(0.05, 0.4), 2)
            percentage = round((category_sales / day_sales) * 100, 1)
            margin = profit_margins[category]
            category_profit = round(category_sales * (margin / 100), 2)
            
            category_data.append({
                "category": category,
                "sales": category_sales,
                "profit": category_profit,
                "margin": margin,
                "percentage": percentage
            })
            
            day_profit += category_profit
            category_totals[category] += category_sales
        
        # Sort categories by sales amount
        category_data.sort(key=lambda x: x["sales"], reverse=True)
        
        # Calculate total customer traffic (roughly 1 customer per $50-$100 of sales)
        traffic = int(day_sales / random.uniform(50, 100))
        
        # Compare with historical average and calculate growth
        growth_vs_historical = None
        if historical_avg > 0:
            growth_vs_historical = round(((day_sales - historical_avg) / historical_avg) * 100, 1)
        
        day_prediction = {
            "date": date_str,
            "day": day_name,
            "total_sales": day_sales,
            "total_profit": round(day_profit, 2),
            "profit_margin": round((day_profit / day_sales) * 100 if day_sales > 0 else 0, 1),
            "customer_traffic": traffic,
            "confidence": round(random.uniform(70, 95), 1),
            "growth_vs_historical": growth_vs_historical,
            "categories": category_data
        }
        
        predictions["predictions"].append(day_prediction)
        total_predicted_sales += day_sales
        total_predicted_profit += day_profit
        num_days += 1
        current_date += timedelta(days=1)
    
    # Calculate summary data
    if num_days > 0:
        predictions["summary"]["total_predicted_sales"] = round(total_predicted_sales, 2)
        predictions["summary"]["total_predicted_profit"] = round(total_predicted_profit, 2)
        predictions["summary"]["average_daily_sales"] = round(total_predicted_sales / num_days, 2)
        predictions["summary"]["average_profit_margin"] = round((total_predicted_profit / total_predicted_sales) * 100 if total_predicted_sales > 0 else 0, 1)
    
    # Calculate category performance
    total_sales = sum(category_totals.values())
    predictions["category_analysis"] = []
    
    if total_sales > 0:
        for category in categories:
            predictions["category_analysis"].append({
                "category": category,
                "total_sales": round(category_totals[category], 2),
                "percentage_of_total": round((category_totals[category] / total_sales) * 100, 1),
                "profit_margin": profit_margins[category],
                "estimated_profit": round(category_totals[category] * (profit_margins[category] / 100), 2)
            })
    
    # Sort categories by total sales
    predictions["category_analysis"].sort(key=lambda x: x["total_sales"], reverse=True)
    
    return predictions

if __name__ == "__main__":
    args = parse_arguments()
    
    start_date_str = args.start
    end_date_str = args.end
    salesperson_id = args.salesperson_id

    # Default to next 7 days if dates not provided
    if not start_date_str:
        start_date_str = date.today().strftime('%Y-%m-%d')
    if not end_date_str:
        end_date_str = (date.today() + timedelta(days=6)).strftime('%Y-%m-%d')

    try:
        # Generate mock predictions
        predictions = generate_mock_predictions(
            start_date_str=start_date_str, 
            end_date_str=end_date_str, 
            salesperson_id=salesperson_id
        )
            
        # Output the result as JSON
        print(json.dumps(predictions))
    except Exception as e:
        # Catch any exceptions during prediction generation
        print(json.dumps({"error": f"Failed to generate predictions: {str(e)}"}))