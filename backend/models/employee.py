from pydantic import BaseModel
from typing import Optional, Union
from datetime import datetime

class Employee(BaseModel):
    id: Optional[str] = None
    name: Optional[str] = None
    employeeId: Optional[str] = None
    designation: Optional[str] = None
    department: Optional[str] = None
    location: Optional[str] = None
    country: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    dateOfBirth: Optional[str] = None
    gender: Optional[str] = None
    address: Optional[str] = None
    emergencyContact: Optional[str] = None
    emergencyPhone: Optional[str] = None
    salary: Optional[Union[str, int]] = None
    bankAccount: Optional[str] = None

    # Payroll-specific fields
    payrollComponents: Optional[dict] = {}  # {"basic": 5000, "hra": 2500, "conveyance": 1920}
    taxInformation: Optional[dict] = {}  # {"pan": "ABCDE1234F", "tax_slab": "30%", "deductions": {...}}
    payrollStatus: str = "Active"  # Active, Inactive, Terminated
    lastPayrollDate: Optional[str] = None
    payrollAccount: Optional[str] = None  # Specific account for this employee
    contractStart: Optional[str] = None
    contractEnd: Optional[str] = None
    reportingManager: Optional[str] = None
    status: str = "Active"
    avatar: Optional[str] = None
    createdBy: Optional[str] = None
    createdDate: Optional[str] = None
    lastUpdated: Optional[str] = None
    createdAt: Optional[datetime] = None
    updatedAt: Optional[datetime] = None