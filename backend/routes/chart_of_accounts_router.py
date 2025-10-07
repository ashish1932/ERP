from fastapi import APIRouter, HTTPException
from database import db
from models.chart_of_accounts import ChartOfAccount
from bson import ObjectId
from typing import List
from datetime import datetime

router = APIRouter()

chart_of_accounts_collection = db.chart_of_accounts

@router.get("/", response_model=List[ChartOfAccount])
async def get_chart_of_accounts():
    accounts = await chart_of_accounts_collection.find().to_list(length=None)
    for account in accounts:
        account["id"] = str(account["_id"])
        del account["_id"]
    return accounts

@router.get("/{account_id}", response_model=ChartOfAccount)
async def get_chart_of_account(account_id: str):
    account = await chart_of_accounts_collection.find_one({"_id": ObjectId(account_id)})
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")
    account["id"] = str(account["_id"])
    del account["_id"]
    return account

@router.post("/", response_model=ChartOfAccount)
async def create_chart_of_account(account: ChartOfAccount):
    account_dict = account.dict()
    account_dict.pop("id", None)  # Remove id if present
    account_dict["createdAt"] = datetime.now()
    account_dict["updatedAt"] = datetime.now()
    result = await chart_of_accounts_collection.insert_one(account_dict)
    account_dict["id"] = str(result.inserted_id)
    return account_dict

@router.put("/{account_id}", response_model=ChartOfAccount)
async def update_chart_of_account(account_id: str, account: ChartOfAccount):
    account_dict = account.dict()
    account_dict.pop("id", None)  # Remove id if present
    account_dict["updatedAt"] = datetime.now()
    result = await chart_of_accounts_collection.update_one(
        {"_id": ObjectId(account_id)},
        {"$set": account_dict}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Account not found")
    account_dict["id"] = account_id
    return account_dict

@router.delete("/{account_id}")
async def delete_chart_of_account(account_id: str):
    if not account_id or account_id == "undefined":
        raise HTTPException(status_code=400, detail="Invalid account ID")
    try:
        result = await chart_of_accounts_collection.delete_one({"_id": ObjectId(account_id)})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Account not found")
        return {"message": "Account deleted successfully"}
    except Exception as e:
        raise HTTPException(status_code=400, detail="Invalid account ID format")