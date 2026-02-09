from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
import uuid

class GoldPriceAlert(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()), alias="_id")
    user_id: str = Field(...)
    target_price: float = Field(...)
    currency: str = "USD" # Assuming USD for now
    alert_type: str = Field(..., description="e.g., 'above', 'below'")
    status: str = "active" # e.g., 'active', 'triggered', 'inactive'
    created_at: datetime = Field(default_factory=datetime.utcnow)
    triggered_at: Optional[datetime] = None

    class Config:
        allow_population_by_field_name = True
        schema_extra = {
            "example": {
                "user_id": "user123",
                "target_price": 1900.0,
                "alert_type": "above"
            }
        }
