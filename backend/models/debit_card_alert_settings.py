from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class DebitCardAlertSettings(BaseModel):
    id: Optional[str] = None
    user_id: str
    threshold: float  # e.g., 5000
    notification_methods: List[str]  # ["dashboard", "email", "sms"]
    auto_refill_enabled: bool = False
    auto_refill_amount: Optional[float] = None  # e.g., 10000
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None