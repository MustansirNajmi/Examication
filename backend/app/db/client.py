from motor.motor_asyncio import AsyncIOMotorClient
from app.core.config import settings
import logging

class Database:
    def __init__(self):
        self.client: AsyncIOMotorClient | None = None
        self.db = None

db_client = Database()

async def connect_to_mongo():
    try:
        # Check if already connected
        if db_client.client is None:
            db_client.client = AsyncIOMotorClient(settings.MONGODB_URL)
            db_client.db = db_client.client["exam_db"]
            # Verify connection with a ping
            await db_client.client.admin.command('ping')
            print("Successfully connected to MongoDB")
    except Exception as e:
        logging.error(f"Could not connect to MongoDB: {e}")
        raise e

async def close_mongo_connection():
    if db_client.client:
        db_client.client.close()
        print("MongoDB connection closed")