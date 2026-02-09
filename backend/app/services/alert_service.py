from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel, Field
from pymongo import MongoClient
from bson import ObjectId

from ..config import settings
from ..models.alert import GoldPriceAlert # Import the model

class AlertCreate(BaseModel):
    target_price: float
    alert_type: str # 'above' or 'below'

class AlertUpdate(BaseModel): # New schema for updates
    target_price: Optional[float] = None
    alert_type: Optional[str] = None # 'above' or 'below'
    status: Optional[str] = None # 'active', 'triggered', 'inactive'

class AlertResponse(GoldPriceAlert):
    pass

# MongoDB client (this will be properly initialized in main.py)
# For now, a placeholder function to get the database
def get_database():
    client = MongoClient(settings.MONGO_CONNECTION_STRING)
    db = client[settings.MONGO_DB_NAME]
    try:
        yield db
    finally:
        client.close()

class AlertService:
    def __init__(self, db: MongoClient): # Changed db_client to db for consistency with Depends(get_database)
        self.collection = db["alerts"] # Access collection from db object directly

    async def create_alert(self, user_id: str, alert_data: AlertCreate) -> GoldPriceAlert:
        alert = GoldPriceAlert(user_id=user_id, **alert_data.dict())
        result = self.collection.insert_one(alert.dict(by_alias=True))
        # Find the inserted document to get full data with generated timestamp/id
        created_alert = self.collection.find_one({"_id": result.inserted_id})
        return GoldPriceAlert(**created_alert)

    async def get_alerts_by_user(self, user_id: str) -> List[GoldPriceAlert]:
        alerts = []
        for alert_data in self.collection.find({"user_id": user_id}):
            alerts.append(GoldPriceAlert(**alert_data))
        return alerts

    async def get_alert_by_id(self, alert_id: str, user_id: str) -> Optional[GoldPriceAlert]:
        alert_data = self.collection.find_one({"_id": ObjectId(alert_id), "user_id": user_id})
        if alert_data:
            return GoldPriceAlert(**alert_data)
        return None

    async def update_alert(self, alert_id: str, user_id: str, update_data: AlertUpdate) -> Optional[GoldPriceAlert]:
        """
        Updates an existing alert for a given user.
        update_data should contain fields to be updated (e.g., target_price, alert_type, status).
        """
        if not update_data.dict(exclude_unset=True): # Check if there's anything to update
            return await self.get_alert_by_id(alert_id, user_id) # No changes, return current alert

        # Only update fields that are provided in update_data and are allowed
        update_fields = update_data.dict(exclude_unset=True)
        # Ensure updated_at is always updated
        update_fields["updated_at"] = datetime.utcnow()

        result = self.collection.update_one(
            {"_id": ObjectId(alert_id), "user_id": user_id},
            {"$set": update_fields}
        )
        if result.modified_count:
            return await self.get_alert_by_id(alert_id, user_id)
        return None


    async def delete_alert(self, alert_id: str, user_id: str) -> bool:
        result = self.collection.delete_one({"_id": ObjectId(alert_id), "user_id": user_id})
        return result.deleted_count > 0