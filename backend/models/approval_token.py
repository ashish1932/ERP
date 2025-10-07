from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class ApprovalToken(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    token: str
    used: bool = False
    used_at: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        allow_population_by_field_name = True
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }