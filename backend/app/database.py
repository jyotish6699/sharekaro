from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

from app.config import settings

# Use PostgreSQL when DATABASE_URL is provided. SQLite keeps local development
# self-contained, so the application can run without a separate database server.
import os

DATABASE_URL = settings.database_url

engine_options = {"pool_pre_ping": True}

engine = create_engine(DATABASE_URL, **engine_options)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
