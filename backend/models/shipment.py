from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class Content(BaseModel):
    item: str
    quantity: float
    weight: str
    value: float

class Shipment(BaseModel):
    id: Optional[str] = None
    title: Optional[str] = None
    type: Optional[str] = None
    status: Optional[str] = None
    origin: Optional[str] = None
    destination: Optional[str] = None
    departureDate: Optional[str] = None
    estimatedArrival: Optional[str] = None
    actualArrival: Optional[str] = None
    transportMethod: Optional[str] = None
    carrier: Optional[str] = None
    trackingNumber: Optional[str] = None
    contents: Optional[List[Content]] = None
    totalWeight: Optional[str] = None
    totalValue: Optional[float] = None
    insurance: Optional[float] = None
    cost: Optional[float] = None
    priority: Optional[str] = None
    notes: Optional[str] = None
    createdBy: Optional[str] = None
    createdDate: Optional[str] = None
    lastUpdated: Optional[str] = None
    createdAt: Optional[datetime] = None
    updatedAt: Optional[datetime] = None