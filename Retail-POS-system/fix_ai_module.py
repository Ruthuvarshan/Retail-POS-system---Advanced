#!/usr/bin/env python3
import mysql.connector
import os
import sys
from pathlib import Path

def fix_database():
    try:
        print("Attempting to connect to MySQL...")
        # First try to connect without specifying database
        conn = mysql.connector.connect(
            host='localhost',
            user='root',
            password='',
            allow_local_infile=True,
            unix_socket='/opt/lampp/var/mysql/mysql.sock'
        )
        cursor = conn.cursor()
        
        # Check if database exists
        cursor.execute("SHOW DATABASES LIKE 'retail_pos'")
        exists = cursor.fetchone()
        
        if not exists:
            print("Creating database 'retail_pos'...")
            cursor.execute("CREATE DATABASE retail_pos CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci")
        
        # Close connection and reconnect to the retail_pos database
        conn.close()
        
        conn = mysql.connector.connect(
            host='localhost',
            user='root',
            password='',
            database='retail_pos'
        )
        cursor = conn.cursor()
        
        # Get SQL file path
        sql_file = Path(__file__).parent / 'sql' / 'database.sql'
        
        if not sql_file.exists():
            print(f"Error: SQL file not found at {sql_file}")
            return False
        
        print("Importing schema from database.sql...")
        with open(sql_file, 'r') as file:
            # Split SQL file into individual statements
            sql = file.read()
            statements = sql.split(';')
            
            # Execute each statement
            for statement in statements:
                if statement.strip():
                    try:
                        cursor.execute(statement)
                    except mysql.connector.Error as e:
                        if e.errno == 1050:  # Table already exists error
                            continue
                        else:
                            print(f"Error executing statement: {e}")
        
        conn.commit()
        print("Database setup completed successfully!")
        
        # Verify ai_predictions table exists
        cursor.execute("SHOW TABLES LIKE 'ai_predictions'")
        if not cursor.fetchone():
            print("Creating ai_predictions table...")
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS ai_predictions (
                    prediction_id INT AUTO_INCREMENT PRIMARY KEY,
                    prediction_date DATE NOT NULL,
                    prediction_value VARCHAR(255) NOT NULL,
                    prediction_accuracy DECIMAL(5, 2) NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """)
            conn.commit()
        
        return True
        
    except mysql.connector.Error as err:
        print(f"Database error: {err}")
        return False
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

if __name__ == "__main__":
    print("Starting database fix...")
    if fix_database():
        print("Database fix completed successfully!")
    else:
        print("Failed to fix database. Please check the error messages above.")
