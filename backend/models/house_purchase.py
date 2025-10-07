from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class HousePurchase(BaseModel):
    id: Optional[str] = None
    property: Optional[str] = None  # Property name or ID
    item: str
    vendor: Optional[str] = None  # Made optional for backward compatibility
    quantity: int
    price: Optional[str] = None  # Made optional for backward compatibility
    total: Optional[str] = None
    paymentStatus: Optional[str] = "Pending"  # Made optional with default
    status: Optional[str] = None  # Delivered, Pending, Ordered (for backward compatibility)
    date: str
    supplier: Optional[str] = None  # For backward compatibility
    description: Optional[str] = None
    notes: Optional[str] = None
    category: Optional[str] = None  # Furniture, Appliances, Security, etc.
    createdAt: Optional[datetime] = None
    updatedAt: Optional[datetime] = None