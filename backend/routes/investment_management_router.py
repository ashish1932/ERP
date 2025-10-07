from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
from datetime import datetime
from bson import ObjectId

from database import db
from models.investment_management import (
    InvestmentFund, Investor, Commitment, FundSummary, InvestorSummary,
    FundStatus, InvestorStatus, CommitmentStatus
)

router = APIRouter()

# Investment Funds CRUD
@router.post("/funds", response_model=InvestmentFund)
async def create_fund(fund: InvestmentFund):
    """Create a new investment fund"""
    try:
        fund_dict = fund.dict(exclude_unset=True)
        fund_dict["_id"] = ObjectId()
        fund_dict["id"] = str(fund_dict["_id"])

        result = await db.investment_funds.insert_one(fund_dict)
        fund_dict["id"] = str(result.inserted_id)
        return InvestmentFund(**fund_dict)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create fund: {str(e)}")

@router.get("/funds", response_model=List[InvestmentFund])
async def get_funds(status: Optional[FundStatus] = None):
    """Get all investment funds"""
    try:
        query = {}
        if status:
            query["status"] = status.value

        funds = []
        async for fund in db.investment_funds.find(query).sort("created_at", -1):
            fund["id"] = str(fund["_id"])
            funds.append(InvestmentFund(**fund))
        return funds
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to retrieve funds: {str(e)}")

@router.get("/funds/{fund_id}", response_model=InvestmentFund)
async def get_fund(fund_id: str):
    """Get a specific investment fund"""
    try:
        fund = await db.investment_funds.find_one({"_id": ObjectId(fund_id)})
        if not fund:
            raise HTTPException(status_code=404, detail="Fund not found")
        fund["id"] = str(fund["_id"])
        return InvestmentFund(**fund)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to retrieve fund: {str(e)}")

@router.put("/funds/{fund_id}", response_model=InvestmentFund)
async def update_fund(fund_id: str, fund_update: dict):
    """Update an investment fund"""
    try:
        fund_update["updated_at"] = datetime.now()

        result = await db.investment_funds.update_one(
            {"_id": ObjectId(fund_id)},
            {"$set": fund_update}
        )

        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Fund not found")

        updated_fund = await db.investment_funds.find_one({"_id": ObjectId(fund_id)})
        updated_fund["id"] = str(updated_fund["_id"])
        return InvestmentFund(**updated_fund)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to update fund: {str(e)}")

@router.delete("/funds/{fund_id}")
async def delete_fund(fund_id: str):
    """Delete an investment fund"""
    try:
        result = await db.investment_funds.delete_one({"_id": ObjectId(fund_id)})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Fund not found")
        return {"message": "Fund deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to delete fund: {str(e)}")

@router.get("/funds/{fund_id}/summary", response_model=FundSummary)
async def get_fund_summary(fund_id: str):
    """Get comprehensive summary for a fund"""
    try:
        fund = await db.investment_funds.find_one({"_id": ObjectId(fund_id)})
        if not fund:
            raise HTTPException(status_code=404, detail="Fund not found")

        # Get commitments for this fund
        commitments = []
        async for commitment in db.commitments.find({"fund_id": fund_id}):
            commitments.append(commitment)

        total_investors = len(set(c["investor_id"] for c in commitments))
        total_commitments = sum(c["committed_amount"] for c in commitments)

        # Get capital calls for this fund
        capital_calls = []
        async for call in db.capital_calls.find({"fund_id": fund_id}):
            capital_calls.append(call)

        total_called = sum(c["total_amount"] for c in capital_calls)

        # Get payments
        total_paid = 0.0
        for call in capital_calls:
            call_id = str(call["_id"])
            async for payment in db.capital_call_payments.find({"capital_call_allocation_id": {"$regex": f"^{call_id}"}}):
                total_paid += payment["amount"]

        fund["id"] = str(fund["_id"])
        return FundSummary(
            fund=InvestmentFund(**fund),
            total_investors=total_investors,
            total_commitments=total_commitments,
            total_called=total_called,
            total_paid=total_paid,
            pending_calls=total_called - total_paid
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get fund summary: {str(e)}")

# Investors CRUD
@router.post("/investors", response_model=Investor)
async def create_investor(investor: Investor):
    """Create a new investor"""
    try:
        investor_dict = investor.dict(exclude_unset=True)
        investor_dict["_id"] = ObjectId()
        investor_dict["id"] = str(investor_dict["_id"])

        result = await db.investors.insert_one(investor_dict)
        investor_dict["id"] = str(result.inserted_id)
        return Investor(**investor_dict)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create investor: {str(e)}")

@router.get("/investors", response_model=List[Investor])
async def get_investors(status: Optional[InvestorStatus] = None):
    """Get all investors"""
    try:
        query = {}
        if status:
            query["status"] = status.value

        investors = []
        async for investor in db.investors.find(query).sort("created_at", -1):
            investor["id"] = str(investor["_id"])
            investors.append(Investor(**investor))
        return investors
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to retrieve investors: {str(e)}")

@router.get("/investors/{investor_id}", response_model=Investor)
async def get_investor(investor_id: str):
    """Get a specific investor"""
    try:
        investor = await db.investors.find_one({"_id": ObjectId(investor_id)})
        if not investor:
            raise HTTPException(status_code=404, detail="Investor not found")
        investor["id"] = str(investor["_id"])
        return Investor(**investor)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to retrieve investor: {str(e)}")

@router.put("/investors/{investor_id}", response_model=Investor)
async def update_investor(investor_id: str, investor_update: dict):
    """Update an investor"""
    try:
        investor_update["updated_at"] = datetime.now()

        result = await db.investors.update_one(
            {"_id": ObjectId(investor_id)},
            {"$set": investor_update}
        )

        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Investor not found")

        updated_investor = await db.investors.find_one({"_id": ObjectId(investor_id)})
        updated_investor["id"] = str(updated_investor["_id"])
        return Investor(**updated_investor)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to update investor: {str(e)}")

@router.delete("/investors/{investor_id}")
async def delete_investor(investor_id: str):
    """Delete an investor"""
    try:
        result = await db.investors.delete_one({"_id": ObjectId(investor_id)})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Investor not found")
        return {"message": "Investor deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to delete investor: {str(e)}")

@router.get("/investors/{investor_id}/summary", response_model=InvestorSummary)
async def get_investor_summary(investor_id: str):
    """Get comprehensive summary for an investor"""
    try:
        investor = await db.investors.find_one({"_id": ObjectId(investor_id)})
        if not investor:
            raise HTTPException(status_code=404, detail="Investor not found")

        # Get commitments for this investor
        commitments = []
        async for commitment in db.commitments.find({"investor_id": investor_id}):
            commitments.append(commitment)

        total_commitments = sum(c["committed_amount"] for c in commitments)
        active_funds = len([c for c in commitments if c["status"] == "ACTIVE"])

        # Get capital call allocations for this investor
        allocations = []
        async for alloc in db.capital_call_allocations.find({"investor_id": investor_id}):
            allocations.append(alloc)

        total_called = sum(a["allocated_amount"] for a in allocations)
        total_paid = sum(a["paid_amount"] for a in allocations)
        pending_payments = total_called - total_paid

        investor["id"] = str(investor["_id"])
        return InvestorSummary(
            investor=Investor(**investor),
            total_commitments=total_commitments,
            total_called=total_called,
            total_paid=total_paid,
            pending_payments=pending_payments,
            active_funds=active_funds
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get investor summary: {str(e)}")

# Commitments CRUD
@router.post("/commitments", response_model=Commitment)
async def create_commitment(commitment: Commitment):
    """Create a new commitment"""
    try:
        commitment_dict = commitment.dict(exclude_unset=True)
        commitment_dict["_id"] = ObjectId()
        commitment_dict["id"] = str(commitment_dict["_id"])

        result = await db.commitments.insert_one(commitment_dict)
        commitment_dict["id"] = str(result.inserted_id)
        return Commitment(**commitment_dict)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create commitment: {str(e)}")

@router.get("/commitments", response_model=List[Commitment])
async def get_commitments(
    fund_id: Optional[str] = None,
    investor_id: Optional[str] = None,
    status: Optional[CommitmentStatus] = None
):
    """Get commitments with optional filtering"""
    try:
        query = {}
        if fund_id:
            query["fund_id"] = fund_id
        if investor_id:
            query["investor_id"] = investor_id
        if status:
            query["status"] = status.value

        commitments = []
        async for commitment in db.commitments.find(query).sort("commitment_date", -1):
            commitment["id"] = str(commitment["_id"])
            commitments.append(Commitment(**commitment))
        return commitments
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to retrieve commitments: {str(e)}")

@router.get("/commitments/{commitment_id}", response_model=Commitment)
async def get_commitment(commitment_id: str):
    """Get a specific commitment"""
    try:
        commitment = await db.commitments.find_one({"_id": ObjectId(commitment_id)})
        if not commitment:
            raise HTTPException(status_code=404, detail="Commitment not found")
        commitment["id"] = str(commitment["_id"])
        return Commitment(**commitment)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to retrieve commitment: {str(e)}")

@router.put("/commitments/{commitment_id}", response_model=Commitment)
async def update_commitment(commitment_id: str, commitment_update: dict):
    """Update a commitment"""
    try:
        commitment_update["updated_at"] = datetime.now()

        result = await db.commitments.update_one(
            {"_id": ObjectId(commitment_id)},
            {"$set": commitment_update}
        )

        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Commitment not found")

        updated_commitment = await db.commitments.find_one({"_id": ObjectId(commitment_id)})
        updated_commitment["id"] = str(updated_commitment["_id"])
        return Commitment(**updated_commitment)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to update commitment: {str(e)}")

@router.delete("/commitments/{commitment_id}")
async def delete_commitment(commitment_id: str):
    """Delete a commitment"""
    try:
        result = await db.commitments.delete_one({"_id": ObjectId(commitment_id)})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Commitment not found")
        return {"message": "Commitment deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to delete commitment: {str(e)}")