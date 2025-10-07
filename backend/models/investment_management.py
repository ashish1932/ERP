from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum

class FundStatus(str, Enum):
    ACTIVE = "ACTIVE"
    CLOSED = "CLOSED"
    LIQUIDATING = "LIQUIDATING"

class InvestorStatus(str, Enum):
    ACTIVE = "ACTIVE"
    INACTIVE = "INACTIVE"

class CommitmentStatus(str, Enum):
    ACTIVE = "ACTIVE"
    DEFAULTED = "DEFAULTED"
    WITHDRAWN = "WITHDRAWN"

class CapitalCallStatus(str, Enum):
    DRAFT = "DRAFT"
    ISSUED = "ISSUED"
    CLOSED = "CLOSED"

class AlertStatus(str, Enum):
    SENT = "SENT"
    READ = "READ"
    ACKNOWLEDGED = "ACKNOWLEDGED"

class PaymentStatus(str, Enum):
    PENDING = "PENDING"
    PARTIAL = "PARTIAL"
    COMPLETED = "COMPLETED"
    OVERDUE = "OVERDUE"

class InvestmentFund(BaseModel):
    """Investment fund model"""
    id: Optional[str] = None
    name: str
    description: Optional[str] = None
    currency: str = "USD"
    target_commitment: float
    total_committed: float = 0.0
    total_called: float = 0.0
    total_paid: float = 0.0
    status: FundStatus = FundStatus.ACTIVE
    fund_manager: Optional[str] = None
    inception_date: datetime
    closing_date: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)

class Investor(BaseModel):
    """Investor model"""
    id: Optional[str] = None
    name: str
    email: str
    phone: Optional[str] = None
    address: Optional[str] = None
    tax_id: Optional[str] = None
    status: InvestorStatus = InvestorStatus.ACTIVE
    contact_person: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)

class Commitment(BaseModel):
    """Investor commitment to a fund"""
    id: Optional[str] = None
    fund_id: str
    investor_id: str
    committed_amount: float
    commitment_date: datetime
    status: CommitmentStatus = CommitmentStatus.ACTIVE
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)

class CapitalCall(BaseModel):
    """Capital call issued to investors"""
    id: Optional[str] = None
    fund_id: str
    call_number: str  # e.g., "Call 1", "Call 2"
    total_amount: float
    description: str
    due_date: datetime
    status: CapitalCallStatus = CapitalCallStatus.DRAFT
    issued_date: Optional[datetime] = None
    closed_date: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)

class CapitalCallAllocation(BaseModel):
    """Allocation of capital call to specific investor"""
    id: Optional[str] = None
    capital_call_id: str
    investor_id: str
    allocated_amount: float
    paid_amount: float = 0.0
    payment_status: PaymentStatus = PaymentStatus.PENDING
    payment_due_date: datetime
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)

class CapitalCallAlert(BaseModel):
    """Alert/notification sent to investor"""
    id: Optional[str] = None
    capital_call_allocation_id: str
    investor_id: str
    alert_type: str = "CAPITAL_CALL"
    title: str
    message: str
    status: AlertStatus = AlertStatus.SENT
    sent_at: datetime = Field(default_factory=datetime.now)
    read_at: Optional[datetime] = None
    acknowledged_at: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.now)

class CapitalCallPayment(BaseModel):
    """Payment made against capital call allocation"""
    id: Optional[str] = None
    capital_call_allocation_id: str
    amount: float
    payment_date: datetime
    payment_method: str
    reference_number: Optional[str] = None
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.now)

# Response models for API
class FundSummary(BaseModel):
    fund: InvestmentFund
    total_investors: int
    total_commitments: float
    total_called: float
    total_paid: float
    pending_calls: float

class InvestorSummary(BaseModel):
    investor: Investor
    total_commitments: float
    total_called: float
    total_paid: float
    pending_payments: float
    active_funds: int

class CapitalCallSummary(BaseModel):
    capital_call: CapitalCall
    total_allocated: float
    total_paid: float
    total_pending: float
    payment_rate: float  # percentage paid
    overdue_allocations: int