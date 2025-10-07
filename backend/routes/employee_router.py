from fastapi import APIRouter, HTTPException
from bson import ObjectId
from mongo_collections import collections
from models.employee import Employee

router = APIRouter()

@router.get("/")
async def get_employees():
    items = []
    async for item in collections['employees'].find():
        item["_id"] = str(item["_id"])
        item["id"] = item["_id"]
        items.append(Employee(**item))
    return items

@router.post("/")
async def create_employee(item: Employee):
    # Validate required fields
    if not item.name or not item.designation or not item.department or not item.location:
        raise HTTPException(status_code=400, detail="Name, designation, department, and location are required")

    # Check for unique email if provided
    if item.email:
        existing = await collections['employees'].find_one({"email": item.email})
        if existing:
            raise HTTPException(status_code=400, detail="Email already exists")

    # Check for unique employee ID if provided
    if hasattr(item, 'employeeId') and item.employeeId:
        existing = await collections['employees'].find_one({"employeeId": item.employeeId})
        if existing:
            raise HTTPException(status_code=400, detail="Employee ID already exists")

    item_dict = item.dict(exclude_unset=True)
    result = await collections['employees'].insert_one(item_dict)
    item.id = str(result.inserted_id)
    return item

@router.get("/{item_id}")
async def get_employee(item_id: str):
    item = await collections['employees'].find_one({"_id": ObjectId(item_id)})
    if not item:
        raise HTTPException(status_code=404, detail="Employee not found")
    item["_id"] = str(item["_id"])
    item["id"] = item["_id"]
    return Employee(**item)

@router.put("/{item_id}")
async def update_employee(item_id: str, item: Employee):
    # Check if employee exists
    existing_employee = await collections['employees'].find_one({"_id": ObjectId(item_id)})
    if not existing_employee:
        raise HTTPException(status_code=404, detail="Employee not found")

    # Check for unique email if provided and different from current
    if item.email and item.email != existing_employee.get("email"):
        email_exists = await collections['employees'].find_one({"email": item.email, "_id": {"$ne": ObjectId(item_id)}})
        if email_exists:
            raise HTTPException(status_code=400, detail="Email already exists")

    # Check for unique employee ID if provided and different from current
    if hasattr(item, 'employeeId') and item.employeeId and item.employeeId != existing_employee.get("employeeId"):
        id_exists = await collections['employees'].find_one({"employeeId": item.employeeId, "_id": {"$ne": ObjectId(item_id)}})
        if id_exists:
            raise HTTPException(status_code=400, detail="Employee ID already exists")

    item_dict = item.dict(exclude_unset=True)
    result = await collections['employees'].replace_one({"_id": ObjectId(item_id)}, item_dict)
    item.id = item_id
    return item

@router.delete("/{item_id}")
async def delete_employee(item_id: str):
    result = await collections['employees'].delete_one({"_id": ObjectId(item_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Employee not found")
    return {"message": "Employee deleted"}