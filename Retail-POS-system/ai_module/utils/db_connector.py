#!/usr/bin/env python3
"""
Database connector for retrieving sales data
"""
import mysql.connector
import os
import sys
from datetime import datetime, timedelta
import pandas as pd
from mysql.connector import Error

def get_db_connection():
    """Establishes a connection to the MySQL database."""
    try:
        conn = mysql.connector.connect(
            host='localhost',
            user='root',
            password='',
            database='retail_pos',
            unix_socket='/opt/lampp/var/mysql/mysql.sock' # Added socket path for XAMPP
        )
        if conn.is_connected():
            # print("Database connection successful") # Optional: for debugging
            return conn
    except Error as e:
        print(f"Error connecting to MySQL database: {e}")
        return None

def close_db_connection(conn, cursor=None):
    """Closes the database connection and cursor."""
    if cursor:
        cursor.close()
    if conn and conn.is_connected():
        conn.close()
        # print("Database connection closed.") # Optional: for debugging

def get_sales_data(start_date=None, end_date=None):
    """
    Fetch historical sales data from the database
    Returns a pandas DataFrame with the sales data
    """
    conn = get_db_connection()
    if not conn:
        return None
    
    cursor = conn.cursor(dictionary=True)
    
    # Get last 90 days of data by default
    if not start_date:
        start_date = (datetime.now() - timedelta(days=90)).strftime('%Y-%m-%d')
    if not end_date:
        end_date = datetime.now().strftime('%Y-%m-%d')
    
    try:
        # Query for daily sales by category
        query = """
        SELECT 
            DATE(st.sale_date) as sale_date,
            c.name as category_name,
            SUM(si.quantity * si.unit_price) as total_sales,
            COUNT(DISTINCT st.sale_id) as transaction_count,
            COUNT(DISTINCT st.customer_id) as customer_count
        FROM 
            sales_transactions st
        JOIN 
            sales_items si ON st.sale_id = si.sale_id
        JOIN 
            products p ON si.product_id = p.product_id
        JOIN 
            categories c ON p.category_id = c.category_id
        WHERE 
            DATE(st.sale_date) BETWEEN %s AND %s
        GROUP BY 
            DATE(st.sale_date), c.category_name
        ORDER BY 
            sale_date, total_sales DESC
        """
        
        cursor.execute(query, (start_date, end_date))
        rows = cursor.fetchall()
        
        # Convert to DataFrame
        if rows:
            df = pd.DataFrame(rows)
            return df
        else:
            return pd.DataFrame(columns=['sale_date', 'category_name', 'total_sales', 'transaction_count', 'customer_count'])
            
    except mysql.connector.Error as e:
        print(f"Error fetching sales data: {e}")
        return None
    finally:
        close_db_connection(conn, cursor)

def get_daily_sales_totals(start_date=None, end_date=None):
    """
    Get total sales by day
    """
    conn = get_db_connection()
    if not conn:
        return None
    
    cursor = conn.cursor(dictionary=True)
    
    # Get last 90 days of data by default
    if not start_date:
        start_date = (datetime.now() - timedelta(days=90)).strftime('%Y-%m-%d')
    if not end_date:
        end_date = datetime.now().strftime('%Y-%m-%d')
    
    try:
        # Query for daily total sales
        query = """
        SELECT 
            DATE(sale_date) as sale_date,
            SUM(total_amount) as total_sales,
            COUNT(*) as transaction_count,
            COUNT(DISTINCT customer_id) as customer_count
        FROM 
            sales_transactions
        WHERE 
            DATE(sale_date) BETWEEN %s AND %s
        GROUP BY 
            DATE(sale_date)
        ORDER BY 
            sale_date
        """
        
        cursor.execute(query, (start_date, end_date))
        rows = cursor.fetchall()
        
        # Convert to DataFrame
        if rows:
            df = pd.DataFrame(rows)
            return df
        else:
            return pd.DataFrame(columns=['sale_date', 'total_sales', 'transaction_count', 'customer_count'])
            
    except mysql.connector.Error as e:
        print(f"Error fetching daily sales totals: {e}")
        return None
    finally:
        close_db_connection(conn, cursor)

if __name__ == "__main__":
    # Test the connection and data retrieval
    df = get_sales_data()
    if df is not None:
        print(f"Successfully retrieved {len(df)} records")
        print(df.head())
    else:
        print("Failed to retrieve sales data")