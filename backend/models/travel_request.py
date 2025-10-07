from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class TravelRequest(BaseModel):
    id: Optional[str] = None
    employee: str
    destination: str
    purpose: str
    departure: str
    returnDate: str
    type: str = "Business"  # 'Business', 'Transfer', 'Training', 'Personal'
    flightRequired: bool = False
    hotelRequired: bool = False
    visaRequired: bool = False
    status: str = "Pending"  # 'Pending', 'Confirmed', 'Cancelled'
    processedBy: Optional[str] = None
    processedDate: Optional[str] = None
    notes: Optional[str] = None
    createdBy: Optional[str] = None
    createdDate: Optional[str] = None
    lastUpdated: Optional[str] = None
    createdAt: Optional[datetime] = None
    updatedAt: Optional[datetime] = None