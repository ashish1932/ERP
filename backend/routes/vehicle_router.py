from fastapi import APIRouter, HTTPException
from bson import ObjectId
from mongo_collections import collections
from models.vehicle import Vehicle

router = APIRouter()

@router.get("/")
async def get_vehicles():
    items = []
    async for item in collections['vehicles'].find():
        item["_id"] = str(item["_id"])
        item["id"] = item["_id"]
        items.append(Vehicle(**item))
    return items

@router.post("/")
async def create_vehicle(item: Vehicle):
    item_dict = item.dict(exclude_unset=True)
    result = await collections['vehicles'].insert_one(item_dict)
    item.id = str(result.inserted_id)
    return item

@router.get("/{item_id}")
async def get_vehicle(item_id: str):
    item = await collections['vehicles'].find_one({"_id": ObjectId(item_id)})
    if not item:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    item["_id"] = str(item["_id"])
    item["id"] = item["_id"]
    return Vehicle(**item)

@router.put("/{item_id}")
async def update_vehicle(item_id: str, item: Vehicle):
    item_dict = item.dict(exclude_unset=True)
    result = await collections['vehicles'].replace_one({"_id": ObjectId(item_id)}, item_dict)
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    item.id = item_id
    return item

@router.delete("/{item_id}")
async def delete_vehicle(item_id: str):
    result = await collections['vehicles'].delete_one({"_id": ObjectId(item_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    return {"message": "Vehicle deleted"}