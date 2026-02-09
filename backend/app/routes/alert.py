from fastapi import APIRouter, Depends, HTTPException, status
from typing import List, Optional
from pymongo import MongoClient
from bson import ObjectId

from ..config import settings
from ..schemas.user_schema import UserResponse
from ..services.alert_service import AlertService, AlertCreate, AlertResponse, AlertUpdate # Import AlertUpdate
from ..routes.user import get_current_user # Import get_current_user for dependency
from ..dependencies import get_database # Import get_database from main

router = APIRouter(
    prefix="/alerts",
    tags=["alerts"]
)

# Dependency to get AlertService
def get_alert_service(db: MongoClient = Depends(get_database)) -> AlertService:
    return AlertService(db)

@router.post("/", response_model=AlertResponse, status_code=status.HTTP_201_CREATED)
async def create_alert_route(
    alert_data: AlertCreate,
    current_user: UserResponse = Depends(get_current_user),
    alert_service: AlertService = Depends(get_alert_service)
):
    alert = await alert_service.create_alert(current_user.id, alert_data)
    if not alert:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Failed to create alert")
    return alert

@router.get("/", response_model=List[AlertResponse])
async def get_my_alerts(
    current_user: UserResponse = Depends(get_current_user),
    alert_service: AlertService = Depends(get_alert_service)
):
    alerts = await alert_service.get_alerts_by_user(current_user.id)
    return alerts

@router.get("/{alert_id}", response_model=AlertResponse)
async def get_alert_by_id_route(
    alert_id: str,
    current_user: UserResponse = Depends(get_current_user),
    alert_service: AlertService = Depends(get_alert_service)
):
    if not ObjectId.is_valid(alert_id):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid Alert ID")
    
    alert = await alert_service.get_alert_by_id(alert_id, current_user.id)
    if not alert:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Alert not found")
    return alert

@router.put("/{alert_id}", response_model=AlertResponse) # New endpoint for updating alerts
async def update_alert_route(
    alert_id: str,
    update_data: AlertUpdate,
    current_user: UserResponse = Depends(get_current_user),
    alert_service: AlertService = Depends(get_alert_service)
):
    if not ObjectId.is_valid(alert_id):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid Alert ID")
    
    updated_alert = await alert_service.update_alert(alert_id, current_user.id, update_data.dict(exclude_unset=True))
    if not updated_alert:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Alert not found or no changes made")
    return updated_alert

@router.delete("/{alert_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_alert_route(
    alert_id: str,
    current_user: UserResponse = Depends(get_current_user),
    alert_service: AlertService = Depends(get_alert_service)
):
    if not ObjectId.is_valid(alert_id):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid Alert ID")
    
    deleted = await alert_service.delete_alert(alert_id, current_user.id)
    if not deleted:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Alert not found or not authorized to delete")
    return {"message": "Alert deleted successfully"}