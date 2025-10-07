from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class DailyTask(BaseModel):
    id: Optional[str] = None
    title: str
    assignedTo: str
    priority: str  # High, Medium, Low
    status: str  # Pending, In Progress, Completed
    dueTime: str
    category: str  # Cleaning, Supplies, Maintenance, HR
    location: str  # Muscat, London, Monaco
    completed: bool = False
    createdAt: Optional[datetime] = None
    updatedAt: Optional[datetime] = None