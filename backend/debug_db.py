import os
import pymysql
import re
from sqlalchemy import create_engine

# Mock DATABASE_URL if needed or import
try:
    from models import DATABASE_URL
except:
    DATABASE_URL = "mysql+pymysql://root:password@localhost:3306/fortify_db"

results = []
results.append(f"Testing connectivity with DATABASE_URL: {DATABASE_URL}")

def parse_db_url(url):
    pattern = r"mysql\+pymysql://([^:]+):([^@]+)@([^:]+):(\d+)/(.+)"
    match = re.match(pattern, url)
    if match:
        return match.groups()
    return "root", "password", "localhost", "3306", "fortify_db"

user, password, host, port, db_name = parse_db_url(DATABASE_URL)

try:
    results.append(f"Attempting PyMySQL connect to SERVER: host={host}, user={user}, password={password}")
    conn = pymysql.connect(host=host, user=user, password=password, port=int(port))
    results.append("PyMySQL Server connection SUCCESS")
    
    try:
        results.append(f"Attempting to select DATABASE: {db_name}")
        conn.select_db(db_name)
        results.append("PyMySQL Database selection SUCCESS")
    except Exception as e:
        results.append(f"PyMySQL Database selection FAILED: {e}")
        
    conn.close()
except Exception as e:
    results.append(f"PyMySQL Server connection FAILED: {e}")

try:
    results.append("Attempting SQLAlchemy engine connect...")
    temp_engine = create_engine(DATABASE_URL)
    with temp_engine.connect() as conn:
        results.append("SQLAlchemy connection SUCCESS")
except Exception as e:
    results.append(f"SQLAlchemy connection FAILED: {e}")

with open("e:/fortify/backend/debug_results.txt", "w") as f:
    f.write("\n".join(results))
