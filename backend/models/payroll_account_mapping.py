from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class PayrollAccountMapping(BaseModel):
    id: Optional[str] = None
    componentType: str  # "salary", "tax", "deduction", "benefit", "withholding"
    componentName: str  # e.g., "Basic Salary", "Income Tax", "Health Insurance"
    accountCode: str  # Reference to ChartOfAccount.accountCode
    accountName: str  # Reference to ChartOfAccount.accountName
    entryType: str  # "debit" or "credit"
    department: Optional[str] = None  # Optional department-specific mapping
    location: Optional[str] = None  # Optional location-specific mapping
    isActive: bool = True
    priority: int = 1  # For ordering journal entries
    description: Optional[str] = None
    taxCategory: Optional[str] = None  # For tax-related components
    createdBy: Optional[str] = None
    createdAt: datetime = datetime.now()
    updatedAt: datetime = datetime.now()

    # Predefined mappings for common payroll components
    @classmethod
    def get_default_mappings(cls):
        return [
            cls(
                componentType="salary",
                componentName="Basic Salary",
                accountCode="5001",
                accountName="Salaries Expense",
                entryType="debit",
                description="Basic salary expense account"
            ),
            cls(
                componentType="salary",
                componentName="HRA",
                accountCode="5002",
                accountName="House Rent Allowance Expense",
                entryType="debit",
                description="House rent allowance expense"
            ),
            cls(
                componentType="salary",
                componentName="Conveyance",
                accountCode="5003",
                accountName="Conveyance Allowance Expense",
                entryType="debit",
                description="Conveyance allowance expense"
            ),
            cls(
                componentType="tax",
                componentName="Income Tax",
                accountCode="2001",
                accountName="Income Tax Payable",
                entryType="credit",
                taxCategory="income_tax",
                description="Income tax withholding liability"
            ),
            cls(
                componentType="tax",
                componentName="Social Security",
                accountCode="2002",
                accountName="Social Security Tax Payable",
                entryType="credit",
                taxCategory="social_security",
                description="Social security tax liability"
            ),
            cls(
                componentType="deduction",
                componentName="Health Insurance",
                accountCode="5004",
                accountName="Employee Benefits Expense",
                entryType="debit",
                description="Employee health insurance expense"
            ),
            cls(
                componentType="withholding",
                componentName="Salary Payment",
                accountCode="1001",
                accountName="Cash/Bank",
                entryType="credit",
                description="Cash/bank account for salary payments"
            )
        ]