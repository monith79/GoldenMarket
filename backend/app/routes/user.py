from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pymongo import MongoClient
from pymongo.errors import DuplicateKeyError
from bson import ObjectId
from jose import jwt, JWTError
from datetime import datetime # Import datetime for updated_at

from ..config import settings
from ..schemas.user_schema import UserCreate, UserResponse, UserLogin, UserUpdate # Import UserUpdate
from ..models.user import User
from ..utils.utils import verify_password, get_password_hash, create_access_token
from ..dependencies import get_database

router = APIRouter(
    prefix="/users",
    tags=["users"]
)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="users/token")

# Dependency to get the current user from the token (modified to also yield db)
async def get_current_user(token: str = Depends(oauth2_scheme), db: MongoClient = Depends(get_database)):
    users_collection = db["users"]
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    user_data = users_collection.find_one({"username": username})
    if user_data is None:
        raise credentials_exception
    
    return User(**user_data) # Return Pydantic model

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register_user(user: UserCreate, db: MongoClient = Depends(get_database)):
    users_collection = db["users"]
    
    # Check if user with this email already exists
    if users_collection.find_one({"email": user.email}):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")
    
    # Check if username is already taken
    if users_collection.find_one({"username": user.username}):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Username already taken")

    hashed_password = get_password_hash(user.password)
    user_data = user.dict()
    user_data["hashed_password"] = hashed_password
    del user_data["password"] # Don't store plain password

    new_user = User(**user_data)
    
    try:
        result = users_collection.insert_one(new_user.dict(by_alias=True))
        new_user.id = str(result.inserted_id) # Set the actual id from MongoDB
    except DuplicateKeyError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Duplicate key error")
    
    return UserResponse(**new_user.dict())

@router.post("/token")
async def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: MongoClient = Depends(get_database)):
    users_collection = db["users"]
    user_in_db = users_collection.find_one({"username": form_data.username})
    
    if not user_in_db or not verify_password(form_data.password, user_in_db["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = create_access_token(data={"sub": user_in_db["username"]})
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/me", response_model=UserResponse)
async def read_users_me(current_user: User = Depends(get_current_user)):
    return current_user

@router.put("/me", response_model=UserResponse) # New endpoint for updating user profile
async def update_users_me(
    user_update: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: MongoClient = Depends(get_database)
):
    users_collection = db["users"]
    
    # Only update fields that are provided and are allowed to be updated
    update_data = user_update.dict(exclude_unset=True)
    if not update_data:
        return current_user # No changes requested

    # Check for duplicate email or username if they are being updated
    if "email" in update_data and update_data["email"] != current_user.email:
        if users_collection.find_one({"email": update_data["email"], "_id": {"$ne": ObjectId(current_user.id)}}):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered by another user")
    if "username" in update_data and update_data["username"] != current_user.username:
        if users_collection.find_one({"username": update_data["username"], "_id": {"$ne": ObjectId(current_user.id)}}):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Username already taken by another user")

    update_data["updated_at"] = datetime.utcnow() # Update timestamp

    result = users_collection.update_one(
        {"_id": ObjectId(current_user.id)},
        {"$set": update_data}
    )

    if result.modified_count == 0:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No changes made or user not found")
    
    updated_user_data = users_collection.find_one({"_id": ObjectId(current_user.id)})
    return UserResponse(**updated_user_data)
