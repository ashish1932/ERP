from fastapi import APIRouter, HTTPException
from bson import ObjectId
from database import db
from models.house_purchase import HousePurchase
from typing import Dict, Any

router = APIRouter()
collection = db.house_purchases

@router.get("/")
async def get_house_purchases():
    items = []
    async for item in collection.find():
        item["_id"] = str(item["_id"])
        item["id"] = item["_id"]
        # Ensure id field is properly set
        purchase_obj = HousePurchase(**item)
        purchase_dict = purchase_obj.dict()
        purchase_dict["id"] = item["_id"]
        items.append(purchase_dict)
    return items

@router.post("/")
async def create_house_purchase(item: HousePurchase):
    item_dict = item.dict(exclude_unset=True)
    result = await collection.insert_one(item_dict)
    item.id = str(result.inserted_id)

    # Return with id field properly set
    item_dict = item.dict()
    item_dict["id"] = str(result.inserted_id)
    return item_dict

@router.get("/{item_id}")
async def get_house_purchase_item(item_id: str):
    item = await collection.find_one({"_id": ObjectId(item_id)})
    if not item:
        raise HTTPException(status_code=404, detail="House purchase not found")
    item["_id"] = str(item["_id"])
    item["id"] = item["_id"]

    # Ensure id field is properly set
    purchase_obj = HousePurchase(**item)
    purchase_dict = purchase_obj.dict()
    purchase_dict["id"] = item["_id"]
    return purchase_dict

@router.put("/{item_id}")
async def update_house_purchase_item(item_id: str, updates: Dict[str, Any]):
    # Handle case where item_id might be "undefined" or invalid
    if item_id == "undefined" or not item_id:
        raise HTTPException(status_code=400, detail="Invalid item ID")

    try:
        object_id = ObjectId(item_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid ObjectId format")

    # Get existing item
    existing_item = await collection.find_one({"_id": object_id})
    if not existing_item:
        raise HTTPException(status_code=404, detail="House purchase not found")

    # Update only provided fields
    update_dict = {"$set": updates}
    result = await collection.update_one({"_id": object_id}, update_dict)

    # Get updated item
    updated_item = await collection.find_one({"_id": object_id})
    updated_item["_id"] = str(updated_item["_id"])
    updated_item["id"] = updated_item["_id"]

    # Ensure id field is properly set in response
    purchase_obj = HousePurchase(**updated_item)
    purchase_dict = purchase_obj.dict()
    purchase_dict["id"] = updated_item["_id"]
    return purchase_dict

@router.delete("/{item_id}")
async def delete_house_purchase_item(item_id: str):
    result = await collection.delete_one({"_id": ObjectId(item_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="House purchase not found")
    return {"message": "House purchase deleted"}