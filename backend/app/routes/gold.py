from fastapi import APIRouter, Depends, HTTPException, status
from typing import List
from ..schemas.gold_schema import GoldPriceResponse
from ..services.gold_service import get_current_gold_price, get_historical_gold_prices

router = APIRouter(
    prefix="/gold",
    tags=["gold"]
)

@router.get("/current", response_model=GoldPriceResponse)
async def read_current_gold_price():
    """
    Get the current gold price.
    """
    price = await get_current_gold_price()
    if not price:
        raise HTTPException(status_code=404, detail="Gold price not found")
    return price

@router.get("/historical", response_model=List[GoldPriceResponse])
async def read_historical_gold_prices(days: int = 7):
    """
    Get historical gold prices for a specified number of days.
    """
    prices = await get_historical_gold_prices(days)
    if not prices:
        raise HTTPException(status_code=404, detail="Historical gold prices not found")
    return prices
