import os

from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session

from app.config import settings
from app.database import engine, Base, get_db
from app.api.api_router import api_router

# Create all database tables (development convenience; Alembic used for migrations)
Base.metadata.create_all(bind=engine)

app = FastAPI(title="ShareKaro API", version="1.0.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve uploaded images locally during development
os.makedirs(settings.local_storage_path, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.local_storage_path), name="uploads")

# Include API routes
app.include_router(api_router, prefix="/api")


@app.get("/health")
def health():
    return {"status": "ok", "app": settings.app_name, "env": settings.app_env}


@app.get("/")
def root():
    return {"message": "Welcome to ShareKaro API", "docs": "/docs"}
