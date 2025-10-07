from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class PaymentReference(BaseModel):
    referenceType: str  # "Sales Invoice", "Journal Entry", etc.
    referenceName: str
    amount: float

class CustomerPayment(BaseModel):
    id: Optional[str] = None
    paymentType: str = "Receive"  # Always "Receive" for receivables
    postingDate: str
    company: str
    partyType: str = "Customer"
    party: str  # Customer name
    paymentMethod: Optional[str] = None
    paymentAccount: Optional[str] = None
    paidTo: Optional[str] = None
    amount: float
    receivedAmount: float
    outstandingAmount: float = 0
    referenceNo: Optional[str] = None
    referenceDate: Optional[str] = None
    project: Optional[str] = None
    costCenter: Optional[str] = None
    writeOffAmount: float = 0
    baseWriteOffAmount: float = 0
    writeOffAccount: Optional[str] = None
    writeOffCostCenter: Optional[str] = None
    references: List[PaymentReference] = []
    remarks: Optional[str] = None
    status: str = "Draft"
    createdBy: Optional[str] = None
    createdAt: Optional[datetime] = None
    updatedAt: Optional[datetime] = None