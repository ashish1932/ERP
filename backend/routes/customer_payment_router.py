from fastapi import APIRouter, HTTPException
from bson import ObjectId
from database import db
from models.customer_payment import CustomerPayment
from datetime import datetime

router = APIRouter()
collection = db.customer_payments

@router.get("/")
async def get_customer_payments():
    items = []
    async for item in collection.find():
        item["id"] = str(item["_id"])
        del item["_id"]
        items.append(item)
    return items

@router.post("/")
async def create_customer_payment(item: CustomerPayment):
    item_dict = item.dict(exclude_unset=True)
    result = await collection.insert_one(item_dict)
    item.id = str(result.inserted_id)

    # Update receivable outstanding amounts
    for reference in item.references:
        if reference.referenceType == "Sales Invoice":
            # Find the receivable for this invoice
            receivable = await db.accounts_receivable.find_one({
                "invoiceNumber": reference.referenceName,
                "party": item.party
            })
            if receivable:
                new_outstanding = receivable["outstandingAmount"] - reference.amount
                await db.accounts_receivable.update_one(
                    {"_id": receivable["_id"]},
                    {
                        "$set": {
                            "outstandingAmount": max(0, new_outstanding),  # Ensure not negative
                            "updatedAt": datetime.now(),
                            "status": "Paid" if new_outstanding <= 0 else "Partially Paid"
                        }
                    }
                )

    return item

@router.get("/{item_id}")
async def get_customer_payment_item(item_id: str):
    item = await collection.find_one({"_id": ObjectId(item_id)})
    if not item:
        raise HTTPException(status_code=404, detail="Customer payment not found")
    item["_id"] = str(item["_id"])
    return CustomerPayment(**item)

@router.put("/{item_id}")
async def update_customer_payment_item(item_id: str, item: CustomerPayment):
    item_dict = item.dict(exclude_unset=True)
    result = await collection.replace_one({"_id": ObjectId(item_id)}, item_dict)
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Customer payment not found")
    item.id = item_id
    return item

@router.delete("/{item_id}")
async def delete_customer_payment_item(item_id: str):
    result = await collection.delete_one({"_id": ObjectId(item_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Customer payment not found")
    return {"message": "Customer payment deleted"}