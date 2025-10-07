from pydantic import BaseModel
from typing import Optional, List, Dict
from datetime import datetime

class OCRInvoice(BaseModel):
    id: Optional[str] = None
    filename: str
    extracted_text: str
    parsed_data: Dict
    confidence_score: Optional[float] = None
    status: str = 'processed'  # processed, failed, manual_review
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    # Parsed fields
    vendor: Optional[str] = None
    invoice_date: Optional[str] = None
    total_amount: Optional[float] = None
    invoice_number: Optional[str] = None
    items: Optional[List[Dict]] = []

class InvoiceUploadResponse(BaseModel):
    success: bool
    message: str
    invoice_id: Optional[str] = None
    parsed_data: Optional[Dict] = None
    error: Optional[str] = None