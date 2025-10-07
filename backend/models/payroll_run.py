from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class PayrollRun(BaseModel):
    id: Optional[str] = None
    payrollPeriod: str  # e.g., "2024-10"
    startDate: str
    endDate: str
    totalGrossSalary: float = 0.0
    totalNetSalary: float = 0.0
    totalDeductions: float = 0.0
    totalTaxes: float = 0.0
    totalBenefits: float = 0.0
    currency: str = "USD"
    status: str = "Draft"  # Draft, Processing, Finalized, Posted, Cancelled
    employeeCount: int = 0
    departmentBreakdown: Optional[dict] = {}  # Department-wise totals
    complianceFlags: Optional[List[str]] = []  # Regulatory compliance flags
    postedAt: Optional[datetime] = None
    createdBy: Optional[str] = None
    approvedBy: Optional[str] = None
    notes: Optional[str] = None
    createdAt: datetime = datetime.now()
    updatedAt: datetime = datetime.now()