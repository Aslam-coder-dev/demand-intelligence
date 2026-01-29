import os
import re
import pymysql
from urllib.parse import urlparse

def init_database():
    # Parse DB URL from env or default
    db_url = os.getenv("DATABASE_URL", "mysql+pymysql://root:password@localhost:3306/fortify_db")
    
    # Simple regex to parse the connection string
    # mysql+pymysql://user:pass@host:port/dbname
    pattern = r"mysql\+pymysql://([^:]+):([^@]+)@([^:]+):(\d+)/(.+)"
    match = re.match(pattern, db_url)
    
    if not match:
        print(f"Could not parse DATABASE_URL: {db_url}")
        print("Using default fallback connection...")
        user, password, host, port, db_name = "root", "password", "localhost", 3306, "fortify_db"
    else:
        user, password, host, port, db_name = match.groups()
        port = int(port)

    print(f"Connecting to MySQL at {host}:{port} as {user}...")
    
    try:
        # Connect without DB to create it
        conn = pymysql.connect(
            host=host,
            user=user,
            password=password,
            port=port
        )
        cursor = conn.cursor()
        
        print(f"Creating database '{db_name}' if it does not exist...")
        cursor.execute(f"CREATE DATABASE IF NOT EXISTS {db_name}")
        conn.commit()
        
        print("Database created successfully!")
        cursor.close()
        conn.close()
        
    except pymysql.MySQLError as e:
        print(f"Error connecting to MySQL: {e}")
        print("Please ensure your MySQL server is running and credentials are correct.")
        
if __name__ == "__main__":
    init_database()
