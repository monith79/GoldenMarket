from datetime import datetime, timedelta
from typing import List, Optional
import httpx
import random

from ..models.gold_price import GoldPrice
from ..config import settings

GOLD_API_BASE_URL_CURRENT = "https://www.goldapi.io/api/XAU/USD" # Gold (XAU) to USD
GOLD_API_BASE_URL_HISTORICAL = "https://www.goldapi.io/api/XAU/USD/{date}" # {date} in YYYYMMDD
GOLD_API_KEY = settings.GOLD_API_KEY

async def fetch_gold_price_from_api_current() -> Optional[GoldPrice]:
    if not GOLD_API_KEY:
        print("Warning: GOLD_API_KEY not set for current price. Using mock data.")
        return None

    headers = {"x-access-token": GOLD_API_KEY, "Content-Type": "application/json"}
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(GOLD_API_BASE_URL_CURRENT, headers=headers)
            response.raise_for_status()
            data = response.json()
            
            if 'price' in data:
                return GoldPrice(
                    price_usd=float(data['price']),
                    timestamp=datetime.fromtimestamp(data.get('timestamp', datetime.utcnow().timestamp())),
                    source="GoldAPI.io"
                )
    except httpx.HTTPStatusError as e:
        print(f"HTTP error fetching current gold price: {e.response.status_code} - {e.response.text}")
    except httpx.RequestError as e:
        print(f"Network error fetching current gold price: {e}")
    except Exception as e:
        print(f"An unexpected error occurred while fetching current price: {e}")
    
    return None

async def fetch_gold_price_from_api_historical(date: datetime) -> Optional[GoldPrice]:
    if not GOLD_API_KEY:
        print(f"Warning: GOLD_API_KEY not set for historical price on {date.strftime('%Y-%m-%d')}. Using mock data.")
        return None

    date_str = date.strftime("%Y%m%d")
    url = GOLD_API_BASE_URL_HISTORICAL.format(date=date_str)
    headers = {"x-access-token": GOLD_API_KEY, "Content-Type": "application/json"}

    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(url, headers=headers)
            response.raise_for_status()
            data = response.json()

            if 'price' in data:
                timestamp = datetime.fromtimestamp(data.get('timestamp', date.timestamp()))
                return GoldPrice(
                    price_usd=float(data['price']),
                    timestamp=timestamp,
                    source=f"GoldAPI.io ({date_str})"
                )
            elif data and isinstance(data, list) and data[0] and 'price' in data[0]:
                timestamp = datetime.fromtimestamp(data[0].get('timestamp', date.timestamp()))
                return GoldPrice(
                    price_usd=float(data[0]['price']),
                    timestamp=timestamp,
                    source=f"GoldAPI.io ({date_str})"
                )

    except httpx.HTTPStatusError as e:
        print(f"HTTP error fetching historical gold price for {date_str}: {e.response.status_code} - {e.response.text}")
    except httpx.RequestError as e:
        print(f"Network error fetching historical gold price for {date_str}: {e}")
    except Exception as e:
        print(f"An unexpected error occurred while fetching historical price for {date_str}: {e}")
    
    return None


async def get_current_gold_price() -> GoldPrice:
    real_price = await fetch_gold_price_from_api_current()
    if real_price:
        return real_price
    
    mock_price = round(random.uniform(1800.0, 1900.0), 2)
    return GoldPrice(price_usd=mock_price, timestamp=datetime.utcnow(), source="Mock")

async def get_historical_gold_prices(days: int = 7) -> List[GoldPrice]:
    prices: List[GoldPrice] = []
    current_time = datetime.utcnow()

    async with httpx.AsyncClient() as client:
        for i in range(days):
            target_date = current_time - timedelta(days=i)
            date_str = target_date.strftime("%Y%m%d")
            url = GOLD_API_BASE_URL_HISTORICAL.format(date=date_str)
            headers = {"x-access-token": GOLD_API_KEY, "Content-Type": "application/json"}

            try:
                if GOLD_API_KEY:
                    response = await client.get(url, headers=headers)
                    response.raise_for_status()
                    data = response.json()
                    
                    if 'price' in data:
                        timestamp = datetime.fromtimestamp(data.get('timestamp', target_date.timestamp()))
                        prices.append(GoldPrice(
                            price_usd=float(data['price']),
                            timestamp=timestamp,
                            source=f"GoldAPI.io ({date_str})"
                        ))
                    elif data and isinstance(data, list) and data[0] and 'price' in data[0]:
                        timestamp = datetime.fromtimestamp(data[0].get('timestamp', target_date.timestamp()))
                        prices.append(GoldPrice(
                            price_usd=float(data[0]['price']),
                            timestamp=timestamp,
                            source=f"GoldAPI.io ({date_str})"
                        ))
                    else:
                        print(f"GoldAPI.io historical data for {date_str} not found or in unexpected format.")
                        mock_price = round(random.uniform(1850.0 - (i * 0.5), 1850.0 + (i * 0.5)), 2)
                        prices.append(GoldPrice(price_usd=mock_price, timestamp=target_date, source="Mock Historical"))
                else:
                    print(f"Warning: GOLD_API_KEY not set for historical price. Using mock data for {date_str}.")
                    mock_price = round(random.uniform(1850.0 - (i * 0.5), 1850.0 + (i * 0.5)), 2)
                    prices.append(GoldPrice(price_usd=mock_price, timestamp=target_date, source="Mock Historical"))

            except httpx.HTTPStatusError as e:
                print(f"HTTP error fetching historical gold price for {date_str}: {e.response.status_code} - {e.response.text}")
                mock_price = round(random.uniform(1850.0 - (i * 0.5), 1850.0 + (i * 0.5)), 2)
                prices.append(GoldPrice(price_usd=mock_price, timestamp=target_date, source="Mock Historical"))
            except httpx.RequestError as e:
                print(f"Network error fetching historical gold price for {date_str}: {e}")
                mock_price = round(random.uniform(1850.0 - (i * 0.5), 1850.0 + (i * 0.5)), 2)
                prices.append(GoldPrice(price_usd=mock_price, timestamp=target_date, source="Mock Historical"))
            except Exception as e:
                print(f"An unexpected error occurred while fetching historical price for {date_str}: {e}")
                mock_price = round(random.uniform(1850.0 - (i * 0.5), 1850.0 + (i * 0.5)), 2)
                prices.append(GoldPrice(price_usd=mock_price, timestamp=target_date, source="Mock Historical"))
                
    prices.sort(key=lambda x: x.timestamp)
    return prices
