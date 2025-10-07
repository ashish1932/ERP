from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class ApprovalLog(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    request_type: str  # 'leave', 'travel', etc.
    request_id: str
    action: str  # 'approve' or 'reject'
    approver_id: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    ip_address: Optional[str] = None

    class Config:
        allow_population_by_field_name = True
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }