from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class FleetMaintenance(BaseModel):
    id: Optional[str] = None
    vehicle: str  # Vehicle identifier (e.g., "Mercedes S-Class (MUS-001)")
    location: str  # Default to 'Fleet Workshop'
    title: str
    description: str
    priority: str  # 'High', 'Medium', 'Low'
    status: str  # 'Pending Approval', 'In Progress', 'Completed', 'Pending Quote', 'Scheduled', 'Cancelled'
    assignedTo: Optional[str] = None
    estimatedCost: str
    requestedDate: str
    dueDate: str
    category: str  # 'Engine', 'Transmission', 'Brakes', 'Electrical', 'Suspension', 'Tires', 'HVAC', 'Body Work', 'Other'
    urgency: str  # 'Critical', 'Important', 'Normal', 'Routine'
    createdBy: Optional[str] = None
    createdDate: Optional[str] = None
    lastUpdated: Optional[str] = None
    createdAt: Optional[datetime] = None
    updatedAt: Optional[datetime] = None