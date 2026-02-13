# backend/config.py
import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

load_dotenv()

# Database configuration - FORCE pysqlite, NOT aiosqlite
DATABASE_URL = "sqlite+pysqlite:///./pmfby.db"

# Create engine with SQLite-specific arguments
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},
    echo=False
)

# Session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class for models
Base = declarative_base()

# JWT Configuration
SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key-change-in-production")
ALGORITHM = os.getenv("ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", 30))

# Dependency for database session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Initialize database
def init_db():
    """Initialize database from schema"""
    import sqlite3
    connection = sqlite3.connect("pmfby.db")
    cursor = connection.cursor()
    
    # Read schema
    schema_path = os.path.join(os.path.dirname(__file__), "../database/schema.sql")
    with open(schema_path, "r") as f:
        cursor.executescript(f.read())
    
    # Read sample data
    sample_data_path = os.path.join(os.path.dirname(__file__), "../database/sample_data.sql")
    with open(sample_data_path, "r") as f:
        try:
            cursor.executescript(f.read())
        except:
            pass  # Sample data might already exist
    
    connection.commit()
    connection.close()
    print("✅ Database initialized successfully")
