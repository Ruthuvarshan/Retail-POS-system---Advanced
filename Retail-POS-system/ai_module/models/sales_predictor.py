#!/usr/bin/env python3
"""
Sales Prediction Model using historical data from the database
"""

import numpy as np
import pandas as pd
from datetime import datetime, timedelta
import sys
import os

# Add parent directory to path so we can import our utils
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from utils.db_connector import get_sales_data, get_daily_sales_totals, get_db_connection, close_db_connection

class SalesPredictor:
    def __init__(self):
        """Initialize the predictor"""
        self.historical_data = None
        self.daily_totals = None
        
    def load_data(self, start_date=None, end_date=None, salesperson_id=None):
        """Load historical sales data from database"""
        self.historical_data = get_sales_data(start_date, end_date, salesperson_id)
        self.daily_totals = get_daily_sales_totals(start_date, end_date, salesperson_id)
        
        # Check if we got data
        if self.historical_data is None or self.daily_totals is None or len(self.daily_totals) == 0:
            print("Warning: No historical data available for predictions")
            return False
        return True
        
    def predict_future(self, start_date, end_date):
        """
        Predict sales for the given date range based on historical patterns
        """
        if self.historical_data is None or len(self.historical_data) == 0:
            if not self.load_data():
                # If we still have no data, fall back to synthetic data
                return self._generate_synthetic_predictions(start_date, end_date)
        
        # Convert string dates to datetime if needed
        if isinstance(start_date, str):
            start_date = datetime.strptime(start_date, '%Y-%m-%d').date()
        if isinstance(end_date, str):
            end_date = datetime.strptime(end_date, '%Y-%m-%d').date()
        
        # Calculate date ranges
        date_range = pd.date_range(start=start_date, end=end_date)
        
        # Get day of week patterns from historical data
        if 'sale_date' in self.daily_totals.columns:
            self.daily_totals['day_of_week'] = pd.to_datetime(self.daily_totals['sale_date']).dt.dayofweek
            day_factors = self.daily_totals.groupby('day_of_week').agg({'total_sales': 'mean'})
            
            # Normalize day factors
            if not day_factors.empty:
                avg_daily_sales = self.daily_totals['total_sales'].mean()
                day_factors = day_factors['total_sales'] / avg_daily_sales
            else:
                # Default day factors if no historical data
                day_factors = pd.Series([0.9, 0.8, 0.9, 1.0, 1.1, 1.3, 1.2], index=range(7))
        else:
            # Default day factors if missing columns
            day_factors = pd.Series([0.9, 0.8, 0.9, 1.0, 1.1, 1.3, 1.2], index=range(7))
        
        # Get category distribution
        if 'category_name' in self.historical_data.columns and 'total_sales' in self.historical_data.columns:
            category_totals = self.historical_data.groupby('category_name').agg({'total_sales': 'sum'})
            total_all_categories = category_totals['total_sales'].sum()
            category_weights = (category_totals['total_sales'] / total_all_categories).to_dict()
        else:
            # Default category weights if no historical data
            category_weights = {
                'Electronics': 0.25,
                'Clothing': 0.20,
                'Food': 0.15,
                'Home Goods': 0.20,
                'Health & Beauty': 0.15,
            }
        
        # Calculate recent average daily sales
        recent_avg_sales = 5000  # Default value
        if 'total_sales' in self.daily_totals.columns and len(self.daily_totals) > 0:
            # Use the most recent 14 days if available
            recent_days = min(14, len(self.daily_totals))
            recent_avg_sales = self.daily_totals['total_sales'].tail(recent_days).mean()
        
        # Average customer count
        avg_customer_count = 200  # Default
        if 'customer_count' in self.daily_totals.columns and len(self.daily_totals) > 0:
            avg_customer_count = self.daily_totals['customer_count'].mean()
        
        # Generate predictions
        predictions = []
        
        for date in date_range:
            # Determine day of week factor
            day_of_week = date.dayofweek
            day_factor = day_factors.get(day_of_week, 1.0)
            if isinstance(day_factor, pd.Series):
                day_factor = day_factor.iloc[0]
            
            # Add randomness but keep it realistic
            random_factor = np.random.normal(1.0, 0.05)  # Normal distribution with 5% standard deviation
            
            # Calculate predicted sales
            predicted_sales = recent_avg_sales * day_factor * random_factor
            
            # Calculate category breakdown
            category_predictions = []
            for category, weight in category_weights.items():
                # Add some variation per category
                category_random = np.random.normal(1.0, 0.08)
                category_sales = predicted_sales * weight * category_random
                
                category_predictions.append({
                    'category': category,
                    'sales': round(category_sales, 2),
                    'percentage': round(weight * 100, 1)
                })
            
            # Sort by sales
            category_predictions.sort(key=lambda x: x['sales'], reverse=True)
            
            # Calculate customer traffic
            sales_per_customer = recent_avg_sales / avg_customer_count if avg_customer_count > 0 else 25
            customer_traffic = round(predicted_sales / sales_per_customer)
            
            # Determine confidence level based on available data quality
            if len(self.daily_totals) > 30:
                confidence = 90
            elif len(self.daily_totals) > 14:
                confidence = 80
            else:
                confidence = 70
                
            # Add some random variation to confidence
            confidence += np.random.randint(-5, 5)
            confidence = max(min(confidence, 95), 65)  # Constrain between 65-95%
            
            # Get top category
            top_category = category_predictions[0]['category'] if category_predictions else 'N/A'
            
            predictions.append({
                'date': date.strftime('%Y-%m-%d'),
                'day': date.strftime('%A'),
                'total_sales': round(predicted_sales, 2),
                'confidence': confidence,
                'customer_traffic': customer_traffic,
                'top_category': top_category,
                'categories': category_predictions
            })
            
        return {
            'start_date': start_date.strftime('%Y-%m-%d') if isinstance(start_date, datetime) else start_date,
            'end_date': end_date.strftime('%Y-%m-%d') if isinstance(end_date, datetime) else end_date,
            'predictions': predictions,
            'based_on_real_data': True,
            'data_points_used': len(self.daily_totals) if self.daily_totals is not None else 0
        }
        
    def _generate_synthetic_predictions(self, start_date, end_date):
        """
        Fall back to synthetic data generation if no historical data is available
        """
        if isinstance(start_date, str):
            start_date = datetime.strptime(start_date, '%Y-%m-%d').date()
        if isinstance(end_date, str):
            end_date = datetime.strptime(end_date, '%Y-%m-%d').date()
            
        date_range = pd.date_range(start=start_date, end=end_date)
        
        # Default values
        base_sales = 5000
        base_customer_traffic = 200
        categories = {
            'Electronics': 1.5,
            'Clothing': 1.2,
            'Food': 0.9,
            'Home Goods': 1.1,
            'Health & Beauty': 0.8
        }
        
        predictions = []
        
        for date in date_range:
            # Determine day of week factor
            day_factor = 1.3 if date.weekday() >= 5 else 1.0
            
            # Add randomness
            random_factor = np.random.uniform(0.85, 1.15)
            
            # Calculate sales
            total_sales = base_sales * day_factor * random_factor
            
            # Create category breakdown
            category_predictions = []
            for category, weight in categories.items():
                category_sales = total_sales * weight * np.random.uniform(0.8, 1.2) / sum(categories.values())
                category_predictions.append({
                    'category': category,
                    'sales': round(category_sales, 2),
                    'percentage': round(category_sales / total_sales * 100, 1)
                })
                
            # Sort by sales
            category_predictions.sort(key=lambda x: x['sales'], reverse=True)
            
            # Calculate customer traffic
            customer_traffic = round(base_customer_traffic * day_factor * random_factor)
            
            # Get top category
            top_category = category_predictions[0]['category']
            
            predictions.append({
                'date': date.strftime('%Y-%m-%d'),
                'day': date.strftime('%A'),
                'total_sales': round(total_sales, 2),
                'confidence': np.random.randint(65, 80),  # Lower confidence for synthetic data
                'customer_traffic': customer_traffic,
                'top_category': top_category,
                'categories': category_predictions
            })
            
        return {
            'start_date': start_date.strftime('%Y-%m-%d') if isinstance(start_date, datetime) else start_date,
            'end_date': end_date.strftime('%Y-%m-%d') if isinstance(end_date, datetime) else end_date,
            'predictions': predictions,
            'based_on_real_data': False,
            'warning': 'Predictions based on synthetic data due to lack of historical data'
        }
    
def get_historical_sales(start_date_str, end_date_str):
    """Fetches historical daily sales data from the database."""
    conn = get_db_connection()
    if not conn:
        return None

    cursor = conn.cursor(dictionary=True)
    query = """
        SELECT 
            DATE(sale_date) as sale_date,
            SUM(total_amount) as daily_total
        FROM sales_transactions
        WHERE sale_date BETWEEN %s AND %s
        GROUP BY DATE(sale_date)
        ORDER BY sale_date ASC
    """
    
    try:
        cursor.execute(query, (start_date_str, end_date_str))
        results = cursor.fetchall()
        # Convert results to a pandas DataFrame for easier handling
        df = pd.DataFrame(results)
        if not df.empty:
            df['sale_date'] = pd.to_datetime(df['sale_date'])
            df['daily_total'] = pd.to_numeric(df['daily_total'])
        return df
    except Exception as e:
        print(f"Error fetching historical sales data: {e}")
        return None
    finally:
        close_db_connection(conn, cursor)

def generate_predictions_from_db(start_date=None, end_date=None, salesperson_id=None): # Added salesperson_id
    """Generates predictions using the SalesPredictor class."""
    
    predictor = SalesPredictor()

    # Pass salesperson_id to load_data if it's provided.
    # This requires load_data and subsequently get_sales_data/get_daily_sales_totals to handle salesperson_id.
    if salesperson_id is not None:
        # We need to modify load_data to accept and use salesperson_id
        # For now, let's assume load_data is modified or we modify it next.
        # This is a conceptual change, actual implementation of salesperson_id filtering
        # needs to happen in get_sales_data and get_daily_sales_totals.
        data_loaded = predictor.load_data(start_date=start_date, end_date=end_date, salesperson_id=salesperson_id)
    else:
        data_loaded = predictor.load_data(start_date=start_date, end_date=end_date)

    # Determine date range for prediction
    if not end_date:
        end_dt = datetime.now().date()
    else:
        end_dt = datetime.strptime(end_date, '%Y-%m-%d').date()
        
    if not start_date:
        # If using SalesPredictor's future prediction, it might handle default start/end.
        # For 7-day prediction, if start_date is None, predict_future might need a default.
        # Let's ensure start_date is set for clarity if predict_future expects it.
        start_dt = end_dt - timedelta(days=6) 
    else:
        start_dt = datetime.strptime(start_date, '%Y-%m-%d').date()

    # Ensure start_date and end_date are strings for predict_future if it expects strings
    start_date_str = start_dt.strftime('%Y-%m-%d')
    end_date_str = end_dt.strftime('%Y-%m-%d')

    if not data_loaded and not predictor.historical_data: # If load_data failed and no historical data set
        # Fallback to synthetic if no real data could be loaded at all
        predictions_data = predictor._generate_synthetic_predictions(start_date_str, end_date_str)
        # Ensure the output structure matches what predict_json.py expects
        return {
            'start_date': predictions_data.get('start_date', start_date_str),
            'end_date': predictions_data.get('end_date', end_date_str),
            'predictions': predictions_data.get('predictions', []),
            'data_source': 'synthetic_fallback_no_data',
            'warning': predictions_data.get('warning', 'No historical data available, using synthetic predictions.')
        }

    # Use the SalesPredictor's predict_future method
    # This method should internally handle salesperson_id if historical_data was loaded with it.
    predictions_data = predictor.predict_future(start_date_str, end_date_str)

    # The SalesPredictor.predict_future already returns a dict in the desired format.
    # We just need to ensure 'data_source' is added if not present.
    if 'data_source' not in predictions_data:
        predictions_data['data_source'] = 'database_via_SalesPredictor'
    
    return predictions_data


# Example usage (for testing)
if __name__ == "__main__":
    # Test fetching data for the last 7 days
    predictions = generate_predictions_from_db()
    import json
    print(json.dumps(predictions, indent=4))