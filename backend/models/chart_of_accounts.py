from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class ChartOfAccount(BaseModel):
    id: Optional[str] = None
    accountCode: str
    accountName: str
    accountType: str  # Asset, Liability, Equity, Income, Expense
    parentAccount: Optional[str] = None
    balance: float = 0.0
    description: Optional[str] = None
    isActive: bool = True
    createdAt: datetime = datetime.now()
    updatedAt: datetime = datetime.now()