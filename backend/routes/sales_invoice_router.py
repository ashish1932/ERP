from fastapi import APIRouter, HTTPException
from bson import ObjectId
from mongo_collections import collections
from models.sales_invoice import SalesInvoice
from models.accounts_receivable import AccountsReceivable
from datetime import datetime

router = APIRouter()

@router.get("/")
async def get_sales_invoices():
    items = []
    async for item in collections['sales_collection'].find():
        item["id"] = str(item["_id"])
        del item["_id"]
        items.append(item)
    return items

@router.post("/")
async def create_sales_invoice(item: SalesInvoice):
    item_dict = item.dict(exclude_unset=True)
    result = await collections['sales_collection'].insert_one(item_dict)
    item.id = str(result.inserted_id)

    # Create receivable entry if there's outstanding amount
    if item.outstandingAmount > 0:
        receivable = AccountsReceivable(
            company="cube",  # Default company
            reportDate=datetime.now().strftime("%Y-%m-%d"),
            partyType="Customer",
            party=item.customer,
            customer=item.customer,
            invoiceNumber=item.series,  # Using series as invoice number
            invoiceDate=item.date,
            outstandingAmount=item.outstandingAmount,
            totalAmount=item.grandTotal,
            paymentTerms="Net 30",  # Default
            reference=f"Sales Invoice {item.series}",
            description=f"Sale to {item.customer}",
            status="Pending",
            createdBy="System",
            createdAt=datetime.now(),
            updatedAt=datetime.now()
        )
        receivable_dict = receivable.dict(exclude_unset=True)
        await collections['accounts_receivable'].insert_one(receivable_dict)

    return item

@router.get("/{item_id}")
async def get_sales_invoice(item_id: str):
    item = await collections['sales_collection'].find_one({"_id": ObjectId(item_id)})
    if not item:
        raise HTTPException(status_code=404, detail="Sales invoice not found")
    item["_id"] = str(item["_id"])
    return SalesInvoice(**item)

@router.put("/{item_id}")
async def update_sales_invoice(item_id: str, item: SalesInvoice):
    item_dict = item.dict(exclude_unset=True)
    result = await collections['sales_collection'].replace_one({"_id": ObjectId(item_id)}, item_dict)
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Sales invoice not found")
    item.id = item_id
    return item

@router.delete("/{item_id}")
async def delete_sales_invoice(item_id: str):
    result = await collections['sales_collection'].delete_one({"_id": ObjectId(item_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Sales invoice not found")
    return {"message": "Sales invoice deleted"}