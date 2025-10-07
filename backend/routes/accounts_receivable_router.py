from fastapi import APIRouter, HTTPException
from bson import ObjectId
from database import db
from models.accounts_receivable import AccountsReceivable

router = APIRouter()
collection = db.accounts_receivable

@router.get("/")
async def get_accounts_receivable():
    items = []
    async for item in collection.find():
        item["id"] = str(item["_id"])
        del item["_id"]
        items.append(item)
    return items

@router.post("/")
async def create_accounts_receivable(item: AccountsReceivable):
    item_dict = item.dict(exclude_unset=True)
    result = await collection.insert_one(item_dict)
    item.id = str(result.inserted_id)
    return item

@router.get("/{item_id}")
async def get_accounts_receivable_item(item_id: str):
    item = await collection.find_one({"_id": ObjectId(item_id)})
    if not item:
        raise HTTPException(status_code=404, detail="Accounts receivable not found")
    item["_id"] = str(item["_id"])
    return AccountsReceivable(**item)

@router.put("/{item_id}")
async def update_accounts_receivable_item(item_id: str, item: AccountsReceivable):
    item_dict = item.dict(exclude_unset=True)
    result = await collection.replace_one({"_id": ObjectId(item_id)}, item_dict)
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Accounts receivable not found")
    item.id = item_id
    return item

@router.delete("/{item_id}")
async def delete_accounts_receivable_item(item_id: str):
    result = await collection.delete_one({"_id": ObjectId(item_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Accounts receivable not found")
    return {"message": "Accounts receivable deleted"}