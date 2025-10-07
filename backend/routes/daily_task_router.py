from fastapi import APIRouter, HTTPException
from bson import ObjectId
from database import db
from models.daily_task import DailyTask

router = APIRouter()
collection = db.daily_tasks

@router.get("/")
async def get_daily_tasks():
    items = []
    async for item in collection.find():
        # Create dict manually to handle MongoDB document
        item_dict = {
            "id": str(item["_id"]),
            "title": item.get("title"),
            "assignedTo": item.get("assignedTo"),
            "priority": item.get("priority"),
            "status": item.get("status"),
            "dueTime": item.get("dueTime"),
            "category": item.get("category"),
            "location": item.get("location"),
            "completed": item.get("completed", False),
            "createdAt": item.get("createdAt"),
            "updatedAt": item.get("updatedAt")
        }
        items.append(item_dict)
    return items

@router.get("/location/{location}")
async def get_daily_tasks_by_location(location: str):
    items = []
    async for item in collection.find({"location": location}):
        # Create dict manually to handle MongoDB document
        item_dict = {
            "id": str(item["_id"]),
            "title": item.get("title"),
            "assignedTo": item.get("assignedTo"),
            "priority": item.get("priority"),
            "status": item.get("status"),
            "dueTime": item.get("dueTime"),
            "category": item.get("category"),
            "location": item.get("location"),
            "completed": item.get("completed", False),
            "createdAt": item.get("createdAt"),
            "updatedAt": item.get("updatedAt")
        }
        items.append(item_dict)
    return items

@router.post("/")
async def create_daily_task(item: DailyTask):
    item_dict = item.dict(exclude_unset=True)
    result = await collection.insert_one(item_dict)
    # Return the item with the ID set
    return DailyTask(**{**item_dict, "id": str(result.inserted_id)})

@router.get("/{item_id}")
async def get_daily_task_item(item_id: str):
    item = await collection.find_one({"_id": ObjectId(item_id)})
    if not item:
        raise HTTPException(status_code=404, detail="Daily task not found")
    item["_id"] = str(item["_id"])
    return DailyTask(**item)

@router.put("/{item_id}")
async def update_daily_task_item(item_id: str, item: DailyTask):
    item_dict = item.dict(exclude_unset=True)
    result = await collection.replace_one({"_id": ObjectId(item_id)}, item_dict)
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Daily task not found")
    item.id = item_id
    return item

@router.delete("/{item_id}")
async def delete_daily_task_item(item_id: str):
    result = await collection.delete_one({"_id": ObjectId(item_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Daily task not found")
    return {"message": "Daily task deleted"}