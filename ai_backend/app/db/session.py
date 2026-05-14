from motor.motor_asyncio import AsyncIOMotorClient
from app.core.config import settings

class MongoDB:
    client: AsyncIOMotorClient = None
    db = None

db_instance = MongoDB()

async def get_db():
    if db_instance.client is None:
        db_instance.client = AsyncIOMotorClient(settings.mongodb_uri)
        db_instance.db = db_instance.client[settings.mongodb_db]
    return db_instance.db

def get_sync_db():
    from pymongo import MongoClient
    client = MongoClient(settings.mongodb_uri)
    return client[settings.mongodb_db]
