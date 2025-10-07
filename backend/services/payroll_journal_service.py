import logging
from typing import List, Dict, Optional, Any
from datetime import datetime
from database import db
from models.payroll_run import PayrollRun
from models.payroll_journal_entry import PayrollJournalEntry
from models.payroll_account_mapping import PayrollAccountMapping
from models.employee import Employee
from models.chart_of_accounts import ChartOfAccount
import uuid

logger = logging.getLogger(__name__)

class PayrollJournalService:
    """Service for automated payroll journal posting"""

    def __init__(self):
        self.payroll_runs_collection = db.payroll_runs
        self.payroll_journal_collection = db.payroll_journal_entries
        self.account_mappings_collection = db.payroll_account_mappings
        self.employees_collection = db.employees
        self.chart_of_accounts_collection = db.chart_of_accounts

    async def generate_journal_entries(self, payroll_run_id: str, user_id: str) -> Dict[str, Any]:
        """
        Generate and post journal entries for a payroll run
        """
        try:
            # Fetch payroll run
            payroll_run = await self.payroll_runs_collection.find_one({"_id": payroll_run_id})
            if not payroll_run:
                raise ValueError(f"Payroll run {payroll_run_id} not found")

            if payroll_run.get("status") != "Finalized":
                raise ValueError(f"Payroll run {payroll_run_id} is not finalized")

            # Check if already posted
            existing_journal = await self.payroll_journal_collection.find_one({"payrollRunId": payroll_run_id})
            if existing_journal:
                raise ValueError(f"Journal entries already exist for payroll run {payroll_run_id}")

            # Get employees for this payroll run (assuming all active employees for now)
            employees = []
            async for emp in self.employees_collection.find({
                "status": "Active",
                "payrollStatus": "Active"
            }):
                employees.append(emp)

            if not employees:
                raise ValueError("No active employees found for payroll processing")

            # Generate journal entries
            journal_entries = await self._create_journal_entries(payroll_run, employees, user_id)

            # Validate journal entries balance
            await self._validate_journal_balance(journal_entries)

            # Post to General Ledger
            await self._post_to_general_ledger(journal_entries)

            # Update payroll run status
            await self.payroll_runs_collection.update_one(
                {"_id": payroll_run_id},
                {
                    "$set": {
                        "status": "Posted",
                        "postedAt": datetime.now()
                    }
                }
            )

            # Log compliance event
            await self._log_compliance_event(payroll_run_id, "journal_posted", user_id)

            return {
                "success": True,
                "payroll_run_id": payroll_run_id,
                "journal_entries_count": len(journal_entries),
                "total_debit": sum(je["totalDebit"] for je in journal_entries),
                "total_credit": sum(je["totalCredit"] for je in journal_entries),
                "message": f"Successfully posted {len(journal_entries)} journal entries"
            }

        except Exception as e:
            logger.error(f"Error generating journal entries for payroll {payroll_run_id}: {e}")
            await self._log_compliance_event(payroll_run_id, "journal_error", user_id, str(e))
            raise

    async def reverse_journal_entries(self, journal_entry_id: str, reason: str, user_id: str) -> Dict[str, Any]:
        """
        Reverse journal entries with audit trail
        """
        try:
            # Fetch original journal entry
            original_entry = await self.payroll_journal_collection.find_one({"_id": journal_entry_id})
            if not original_entry:
                raise ValueError(f"Journal entry {journal_entry_id} not found")

            if original_entry.get("status") == "Reversed":
                raise ValueError(f"Journal entry {journal_entry_id} is already reversed")

            # Create reversal entries
            reversal_entries = await self._create_reversal_entries(original_entry, reason, user_id)

            # Post reversal to General Ledger
            await self._post_to_general_ledger(reversal_entries)

            # Update original entry status
            await self.payroll_journal_collection.update_one(
                {"_id": journal_entry_id},
                {
                    "$set": {
                        "status": "Reversed",
                        "reversedAt": datetime.now(),
                        "reversedBy": user_id,
                        "reversalReason": reason
                    }
                }
            )

            # Update payroll run status if all entries are reversed
            payroll_run_id = original_entry["payrollRunId"]
            await self._check_payroll_run_reversal_status(payroll_run_id)

            # Log compliance event
            await self._log_compliance_event(payroll_run_id, "journal_reversed", user_id, reason)

            return {
                "success": True,
                "original_journal_id": journal_entry_id,
                "reversal_entries_count": len(reversal_entries),
                "message": f"Successfully reversed journal entry {journal_entry_id}"
            }

        except Exception as e:
            logger.error(f"Error reversing journal entry {journal_entry_id}: {e}")
            raise

    async def _create_journal_entries(self, payroll_run: Dict, employees: List[Dict], user_id: str) -> List[Dict]:
        """
        Create journal entries for payroll run
        """
        journal_entries = []
        total_debit = 0
        total_credit = 0

        # Get account mappings
        account_mappings = await self._get_account_mappings()

        for employee in employees:
            employee_entries = await self._create_employee_journal_entries(
                employee, payroll_run, account_mappings, user_id
            )
            journal_entries.extend(employee_entries)

        return journal_entries

    async def _create_employee_journal_entries(self, employee: Dict, payroll_run: Dict,
                                             account_mappings: Dict, user_id: str) -> List[Dict]:
        """
        Create journal entries for a single employee
        """
        entries = []
        employee_id = str(employee["_id"])

        # Get payroll components from employee
        payroll_components = employee.get("payrollComponents", {})
        if not payroll_components:
            # Use default salary if no components defined
            salary = float(employee.get("salary", 0))
            payroll_components = {"basic_salary": salary}

        # Generate journal number
        journal_number = f"PJ-{payroll_run['payrollPeriod']}-{employee_id[:8]}"

        journal_entry = PayrollJournalEntry(
            payrollRunId=str(payroll_run["_id"]),
            employeeId=employee_id,
            journalNumber=journal_number,
            postingDate=datetime.now(),
            description=f"Payroll for {employee['name']} - {payroll_run['payrollPeriod']}",
            currency=payroll_run.get("currency", "USD"),
            createdBy=user_id,
            department=employee.get("department"),
            entries=[]
        )

        total_debit = 0
        total_credit = 0

        # Process each payroll component
        for component_name, amount in payroll_components.items():
            if amount <= 0:
                continue

            # Find account mapping for this component
            mapping = self._find_account_mapping(component_name, account_mappings, employee)
            if not mapping:
                logger.warning(f"No account mapping found for component {component_name}, employee {employee['name']}")
                continue

            # Create journal entry line
            entry_line = {
                "account": mapping["accountCode"],
                "accountName": mapping["accountName"],
                "amount": amount,
                "type": mapping["entryType"],
                "component": component_name,
                "description": f"{component_name} for {employee['name']}"
            }

            journal_entry.entries.append(entry_line)

            if mapping["entryType"] == "debit":
                total_debit += amount
            else:
                total_credit += amount

        # Add salary payment entry (credit to cash/bank)
        payment_mapping = self._find_account_mapping("salary_payment", account_mappings, employee)
        if payment_mapping:
            net_salary = sum(amount for comp, amount in payroll_components.items()
                           if comp not in ["income_tax", "social_security"])  # Simplified net calculation

            payment_entry = {
                "account": payment_mapping["accountCode"],
                "accountName": payment_mapping["accountName"],
                "amount": net_salary,
                "type": "credit",
                "component": "salary_payment",
                "description": f"Salary payment to {employee['name']}"
            }

            journal_entry.entries.append(payment_entry)
            total_credit += net_salary

        # Set totals and balance check
        journal_entry.totalDebit = total_debit
        journal_entry.totalCredit = total_credit
        journal_entry.isBalanced = abs(total_debit - total_credit) < 0.01

        # Convert to dict for storage
        entry_dict = journal_entry.dict(exclude_unset=True)
        entry_dict["_id"] = str(uuid.uuid4())

        return [entry_dict]

    async def _get_account_mappings(self) -> Dict[str, Dict]:
        """Get all active account mappings"""
        mappings = {}
        async for mapping in self.account_mappings_collection.find({"isActive": True}):
            key = f"{mapping['componentType']}_{mapping['componentName']}"
            mappings[key] = mapping
        return mappings

    def _find_account_mapping(self, component_name: str, mappings: Dict, employee: Dict) -> Optional[Dict]:
        """Find appropriate account mapping for a component"""
        # Try specific component first
        key = f"salary_{component_name}"
        if key in mappings:
            return mappings[key]

        # Try general component type
        for mapping_key, mapping in mappings.items():
            if mapping["componentName"].lower().replace(" ", "_") == component_name.lower():
                return mapping

        # Return default salary mapping
        return mappings.get("salary_basic_salary")

    async def _validate_journal_balance(self, journal_entries: List[Dict]):
        """Validate that all journal entries are balanced"""
        for entry in journal_entries:
            if not entry.get("isBalanced", False):
                raise ValueError(f"Journal entry {entry['journalNumber']} is not balanced: "
                               f"Debit={entry['totalDebit']}, Credit={entry['totalCredit']}")

    async def _post_to_general_ledger(self, journal_entries: List[Dict]):
        """Post journal entries to the General Ledger"""
        for entry in journal_entries:
            for line in entry["entries"]:
                account_code = line["account"]
                amount = line["amount"]
                entry_type = line["type"]

                # Update account balance
                balance_change = amount if entry_type == "debit" else -amount

                await self.chart_of_accounts_collection.update_one(
                    {"accountCode": account_code},
                    {"$inc": {"balance": balance_change}}
                )

                # Log the transaction
                await self._log_general_ledger_transaction(entry, line)

    async def _log_general_ledger_transaction(self, journal_entry: Dict, line: Dict):
        """Log transaction in general ledger audit trail"""
        # This would typically go to a separate audit collection
        audit_entry = {
            "journalId": journal_entry["_id"],
            "journalNumber": journal_entry["journalNumber"],
            "accountCode": line["account"],
            "amount": line["amount"],
            "type": line["type"],
            "description": line["description"],
            "postedAt": datetime.now(),
            "postedBy": journal_entry["createdBy"]
        }

        # Insert into audit collection (assuming it exists)
        audit_collection = db.general_ledger_audit
        await audit_collection.insert_one(audit_entry)

    async def _create_reversal_entries(self, original_entry: Dict, reason: str, user_id: str) -> List[Dict]:
        """Create reversal journal entries"""
        reversal_entries = []

        # Create reversal with opposite entries
        reversal = PayrollJournalEntry(
            payrollRunId=original_entry["payrollRunId"],
            employeeId=original_entry.get("employeeId"),
            journalNumber=f"REV-{original_entry['journalNumber']}",
            postingDate=datetime.now(),
            description=f"Reversal: {original_entry['description']} - {reason}",
            currency=original_entry.get("currency", "USD"),
            createdBy=user_id,
            originalEntryId=str(original_entry["_id"]),
            entries=[]
        )

        # Reverse each entry line
        for line in original_entry["entries"]:
            reversal_line = {
                "account": line["account"],
                "accountName": line["accountName"],
                "amount": line["amount"],
                "type": "credit" if line["type"] == "debit" else "debit",
                "component": line["component"],
                "description": f"Reversal: {line['description']}"
            }
            reversal.entries.append(reversal_line)

        # Set totals
        reversal.totalDebit = original_entry["totalCredit"]
        reversal.totalCredit = original_entry["totalDebit"]
        reversal.isBalanced = True

        entry_dict = reversal.dict(exclude_unset=True)
        entry_dict["_id"] = str(uuid.uuid4())

        reversal_entries.append(entry_dict)
        return reversal_entries

    async def _check_payroll_run_reversal_status(self, payroll_run_id: str):
        """Check if payroll run should be marked as reversed"""
        # Check if all journal entries for this run are reversed
        total_entries = await self.payroll_journal_collection.count_documents({"payrollRunId": payroll_run_id})
        reversed_entries = await self.payroll_journal_collection.count_documents({
            "payrollRunId": payroll_run_id,
            "status": "Reversed"
        })

        if total_entries > 0 and total_entries == reversed_entries:
            await self.payroll_runs_collection.update_one(
                {"_id": payroll_run_id},
                {"$set": {"status": "Reversed"}}
            )

    async def _log_compliance_event(self, payroll_run_id: str, event_type: str,
                                  user_id: str, details: str = None):
        """Log compliance and audit events"""
        compliance_entry = {
            "payrollRunId": payroll_run_id,
            "eventType": event_type,
            "userId": user_id,
            "details": details,
            "timestamp": datetime.now(),
            "ipAddress": "system",  # Would be populated from request context
            "userAgent": "PayrollJournalService"
        }

        compliance_collection = db.payroll_compliance_log
        await compliance_collection.insert_one(compliance_entry)