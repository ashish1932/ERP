from fastapi import APIRouter, HTTPException
from bson import ObjectId
from database import db
from models.debit_card import DebitCard
from models.debit_card_alert_settings import DebitCardAlertSettings
from models.debit_card_alert_history import DebitCardAlertHistory
from datetime import datetime

router = APIRouter()

# Debit Cards
debit_cards_collection = db.debit_cards
alert_settings_collection = db.debit_card_alert_settings
alert_history_collection = db.debit_card_alert_history

@router.get("/debit-cards/")
async def get_debit_cards():
    items = []
    async for item in debit_cards_collection.find():
        item["id"] = str(item["_id"])
        del item["_id"]
        items.append(item)
    return items

@router.post("/debit-cards/")
async def create_debit_card(item: DebitCard):
    item_dict = item.dict(exclude_unset=True)
    item_dict["created_at"] = datetime.utcnow()
    result = await debit_cards_collection.insert_one(item_dict)
    item.id = str(result.inserted_id)
    return item

@router.get("/debit-cards/{item_id}")
async def get_debit_card(item_id: str):
    item = await debit_cards_collection.find_one({"_id": ObjectId(item_id)})
    if not item:
        raise HTTPException(status_code=404, detail="Debit card not found")
    item["id"] = str(item["_id"])
    del item["_id"]
    return DebitCard(**item)

@router.put("/debit-cards/{item_id}")
async def update_debit_card(item_id: str, item: DebitCard):
    item_dict = item.dict(exclude_unset=True)
    item_dict["updated_at"] = datetime.utcnow()
    result = await debit_cards_collection.replace_one({"_id": ObjectId(item_id)}, item_dict)
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Debit card not found")
    item.id = item_id
    return item

@router.delete("/debit-cards/{item_id}")
async def delete_debit_card(item_id: str):
    result = await debit_cards_collection.delete_one({"_id": ObjectId(item_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Debit card not found")
    return {"message": "Debit card deleted"}

# Alert Settings
@router.get("/alert-settings/{user_id}")
async def get_alert_settings(user_id: str):
    item = await alert_settings_collection.find_one({"user_id": user_id})
    if not item:
        raise HTTPException(status_code=404, detail="Alert settings not found")
    item["id"] = str(item["_id"])
    del item["_id"]
    return DebitCardAlertSettings(**item)

@router.post("/alert-settings/")
async def create_or_update_alert_settings(item: DebitCardAlertSettings):
    item_dict = item.dict(exclude_unset=True)
    item_dict["updated_at"] = datetime.utcnow()
    if not item.id:
        item_dict["created_at"] = datetime.utcnow()
        result = await alert_settings_collection.insert_one(item_dict)
        item.id = str(result.inserted_id)
    else:
        result = await alert_settings_collection.replace_one({"_id": ObjectId(item.id)}, item_dict)
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Alert settings not found")
    return item

# Alert History
@router.get("/alert-history/{user_id}")
async def get_alert_history(user_id: str):
    items = []
    async for item in alert_history_collection.find({"user_id": user_id}):
        item["id"] = str(item["_id"])
        del item["_id"]
        items.append(item)
    return items

@router.post("/alert-history/")
async def create_alert_history(item: DebitCardAlertHistory):
    item_dict = item.dict(exclude_unset=True)
    item_dict["created_at"] = datetime.utcnow()
    result = await alert_history_collection.insert_one(item_dict)
    item.id = str(result.inserted_id)
    return item