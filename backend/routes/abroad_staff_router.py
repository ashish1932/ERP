from fastapi import APIRouter, HTTPException
from bson import ObjectId
from database import db
from models.abroad_staff import AbroadStaff
from pydantic import BaseModel
from typing import Optional, Dict, Any

class StaffPerformanceReview(BaseModel):
    staffName: str
    performance: str
    lastReview: str

router = APIRouter()
collection = db.abroad_staff

@router.get("/")
async def get_abroad_staff():
    items = []
    async for item in collection.find():
        item_dict = dict(item)
        item_dict["id"] = str(item["_id"])
        staff = AbroadStaff(**item_dict)
        items.append(staff)
    return items

@router.post("/")
async def create_abroad_staff(item: AbroadStaff):
    # Create a new AbroadStaff instance to ensure proper validation
    staff_data = item.dict()
    # Remove id if present
    staff_data.pop('id', None)
    # Ensure all required fields are present with defaults
    staff_data.setdefault('experience', '2 years')
    staff_data.setdefault('shift', 'Day')
    staff_data.setdefault('contact', '+968-XXXX-XXXX')
    staff_data.setdefault('tasks', ['General duties', 'Housekeeping'])
    staff_data.setdefault('createdAt', None)
    staff_data.setdefault('updatedAt', None)

    result = await collection.insert_one(staff_data)
    staff_data["id"] = str(result.inserted_id)
    return AbroadStaff(**staff_data)

@router.get("/{item_id}")
async def get_abroad_staff_item(item_id: str):
    item = await collection.find_one({"_id": ObjectId(item_id)})
    if not item:
        raise HTTPException(status_code=404, detail="Abroad staff not found")
    item["_id"] = str(item["_id"])
    return AbroadStaff(**item)

@router.put("/{item_id}")
async def update_abroad_staff_item(item_id: str, updates: dict):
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
        raise HTTPException(status_code=404, detail="Abroad staff not found")

    # Update only provided fields
    update_dict = {"$set": updates}
    result = await collection.update_one({"_id": object_id}, update_dict)

    # Get updated item
    updated_item = await collection.find_one({"_id": object_id})
    item_dict = dict(updated_item)
    item_dict["id"] = str(updated_item["_id"])
    return AbroadStaff(**item_dict)

@router.post("/performance-review")
async def update_staff_performance_review(review_update: StaffPerformanceReview):
    # Find staff by name since IDs are not working properly
    staff_name = review_update.staffName if hasattr(review_update, 'staffName') else None
    if not staff_name:
        raise HTTPException(status_code=400, detail="Staff name is required")

    # Get the current staff member by name
    item = await collection.find_one({"name": staff_name})
    if not item:
        raise HTTPException(status_code=404, detail="Abroad staff not found")

    # Update only the review fields
    update_data = {
        "performance": review_update.performance,
        "lastReview": review_update.lastReview
    }

    result = await collection.update_one({"name": staff_name}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Abroad staff not found")

    # Return the updated staff member
    updated_item = await collection.find_one({"name": staff_name})
    item_dict = dict(updated_item)
    item_dict["id"] = str(updated_item["_id"])
    return AbroadStaff(**item_dict)

@router.delete("/{item_id}")
async def delete_abroad_staff_item(item_id: str):
    result = await collection.delete_one({"_id": ObjectId(item_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Abroad staff not found")
    return {"message": "Abroad staff deleted"}