from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class Property(BaseModel):
    id: Optional[str] = None
    name: str
    location: str
    type: str  # Primary Residence, Business Residence, Racing Residence
    status: str  # Active, Inactive
    staffCount: int
    monthlyCost: str
    lastMaintenance: str
    address: Optional[str] = None
    spv: Optional[str] = None
    createdAt: Optional[datetime] = None
    updatedAt: Optional[datetime] = None