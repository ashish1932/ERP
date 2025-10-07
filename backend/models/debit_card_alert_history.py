from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class DebitCardAlertHistory(BaseModel):
    id: Optional[str] = None
    user_id: str
    alert_type: str  # "low_balance", "auto_refill"
    message: str
    triggered_at: datetime
    status: str = "sent"  # sent, failed
    created_at: Optional[datetime] = None