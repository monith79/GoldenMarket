from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional

class GoldPriceBase(BaseModel):
    price_usd: float
    timestamp: datetime
    source: Optional[str] = None

class GoldPriceCreate(GoldPriceBase):
    pass

class GoldPriceResponse(GoldPriceBase):
    id: str

    class Config:
        orm_mode = True
