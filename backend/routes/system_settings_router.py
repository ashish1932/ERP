from fastapi import APIRouter, HTTPException
from database import db
from models.system_settings import SystemSettings
from datetime import datetime

router = APIRouter()
collection = db.system_settings

@router.get("/")
async def get_system_settings():
    # Get the first settings document, or create default if none
    settings = await collection.find_one({})
    if not settings:
        # Create default settings
        default_settings = SystemSettings(
            theme="light",
            language="en",
            timezone="UTC",
            email_notifications=True,
            auto_backup=False
        )
        settings_dict = default_settings.dict(exclude_unset=True)
        result = await collection.insert_one(settings_dict)
        settings = await collection.find_one({"_id": result.inserted_id})

    settings["_id"] = str(settings["_id"])
    settings["id"] = settings["_id"]
    return SystemSettings(**settings)

@router.put("/")
async def update_system_settings(settings: SystemSettings):
    # Find existing settings
    existing = await collection.find_one({})
    if not existing:
        # Create new
        settings.updated_at = datetime.utcnow()
        settings_dict = settings.dict(exclude_unset=True)
        result = await collection.insert_one(settings_dict)
        settings.id = str(result.inserted_id)
        return settings

    # Update existing
    settings.updated_at = datetime.utcnow()
    settings_dict = settings.dict(exclude_unset=True)
    await collection.replace_one({"_id": existing["_id"]}, settings_dict)
    settings.id = str(existing["_id"])
    return settings