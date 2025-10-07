from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class SystemSettings(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    theme: str = Field(default="light", description="UI theme (light/dark)")
    language: str = Field(default="en", description="System language")
    timezone: str = Field(default="UTC", description="System timezone")
    email_notifications: bool = Field(default=True, description="Enable email notifications")
    auto_backup: bool = Field(default=False, description="Enable automatic backups")

    # Email configuration for approvals
    email_provider: str = Field(default="sendgrid", description="Email service provider")
    sendgrid_api_key: Optional[str] = Field(default=None, description="SendGrid API key")
    email_from: str = Field(default="noreply@universererp.com", description="From email address")
    token_expiration_hours: int = Field(default=24, description="Token expiration in hours")

    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        allow_population_by_field_name = True
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }