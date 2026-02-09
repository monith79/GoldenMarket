from fastapi import FastAPI
from contextlib import asynccontextmanager
from fastapi.middleware.cors import CORSMiddleware # Import CORSMiddleware

from app.config import settings
from app.routes import gold, user, alert
from app.dependencies import mongo_manager

@asynccontextmanager
async def lifespan(app: FastAPI):
    await mongo_manager.connect_to_database()
    yield
    await mongo_manager.close_database_connection()

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    lifespan=lifespan
)

# Add CORS middleware
origins = [
    "http://localhost",
    "http://localhost:3000",  # Allow your frontend to access the backend
    # You might need to add other origins for deployment
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(gold.router)
app.include_router(user.router)
app.include_router(alert.router)

@app.get("/")
async def read_root():
    return {"message": "Welcome to the Gold Market App API"}
