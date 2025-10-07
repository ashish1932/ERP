from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class AbroadStaff(BaseModel):
    id: Optional[str] = None
    name: str
    role: str
    location: str
    department: str
    salary: str
    status: str
    contractEnd: str
    performance: str
    lastReview: str
    spv: str
    experience: str = "2 years"
    shift: str = "Day"
    contact: str = "+968-XXXX-XXXX"
    tasks: List[str] = ["General duties", "Housekeeping"]
    createdAt: Optional[datetime] = None
    updatedAt: Optional[datetime] = None