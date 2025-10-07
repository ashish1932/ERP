from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class PaymentReference(BaseModel):
    reference_type: str  # "sales_invoice", "purchase_invoice", "debit_card_topup"
    reference_id: str
    amount: float
    description: Optional[str] = None

class PaymentHistory(BaseModel):
    id: Optional[str] = None
    user_id: str
    customer_id: Optional[str] = None
    supplier_id: Optional[str] = None
    amount: float
    currency: str = "USD"
    status: str = "pending"  # pending, processing, succeeded, failed, cancelled, refunded
    gateway: str = "stripe"  # stripe, paypal, razorpay
    gateway_transaction_id: Optional[str] = None
    gateway_payment_id: Optional[str] = None
    payment_method: str = "card"
    payment_type: str = "payment"  # payment, refund, chargeback
    references: List[PaymentReference] = []
    metadata: dict = {}
    exchange_rate: float = 1.0
    base_amount: Optional[float] = None  # Amount in base currency
    tax_amount: float = 0.0
    fee_amount: float = 0.0
    net_amount: Optional[float] = None  # Amount after fees
    description: Optional[str] = None
    notes: Optional[str] = None
    ip_address: Optional[str] = None
    user_agent: Optional[str] = None
    is_international: bool = False
    country_code: Optional[str] = None
    risk_score: Optional[float] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    processed_at: Optional[datetime] = None