from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
import uuid

class GoldPrice(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()), alias="_id")
    price_usd: float = Field(...)
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    source: Optional[str] = None # e.g., "GoldAPI.io", "Mock"

    class Config:
        allow_population_by_field_name = True
        schema_extra = {
            "example": {
                "price_usd": 1800.50,
                "timestamp": "2026-01-27T10:00:00Z",
                "source": "Mock"
            }
        }
