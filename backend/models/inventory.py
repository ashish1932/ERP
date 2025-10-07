from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class Inventory(BaseModel):
    id: Optional[str] = None
    name: Optional[str] = None
    category: Optional[str] = None
    quantity: Optional[float] = None
    minQuantity: Optional[float] = None
    maxQuantity: Optional[float] = None
    location: Optional[str] = None
    supplier: Optional[str] = None
    partNumber: Optional[str] = None
    unitCost: Optional[float] = None
    totalValue: Optional[float] = None
    lastRestocked: Optional[str] = None
    expiryDate: Optional[str] = None
    status: Optional[str] = None
    notes: Optional[str] = None
    createdAt: Optional[datetime] = None
    updatedAt: Optional[datetime] = None