from pymongo import MongoClient
from fastapi import HTTPException
from app.config import settings # Changed to absolute import. Using `app.config` because `dependencies` is within `app`

# MongoDB connection
class MongoManager: # Moved from app.main
    client: MongoClient = None

    async def connect_to_database(self):
        self.client = MongoClient(settings.MONGO_CONNECTION_STRING)
        print("Connected to MongoDB!")

    async def close_database_connection(self):
        self.client.close()
        print("Closed MongoDB connection.")

mongo_manager = MongoManager() # Moved from app.main

# Dependency to get the MongoDB database
def get_database():
    if mongo_manager.client is None:
        raise HTTPException(status_code=500, detail="Database not connected")
    return mongo_manager.client[settings.MONGO_DB_NAME]
