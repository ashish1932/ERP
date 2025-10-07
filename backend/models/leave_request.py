from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class LeaveRequest(BaseModel):
    id: Optional[str] = None
    employee: str
    type: str  # 'Annual Leave', 'Sick Leave', 'Personal Leave', 'Maternity Leave', 'Emergency Leave'
    startDate: str
    endDate: str
    reason: str
    status: str = "Pending"  # 'Pending', 'Approved', 'Rejected'
    days: int = 0
    approvedBy: Optional[str] = None
    approvedDate: Optional[str] = None
    createdBy: Optional[str] = None
    createdDate: Optional[str] = None
    lastUpdated: Optional[str] = None
    createdAt: Optional[datetime] = None
    updatedAt: Optional[datetime] = None