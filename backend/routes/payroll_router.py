from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import StreamingResponse
from typing import List, Optional
from datetime import datetime
from database import db
import logging
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
import io
import os

logger = logging.getLogger(__name__)

router = APIRouter()

# Collections
payroll_runs_collection = db.payroll_runs
journal_entries_collection = db.journal_entries
account_mappings_collection = db.account_mappings

@router.get("/runs")
async def get_payroll_runs(
    status: Optional[str] = Query(None, description="Filter by status"),
    limit: int = Query(50, description="Limit results")
):
    """Get all payroll runs with optional filtering"""
    try:
        query = {}
        if status:
            query["status"] = status

        runs = await payroll_runs_collection.find(query).sort("createdAt", -1).limit(limit).to_list(length=None)

        # Convert ObjectId to string for JSON serialization
        for run in runs:
            run["_id"] = str(run["_id"])

        return runs
    except Exception as e:
        logger.error(f"Error fetching payroll runs: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch payroll runs")

@router.post("/runs")
async def create_payroll_run(run_data: dict):
    """Create a new payroll run"""
    try:
        # Validate required fields
        required_fields = ["payrollPeriod", "startDate", "endDate"]
        for field in required_fields:
            if field not in run_data:
                raise HTTPException(status_code=400, detail=f"Missing required field: {field}")

        # Add metadata
        run_data["status"] = "Draft"
        run_data["createdAt"] = datetime.utcnow()
        run_data["updatedAt"] = datetime.utcnow()
        run_data["totalGrossSalary"] = 0
        run_data["employeeCount"] = 0

        result = await payroll_runs_collection.insert_one(run_data)
        run_data["_id"] = str(result.inserted_id)

        return run_data
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating payroll run: {e}")
        raise HTTPException(status_code=500, detail="Failed to create payroll run")

@router.put("/runs/{run_id}")
async def update_payroll_run(run_id: str, update_data: dict):
    """Update a payroll run"""
    try:
        update_data["updatedAt"] = datetime.utcnow()

        result = await payroll_runs_collection.update_one(
            {"_id": run_id},
            {"$set": update_data}
        )

        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Payroll run not found")

        return {"message": "Payroll run updated successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating payroll run: {e}")
        raise HTTPException(status_code=500, detail="Failed to update payroll run")

@router.put("/runs/{run_id}/finalize")
async def finalize_payroll_run(run_id: str):
    """Finalize a payroll run"""
    try:
        # Get the payroll run
        run = await payroll_runs_collection.find_one({"_id": run_id})
        if not run:
            raise HTTPException(status_code=404, detail="Payroll run not found")

        if run["status"] != "Draft":
            raise HTTPException(status_code=400, detail="Only draft runs can be finalized")

        # Update status to Finalized
        await payroll_runs_collection.update_one(
            {"_id": run_id},
            {"$set": {"status": "Finalized", "updatedAt": datetime.utcnow()}}
        )

        return {"message": "Payroll run finalized successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error finalizing payroll run: {e}")
        raise HTTPException(status_code=500, detail="Failed to finalize payroll run")

@router.put("/runs/{run_id}/post-journal")
async def post_payroll_journal(run_id: str):
    """Post journal entries for a finalized payroll run"""
    try:
        # Get the payroll run
        run = await payroll_runs_collection.find_one({"_id": run_id})
        if not run:
            raise HTTPException(status_code=404, detail="Payroll run not found")

        if run["status"] != "Finalized":
            raise HTTPException(status_code=400, detail="Only finalized runs can be posted")

        # Create journal entry
        journal_data = {
            "journalNumber": f"PJ-{run_id[:8]}",
            "payrollRunId": run_id,
            "status": "Posted",
            "postingDate": datetime.utcnow(),
            "createdAt": datetime.utcnow(),
            "updatedAt": datetime.utcnow(),
            "totalDebit": run.get("totalGrossSalary", 0),
            "totalCredit": run.get("totalGrossSalary", 0),
            "entries": [
                {
                    "account": "5000",  # Salary Expense
                    "accountName": "Salary Expense",
                    "description": f"Payroll for {run['payrollPeriod']}",
                    "type": "debit",
                    "amount": run.get("totalGrossSalary", 0)
                },
                {
                    "account": "2000",  # Salaries Payable
                    "accountName": "Salaries Payable",
                    "description": f"Payroll liability for {run['payrollPeriod']}",
                    "type": "credit",
                    "amount": run.get("totalGrossSalary", 0)
                }
            ]
        }

        # Insert journal entry
        journal_result = await journal_entries_collection.insert_one(journal_data)

        # Update payroll run status
        await payroll_runs_collection.update_one(
            {"_id": run_id},
            {"$set": {"status": "Posted", "journalId": str(journal_result.inserted_id), "updatedAt": datetime.utcnow()}}
        )

        journal_data["_id"] = str(journal_result.inserted_id)
        return journal_data
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error posting payroll journal: {e}")
        raise HTTPException(status_code=500, detail="Failed to post payroll journal")

@router.get("/journal-history")
async def get_journal_history(limit: int = Query(50, description="Limit results")):
    """Get journal entry history"""
    try:
        journals = await journal_entries_collection.find().sort("postingDate", -1).limit(limit).to_list(length=None)

        # Convert ObjectId to string
        for journal in journals:
            journal["_id"] = str(journal["_id"])

        return {"journals": journals}
    except Exception as e:
        logger.error(f"Error fetching journal history: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch journal history")

@router.put("/journals/{journal_id}/reverse")
async def reverse_journal_entry(journal_id: str, reason: str = Query(..., description="Reason for reversal")):
    """Reverse a posted journal entry"""
    try:
        # Get the journal entry
        journal = await journal_entries_collection.find_one({"_id": journal_id})
        if not journal:
            raise HTTPException(status_code=404, detail="Journal entry not found")

        if journal["status"] != "Posted":
            raise HTTPException(status_code=400, detail="Only posted entries can be reversed")

        # Create reversal journal entry
        reversal_data = {
            "journalNumber": f"REV-{journal['journalNumber']}",
            "originalJournalId": journal_id,
            "status": "Posted",
            "postingDate": datetime.utcnow(),
            "createdAt": datetime.utcnow(),
            "updatedAt": datetime.utcnow(),
            "totalDebit": journal["totalCredit"],
            "totalCredit": journal["totalDebit"],
            "reversalReason": reason,
            "entries": []
        }

        # Reverse each entry
        for entry in journal["entries"]:
            reversal_entry = {
                "account": entry["account"],
                "accountName": entry["accountName"],
                "description": f"Reversal: {entry['description']}",
                "type": "credit" if entry["type"] == "debit" else "debit",
                "amount": entry["amount"]
            }
            reversal_data["entries"].append(reversal_entry)

        # Insert reversal journal
        reversal_result = await journal_entries_collection.insert_one(reversal_data)

        # Update original journal status
        await journal_entries_collection.update_one(
            {"_id": journal_id},
            {"$set": {"status": "Reversed", "reversalId": str(reversal_result.inserted_id), "updatedAt": datetime.utcnow()}}
        )

        # Update payroll run status if applicable
        if "payrollRunId" in journal:
            await payroll_runs_collection.update_one(
                {"_id": journal["payrollRunId"]},
                {"$set": {"status": "Reversed", "updatedAt": datetime.utcnow()}}
            )

        reversal_data["_id"] = str(reversal_result.inserted_id)
        return reversal_data
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error reversing journal entry: {e}")
        raise HTTPException(status_code=500, detail="Failed to reverse journal entry")

@router.post("/journals")
async def create_manual_journal(journal_data: dict):
    """Create a manual journal entry"""
    try:
        # Validate required fields
        required_fields = ["description", "entries"]
        for field in required_fields:
            if field not in journal_data:
                raise HTTPException(status_code=400, detail=f"Missing required field: {field}")

        # Validate entries
        if not journal_data["entries"] or len(journal_data["entries"]) == 0:
            raise HTTPException(status_code=400, detail="At least one journal entry is required")

        # Calculate totals
        total_debit = 0
        total_credit = 0
        for entry in journal_data["entries"]:
            if "type" not in entry or "amount" not in entry:
                raise HTTPException(status_code=400, detail="Each entry must have type and amount")
            if entry["type"] == "debit":
                total_debit += entry["amount"]
            elif entry["type"] == "credit":
                total_credit += entry["amount"]
            else:
                raise HTTPException(status_code=400, detail="Entry type must be 'debit' or 'credit'")

        if total_debit != total_credit:
            raise HTTPException(status_code=400, detail="Total debits must equal total credits")

        # Generate journal number
        last_journal = await journal_entries_collection.find_one(sort=[("createdAt", -1)])
        if last_journal and "journalNumber" in last_journal:
            try:
                last_num = int(last_journal["journalNumber"].replace("MJ-", ""))
                journal_number = f"MJ-{last_num + 1:04d}"
            except:
                journal_number = f"MJ-{datetime.utcnow().strftime('%Y%m%d%H%M%S')}"
        else:
            journal_number = f"MJ-{datetime.utcnow().strftime('%Y%m%d%H%M%S')}"

        # Add metadata
        journal_data["journalNumber"] = journal_number
        journal_data["status"] = "Draft"
        journal_data["postingDate"] = journal_data.get("postingDate", datetime.utcnow().isoformat())
        journal_data["totalDebit"] = total_debit
        journal_data["totalCredit"] = total_credit
        journal_data["createdAt"] = datetime.utcnow()
        journal_data["updatedAt"] = datetime.utcnow()
        journal_data["isManual"] = True

        result = await journal_entries_collection.insert_one(journal_data)
        journal_data["_id"] = str(result.inserted_id)

        return journal_data
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating manual journal: {e}")
        raise HTTPException(status_code=500, detail="Failed to create manual journal")

@router.put("/journals/{journal_id}")
async def update_journal(journal_id: str, update_data: dict):
    """Update a journal entry"""
    try:
        # Get existing journal
        journal = await journal_entries_collection.find_one({"_id": journal_id})
        if not journal:
            raise HTTPException(status_code=404, detail="Journal entry not found")

        if journal["status"] != "Draft":
            raise HTTPException(status_code=400, detail="Only draft journals can be updated")

        # If updating entries, recalculate totals
        if "entries" in update_data:
            total_debit = 0
            total_credit = 0
            for entry in update_data["entries"]:
                if entry["type"] == "debit":
                    total_debit += entry["amount"]
                elif entry["type"] == "credit":
                    total_credit += entry["amount"]

            if total_debit != total_credit:
                raise HTTPException(status_code=400, detail="Total debits must equal total credits")

            update_data["totalDebit"] = total_debit
            update_data["totalCredit"] = total_credit

        update_data["updatedAt"] = datetime.utcnow()

        result = await journal_entries_collection.update_one(
            {"_id": journal_id},
            {"$set": update_data}
        )

        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Journal entry not found")

        return {"message": "Journal entry updated successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating journal: {e}")
        raise HTTPException(status_code=500, detail="Failed to update journal entry")

@router.put("/journals/{journal_id}/post")
async def post_manual_journal(journal_id: str):
    """Post a manual journal entry"""
    try:
        # Get the journal entry
        journal = await journal_entries_collection.find_one({"_id": journal_id})
        if not journal:
            raise HTTPException(status_code=404, detail="Journal entry not found")

        if journal["status"] != "Draft":
            raise HTTPException(status_code=400, detail="Only draft journals can be posted")

        # Update status to Posted
        await journal_entries_collection.update_one(
            {"_id": journal_id},
            {"$set": {"status": "Posted", "postingDate": datetime.utcnow(), "updatedAt": datetime.utcnow()}}
        )

        return {"message": "Journal entry posted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error posting manual journal: {e}")
        raise HTTPException(status_code=500, detail="Failed to post manual journal")

@router.delete("/journals/{journal_id}")
async def delete_journal(journal_id: str):
    """Delete a journal entry"""
    try:
        # Get existing journal
        journal = await journal_entries_collection.find_one({"_id": journal_id})
        if not journal:
            raise HTTPException(status_code=404, detail="Journal entry not found")

        if journal["status"] != "Draft":
            raise HTTPException(status_code=400, detail="Only draft journals can be deleted")

        result = await journal_entries_collection.delete_one({"_id": journal_id})

        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Journal entry not found")

        return {"message": "Journal entry deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting journal: {e}")
        raise HTTPException(status_code=500, detail="Failed to delete journal entry")

@router.get("/journals/{journal_id}")
async def get_journal(journal_id: str):
    """Get a specific journal entry"""
    try:
        journal = await journal_entries_collection.find_one({"_id": journal_id})
        if not journal:
            raise HTTPException(status_code=404, detail="Journal entry not found")

        journal["_id"] = str(journal["_id"])
        return journal
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching journal: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch journal entry")

@router.get("/journal-statistics")
async def get_journal_statistics():
    """Get journal statistics"""
    try:
        # Get journal counts
        total_journals = await journal_entries_collection.count_documents({})
        posted_journals = await journal_entries_collection.count_documents({"status": "Posted"})
        draft_journals = await journal_entries_collection.count_documents({"status": "Draft"})
        reversed_journals = await journal_entries_collection.count_documents({"status": "Reversed"})
        manual_journals = await journal_entries_collection.count_documents({"isManual": True})

        # Get financial summaries
        posted_journals_docs = await journal_entries_collection.find({"status": "Posted"}).to_list(length=None)
        total_debits = sum(j.get("totalDebit", 0) for j in posted_journals_docs)
        total_credits = sum(j.get("totalCredit", 0) for j in posted_journals_docs)

        # Calculate success rate (posted / total)
        success_rate = (posted_journals / total_journals * 100) if total_journals > 0 else 0

        # Get average processing time (simplified - time between creation and posting)
        processing_times = []
        for journal in posted_journals_docs:
            if "createdAt" in journal and "postingDate" in journal:
                try:
                    created = journal["createdAt"]
                    posted = journal["postingDate"]
                    if isinstance(posted, str):
                        posted = datetime.fromisoformat(posted.replace('Z', '+00:00'))
                    if isinstance(created, str):
                        created = datetime.fromisoformat(created.replace('Z', '+00:00'))
                    processing_time = (posted - created).total_seconds() / 3600  # hours
                    processing_times.append(processing_time)
                except:
                    pass

        avg_processing_time = sum(processing_times) / len(processing_times) if processing_times else 0

        # Get recent journals
        recent_journals = await journal_entries_collection.find().sort("createdAt", -1).limit(10).to_list(length=None)
        for journal in recent_journals:
            journal["_id"] = str(journal["_id"])

        return {
            "counts": {
                "total": total_journals,
                "posted": posted_journals,
                "draft": draft_journals,
                "reversed": reversed_journals,
                "manual": manual_journals
            },
            "financial_summary": {
                "total_debits": total_debits,
                "total_credits": total_credits,
                "net_balance": total_debits - total_credits
            },
            "performance": {
                "success_rate": round(success_rate, 2),
                "average_processing_time_hours": round(avg_processing_time, 2)
            },
            "recent_journals": recent_journals
        }
    except Exception as e:
        logger.error(f"Error fetching journal statistics: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch journal statistics")

@router.get("/account-mappings")
async def get_account_mappings():
    """Get all account mappings"""
    try:
        mappings = await account_mappings_collection.find().sort("componentName", 1).to_list(length=None)

        # Convert ObjectId to string
        for mapping in mappings:
            mapping["_id"] = str(mapping["_id"])

        return mappings
    except Exception as e:
        logger.error(f"Error fetching account mappings: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch account mappings")

@router.post("/account-mappings")
async def create_account_mapping(mapping_data: dict):
    """Create a new account mapping"""
    try:
        # Validate required fields
        required_fields = ["componentName", "accountCode", "accountName", "entryType"]
        for field in required_fields:
            if field not in mapping_data:
                raise HTTPException(status_code=400, detail=f"Missing required field: {field}")

        # Add metadata
        mapping_data["isActive"] = mapping_data.get("isActive", True)
        mapping_data["createdAt"] = datetime.utcnow()
        mapping_data["updatedAt"] = datetime.utcnow()

        result = await account_mappings_collection.insert_one(mapping_data)
        mapping_data["_id"] = str(result.inserted_id)

        return mapping_data
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating account mapping: {e}")
        raise HTTPException(status_code=500, detail="Failed to create account mapping")

@router.put("/account-mappings/{mapping_id}")
async def update_account_mapping(mapping_id: str, update_data: dict):
    """Update an account mapping"""
    try:
        update_data["updatedAt"] = datetime.utcnow()

        result = await account_mappings_collection.update_one(
            {"_id": mapping_id},
            {"$set": update_data}
        )

        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Account mapping not found")

        return {"message": "Account mapping updated successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating account mapping: {e}")
        raise HTTPException(status_code=500, detail="Failed to update account mapping")

@router.delete("/account-mappings/{mapping_id}")
async def delete_account_mapping(mapping_id: str):
    """Delete an account mapping"""
    try:
        result = await account_mappings_collection.delete_one({"_id": mapping_id})

        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Account mapping not found")

        return {"message": "Account mapping deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting account mapping: {e}")
        raise HTTPException(status_code=500, detail="Failed to delete account mapping")

@router.get("/dashboard-summary")
async def get_dashboard_summary():
    """Get dashboard summary statistics"""
    try:
        # Get payroll runs stats
        total_runs = await payroll_runs_collection.count_documents({})
        posted_runs = await payroll_runs_collection.count_documents({"status": "Posted"})
        finalized_runs = await payroll_runs_collection.count_documents({"status": "Finalized"})

        # Get journal entries stats
        total_journals = await journal_entries_collection.count_documents({})
        posted_journals = await journal_entries_collection.count_documents({"status": "Posted"})
        reversed_journals = await journal_entries_collection.count_documents({"status": "Reversed"})

        # Get recent activity
        recent_runs = await payroll_runs_collection.find().sort("createdAt", -1).limit(5).to_list(length=None)
        for run in recent_runs:
            run["_id"] = str(run["_id"])

        return {
            "payroll_runs": {
                "total": total_runs,
                "posted": posted_runs,
                "finalized": finalized_runs
            },
            "journal_entries": {
                "total": total_journals,
                "posted": posted_journals,
                "reversed": reversed_journals
            },
            "recent_activity": recent_runs
        }
    except Exception as e:
        logger.error(f"Error fetching dashboard summary: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch dashboard summary")

@router.get("/generate-report")
async def generate_payroll_report():
    """Generate a PDF payroll report"""
    try:
        # Get employees collection
        employees_collection = db.employees

        # Fetch sample employees (in real implementation, filter by payroll period)
        employees = await employees_collection.find({"payrollStatus": "Active"}).limit(10).to_list(length=None)

        # Create PDF buffer
        buffer = io.BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=letter)
        styles = getSampleStyleSheet()

        # Custom styles
        title_style = ParagraphStyle(
            'CustomTitle',
            parent=styles['Heading1'],
            fontSize=18,
            spaceAfter=30,
            alignment=1  # Center
        )

        header_style = ParagraphStyle(
            'Header',
            parent=styles['Normal'],
            fontSize=12,
            alignment=1
        )

        footer_style = ParagraphStyle(
            'Footer',
            parent=styles['Normal'],
            fontSize=8,
            alignment=1
        )

        # Build PDF content
        content = []

        # Company Header
        content.append(Paragraph("UniverserERP", title_style))
        content.append(Paragraph("Payroll Report", title_style))
        content.append(Spacer(1, 12))

        # Report Info
        pay_period = "October 2024"  # In real implementation, get from query params
        content.append(Paragraph(f"Pay Period: {pay_period}", header_style))
        content.append(Paragraph(f"Generated on: {datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S')}", header_style))
        content.append(Spacer(1, 20))

        # Employee Data Table
        table_data = [
            ['Employee ID', 'Name', 'Department', 'Gross Pay', 'Deductions', 'Net Pay']
        ]

        total_gross = 0
        total_deductions = 0
        total_net = 0

        for emp in employees:
            emp_id = emp.get('employeeId', 'N/A')
            name = emp.get('name', 'N/A')
            department = emp.get('department', 'N/A')

            # Calculate payroll (simplified)
            payroll_components = emp.get('payrollComponents', {})
            gross_pay = sum(payroll_components.values()) if payroll_components else 5000
            deductions = gross_pay * 0.1  # 10% deductions
            net_pay = gross_pay - deductions

            total_gross += gross_pay
            total_deductions += deductions
            total_net += net_pay

            table_data.append([
                emp_id,
                name,
                department,
                f"${gross_pay:,.2f}",
                f"${deductions:,.2f}",
                f"${net_pay:,.2f}"
            ])

        # Add totals row
        table_data.append([
            'TOTAL', '', '',
            f"${total_gross:,.2f}",
            f"${total_deductions:,.2f}",
            f"${total_net:,.2f}"
        ])

        # Create table
        table = Table(table_data, colWidths=[1*inch, 2*inch, 1.5*inch, 1*inch, 1*inch, 1*inch])
        table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 10),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('BACKGROUND', (0, -1), (-1, -1), colors.lightgrey),
            ('FONTNAME', (0, -1), (-1, -1), 'Helvetica-Bold'),
            ('GRID', (0, 0), (-1, -1), 1, colors.black)
        ]))

        content.append(table)
        content.append(Spacer(1, 20))

        # Footer
        content.append(Paragraph("Generated by UniverserERP System", footer_style))
        content.append(Paragraph(f"Report Date: {datetime.utcnow().strftime('%B %d, %Y')}", footer_style))

        # Build PDF
        doc.build(content)

        # Return PDF file
        buffer.seek(0)
        pdf_content = buffer.getvalue()

        # Simple response without middleware issues
        from fastapi.responses import Response
        return Response(
            content=pdf_content,
            media_type='application/pdf',
            headers={
                'Content-Disposition': f'attachment; filename=payroll_report_{datetime.utcnow().strftime("%Y%m%d_%H%M%S")}.pdf'
            }
        )

    except Exception as e:
        logger.error(f"Error generating payroll report: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to generate payroll report: {str(e)}")