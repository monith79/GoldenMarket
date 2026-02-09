from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime

class UserBase(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr

class UserCreate(UserBase):
    password: str = Field(..., min_length=6)

class UserLogin(BaseModel): # Updated for consistency with OAuth2PasswordRequestForm
    username: str
    password: str

class UserUpdate(BaseModel): # New schema for user updates
    username: Optional[str] = Field(None, min_length=3, max_length=50)
    email: Optional[EmailStr] = None
    # For simplicity, password change will be separate or handled in an explicit endpoint

class UserInDB(UserBase):
    hashed_password: str
    created_at: datetime
    updated_at: datetime

    class Config:
        orm_mode = True # This is useful if we were using an ORM like SQLAlchemy, but good practice for Pydantic models mapping to DB

class UserResponse(UserBase):
    id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        orm_mode = True
