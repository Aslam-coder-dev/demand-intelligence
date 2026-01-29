# Demand Pattern Platform MVP

## Prerequisites
- Node.js & npm
- Python 3.8+
- MySQL (running locally, default port 3306)

## Setup & Running

### 1. Database Setup
Navigate to the backend directory and run the initialization script:
```bash
cd backend
# Install dependencies first if you haven't (pip install -r requirements.txt)
python init_db.py
```
This creates the database `fortify_db` automatically.

### 2. Backend
Navigate to the backend directory, install dependencies, and run the server:
```bash
cd backend
pip install -r requirements.txt

# Set your OpenAI API Key (Required)
# Windows (PowerShell): $env:OPENAI_API_KEY="sk-..."
# Custom DB URL if needed: $env:DATABASE_URL="..."

python seed.py  # Populates DB with demo data (Uses OpenAI API)
uvicorn main:app --reload
```
Server will start at `http://localhost:8000`

### 3. Frontend
Navigate to the frontend directory, install dependencies, and start the dev server:
```bash
cd frontend
npm install
npm run dev
```
App will run at `http://localhost:3000`

## Features
- **Landing Page**: `http://localhost:3000/`
- **Submit Demand**: `http://localhost:3000/demand/new`
- **Cluster List**: `http://localhost:3000/clusters`
- **Company Dashboard**: `http://localhost:3000/company`
