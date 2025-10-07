from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class PayrollJournalEntry(BaseModel):
    id: Optional[str] = None
    payrollRunId: str  # Reference to PayrollRun
    employeeId: Optional[str] = None  # Reference to Employee (if employee-specific)
    journalNumber: str  # Auto-generated unique journal number
    postingDate: datetime = datetime.now()
    description: str
    currency: str = "USD"
    exchangeRate: float = 1.0  # For multi-currency support

    # Journal entry lines (debit/credit entries)
    entries: List[dict] = []  # [{"account": "Salaries Expense", "amount": 5000, "type": "debit"}, ...]

    # Totals for validation
    totalDebit: float = 0.0
    totalCredit: float = 0.0
    isBalanced: bool = False

    # Audit and compliance fields
    createdBy: str
    approvedBy: Optional[str] = None
    postedBy: Optional[str] = None
    reversedBy: Optional[str] = None
    reversalReason: Optional[str] = None
    originalEntryId: Optional[str] = None  # For reversals

    # Status and workflow
    status: str = "Draft"  # Draft, Posted, Reversed, Cancelled
    postedAt: Optional[datetime] = None
    reversedAt: Optional[datetime] = None

    # Compliance and regulatory
    complianceFlags: Optional[List[str]] = []
    regulatoryReference: Optional[str] = None
    taxPeriod: Optional[str] = None

    # Additional metadata
    department: Optional[str] = None
    costCenter: Optional[str] = None
    notes: Optional[str] = None

    createdAt: datetime = datetime.now()
    updatedAt: datetime = datetime.now()