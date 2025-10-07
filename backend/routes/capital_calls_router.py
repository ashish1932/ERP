from fastapi import APIRouter, HTTPException, BackgroundTasks
from typing import List, Optional
from datetime import datetime
from bson import ObjectId

from database import db
from models.investment_management import (
    CapitalCall, CapitalCallAllocation, CapitalCallAlert, CapitalCallPayment,
    CapitalCallStatus, AlertStatus, PaymentStatus, CapitalCallSummary
)
from services.alert_system import AlertSystem

router = APIRouter()
alert_system = AlertSystem(db)

# Capital Calls CRUD
@router.post("/capital-calls", response_model=CapitalCall)
async def create_capital_call(capital_call: CapitalCall):
    """Create a new capital call"""
    try:
        capital_call_dict = capital_call.dict(exclude_unset=True)
        capital_call_dict["_id"] = ObjectId()
        capital_call_dict["id"] = str(capital_call_dict["_id"])

        result = await db.capital_calls.insert_one(capital_call_dict)
        capital_call_dict["id"] = str(result.inserted_id)
        return CapitalCall(**capital_call_dict)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create capital call: {str(e)}")

@router.get("/capital-calls", response_model=List[CapitalCall])
async def get_capital_calls(
    fund_id: Optional[str] = None,
    status: Optional[CapitalCallStatus] = None
):
    """Get capital calls with optional filtering"""
    try:
        query = {}
        if fund_id:
            query["fund_id"] = fund_id
        if status:
            query["status"] = status.value

        calls = []
        async for call in db.capital_calls.find(query).sort("created_at", -1):
            call["id"] = str(call["_id"])
            calls.append(CapitalCall(**call))
        return calls
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to retrieve capital calls: {str(e)}")

@router.get("/capital-calls/{call_id}", response_model=CapitalCall)
async def get_capital_call(call_id: str):
    """Get a specific capital call"""
    try:
        call = await db.capital_calls.find_one({"_id": ObjectId(call_id)})
        if not call:
            raise HTTPException(status_code=404, detail="Capital call not found")
        call["id"] = str(call["_id"])
        return CapitalCall(**call)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to retrieve capital call: {str(e)}")

@router.put("/capital-calls/{call_id}", response_model=CapitalCall)
async def update_capital_call(call_id: str, call_update: dict):
    """Update a capital call"""
    try:
        call_update["updated_at"] = datetime.now()

        result = await db.capital_calls.update_one(
            {"_id": ObjectId(call_id)},
            {"$set": call_update}
        )

        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Capital call not found")

        updated_call = await db.capital_calls.find_one({"_id": ObjectId(call_id)})
        updated_call["id"] = str(updated_call["_id"])
        return CapitalCall(**updated_call)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to update capital call: {str(e)}")

@router.delete("/capital-calls/{call_id}")
async def delete_capital_call(call_id: str):
    """Delete a capital call (only if draft status)"""
    try:
        call = await db.capital_calls.find_one({"_id": ObjectId(call_id)})
        if not call:
            raise HTTPException(status_code=404, detail="Capital call not found")

        if call["status"] != "DRAFT":
            raise HTTPException(status_code=400, detail="Can only delete draft capital calls")

        result = await db.capital_calls.delete_one({"_id": ObjectId(call_id)})
        return {"message": "Capital call deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to delete capital call: {str(e)}")

@router.post("/capital-calls/{call_id}/issue", response_model=CapitalCall)
async def issue_capital_call(call_id: str, background_tasks: BackgroundTasks):
    """Issue a capital call - create allocations and send alerts"""
    try:
        call = await db.capital_calls.find_one({"_id": ObjectId(call_id)})
        if not call:
            raise HTTPException(status_code=404, detail="Capital call not found")

        if call["status"] != "DRAFT":
            raise HTTPException(status_code=400, detail="Capital call is not in draft status")

        fund_id = call["fund_id"]

        # Get all active commitments for this fund
        commitments = []
        async for commitment in db.commitments.find({
            "fund_id": fund_id,
            "status": "ACTIVE"
        }):
            commitments.append(commitment)

        if not commitments:
            raise HTTPException(status_code=400, detail="No active commitments found for this fund")

        total_committed = sum(c["committed_amount"] for c in commitments)
        call_amount = call["total_amount"]

        if call_amount > total_committed:
            raise HTTPException(status_code=400, detail="Call amount exceeds total committed capital")

        # Create allocations for each investor
        allocations = []
        for commitment in commitments:
            investor_id = commitment["investor_id"]
            committed_amount = commitment["committed_amount"]

            # Pro-rate the call amount based on commitment percentage
            allocated_amount = (committed_amount / total_committed) * call_amount

            allocation = {
                "_id": ObjectId(),
                "id": str(ObjectId()),
                "capital_call_id": call_id,
                "investor_id": investor_id,
                "allocated_amount": allocated_amount,
                "paid_amount": 0.0,
                "payment_status": "PENDING",
                "payment_due_date": call["due_date"],
                "created_at": datetime.now(),
                "updated_at": datetime.now()
            }

            await db.capital_call_allocations.insert_one(allocation)
            allocations.append(allocation)

        # Update capital call status
        await db.capital_calls.update_one(
            {"_id": ObjectId(call_id)},
            {
                "$set": {
                    "status": "ISSUED",
                    "issued_date": datetime.now(),
                    "updated_at": datetime.now()
                }
            }
        )

        # Send alerts to investors
        background_tasks.add_task(send_capital_call_alerts, call_id, allocations)

        updated_call = await db.capital_calls.find_one({"_id": ObjectId(call_id)})
        updated_call["id"] = str(updated_call["_id"])
        return CapitalCall(**updated_call)

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to issue capital call: {str(e)}")

@router.get("/capital-calls/{call_id}/summary", response_model=CapitalCallSummary)
async def get_capital_call_summary(call_id: str):
    """Get comprehensive summary for a capital call"""
    try:
        call = await db.capital_calls.find_one({"_id": ObjectId(call_id)})
        if not call:
            raise HTTPException(status_code=404, detail="Capital call not found")

        # Get allocations for this call
        allocations = []
        async for alloc in db.capital_call_allocations.find({"capital_call_id": call_id}):
            allocations.append(alloc)

        total_allocated = sum(a["allocated_amount"] for a in allocations)
        total_paid = sum(a["paid_amount"] for a in allocations)
        total_pending = total_allocated - total_paid

        payment_rate = (total_paid / total_allocated * 100) if total_allocated > 0 else 0

        overdue_allocations = 0
        now = datetime.now()
        for alloc in allocations:
            if alloc["payment_status"] in ["PENDING", "PARTIAL"] and alloc["payment_due_date"] < now:
                overdue_allocations += 1

        call["id"] = str(call["_id"])
        return CapitalCallSummary(
            capital_call=CapitalCall(**call),
            total_allocated=total_allocated,
            total_paid=total_paid,
            total_pending=total_pending,
            payment_rate=payment_rate,
            overdue_allocations=overdue_allocations
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get capital call summary: {str(e)}")

# Capital Call Allocations
@router.get("/capital-calls/{call_id}/allocations", response_model=List[CapitalCallAllocation])
async def get_call_allocations(call_id: str):
    """Get allocations for a capital call"""
    try:
        allocations = []
        async for alloc in db.capital_call_allocations.find({"capital_call_id": call_id}):
            alloc["id"] = str(alloc["_id"])
            allocations.append(CapitalCallAllocation(**alloc))
        return allocations
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to retrieve allocations: {str(e)}")

@router.post("/allocations/{allocation_id}/payments", response_model=CapitalCallPayment)
async def record_payment(allocation_id: str, payment: CapitalCallPayment):
    """Record a payment against a capital call allocation"""
    try:
        allocation = await db.capital_call_allocations.find_one({"_id": ObjectId(allocation_id)})
        if not allocation:
            raise HTTPException(status_code=404, detail="Allocation not found")

        payment_dict = payment.dict(exclude_unset=True)
        payment_dict["_id"] = ObjectId()
        payment_dict["id"] = str(payment_dict["_id"])
        payment_dict["capital_call_allocation_id"] = allocation_id

        result = await db.capital_call_payments.insert_one(payment_dict)

        # Update allocation paid amount and status
        new_paid_amount = allocation["paid_amount"] + payment.amount
        new_status = "COMPLETED" if new_paid_amount >= allocation["allocated_amount"] else "PARTIAL"

        await db.capital_call_allocations.update_one(
            {"_id": ObjectId(allocation_id)},
            {
                "$set": {
                    "paid_amount": new_paid_amount,
                    "payment_status": new_status,
                    "updated_at": datetime.now()
                }
            }
        )

        payment_dict["id"] = str(result.inserted_id)
        return CapitalCallPayment(**payment_dict)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to record payment: {str(e)}")

# Capital Call Alerts
@router.get("/alerts", response_model=List[CapitalCallAlert])
async def get_alerts(investor_id: Optional[str] = None, status: Optional[AlertStatus] = None):
    """Get capital call alerts"""
    try:
        query = {}
        if investor_id:
            query["investor_id"] = investor_id
        if status:
            query["status"] = status.value

        alerts = []
        async for alert in db.capital_call_alerts.find(query).sort("sent_at", -1):
            alert["id"] = str(alert["_id"])
            alerts.append(CapitalCallAlert(**alert))
        return alerts
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to retrieve alerts: {str(e)}")

@router.put("/alerts/{alert_id}/acknowledge")
async def acknowledge_alert(alert_id: str):
    """Acknowledge a capital call alert"""
    try:
        result = await db.capital_call_alerts.update_one(
            {"_id": ObjectId(alert_id)},
            {
                "$set": {
                    "status": "ACKNOWLEDGED",
                    "acknowledged_at": datetime.now()
                }
            }
        )

        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Alert not found")

        return {"message": "Alert acknowledged successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to acknowledge alert: {str(e)}")

@router.put("/alerts/{alert_id}/read")
async def mark_alert_read(alert_id: str):
    """Mark a capital call alert as read"""
    try:
        result = await db.capital_call_alerts.update_one(
            {"_id": ObjectId(alert_id)},
            {
                "$set": {
                    "status": "READ",
                    "read_at": datetime.now()
                }
            }
        )

        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Alert not found")

        return {"message": "Alert marked as read"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to mark alert as read: {str(e)}")

# Background task to send alerts
async def send_capital_call_alerts(call_id: str, allocations: list):
    """Send capital call alerts to all allocated investors"""
    try:
        call = await db.capital_calls.find_one({"_id": ObjectId(call_id)})
        if not call:
            return

        for allocation in allocations:
            investor_id = allocation["investor_id"]
            allocated_amount = allocation["allocated_amount"]

            # Get investor details
            investor = await db.investors.find_one({"_id": ObjectId(investor_id)})
            if not investor:
                continue

            # Get fund details
            fund = await db.investment_funds.find_one({"_id": ObjectId(call["fund_id"])})
            if not fund:
                continue

            alert = {
                "_id": ObjectId(),
                "id": str(ObjectId()),
                "capital_call_allocation_id": str(allocation["_id"]),
                "investor_id": investor_id,
                "alert_type": "CAPITAL_CALL",
                "title": f"Capital Call: {call['call_number']} - {fund['name']}",
                "message": f"You have been allocated ${allocated_amount:,.2f} for capital call '{call['call_number']}' from fund '{fund['name']}'. Payment due by {call['due_date'].strftime('%Y-%m-%d')}.",
                "status": "SENT",
                "sent_at": datetime.now(),
                "created_at": datetime.now()
            }

            await db.capital_call_alerts.insert_one(alert)

    except Exception as e:
        print(f"Error sending capital call alerts: {e}")