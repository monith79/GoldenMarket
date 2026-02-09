import os
from dotenv import load_dotenv

load_dotenv() # Load environment variables from .env file

class Settings:
    PROJECT_NAME: str = "Gold Market App"
    VERSION: str = "1.0.0"

    # MongoDB settings
    MONGO_CONNECTION_STRING: str = os.getenv("MONGO_CONNECTION_STRING", "mongodb://localhost:27017")
    MONGO_DB_NAME: str = os.getenv("MONGO_DB_NAME", "gold_market_db")

    # JWT settings (for authentication)
    SECRET_KEY: str = os.getenv("SECRET_KEY", "your-secret-key") # Change this in production
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    # Gold API settings
    GOLD_API_KEY: str = os.getenv("GOLD_API_KEY", "") # Get your API key from GoldAPI.io or similar

settings = Settings()
