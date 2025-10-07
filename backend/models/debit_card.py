from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class DebitCard(BaseModel):
    id: Optional[str] = None
    card_number: str  # Masked or full, but for security, masked
    balance: float
    user_id: str  # Assuming user system
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None