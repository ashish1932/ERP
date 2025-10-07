from fastapi import APIRouter, HTTPException
from bson import ObjectId
from database import db
from models.leave_request import LeaveRequest
from models.approval_token import ApprovalToken
from services.email_service import send_email
from jose import jwt
from datetime import datetime, timedelta
import os

router = APIRouter()
collection = db.leave_requests
token_collection = db.approval_tokens
employee_collection = db.employees

SECRET_KEY = os.getenv("JWT_SECRET", "your-secret-key")

def generate_approval_token(request_type: str, request_id: str, approver_id: str, action: str) -> str:
    """Generate JWT token for approval."""
    expiration = datetime.utcnow() + timedelta(hours=24)  # Default 24 hours
    payload = {
        "request_type": request_type,
        "request_id": request_id,
        "approver_id": approver_id,
        "action": action,
        "exp": expiration
    }
    token = jwt.encode(payload, SECRET_KEY, algorithm="HS256")
    return token

async def get_approver_email(employee_id: str) -> str:
    """Get the email of the employee's reporting manager."""
    employee = await employee_collection.find_one({"employeeId": employee_id})
    if not employee or not employee.get("reportingManager"):
        return None

    manager = await employee_collection.find_one({"employeeId": employee["reportingManager"]})
    return manager.get("email") if manager else None

def render_leave_approval_email(request: dict, approve_token: str, reject_token: str) -> str:
    """Render HTML email for leave approval."""
    return f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{ font-family: Arial, sans-serif; }}
            .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
            .button {{ display: inline-block; padding: 10px 20px; margin: 10px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px; }}
            .reject {{ background-color: #dc3545; }}
        </style>
    </head>
    <body>
        <div class="container">
            <h2>Leave Request Approval</h2>
            <p><strong>Employee:</strong> {request.get('employee', 'N/A')}</p>
            <p><strong>Type:</strong> {request.get('type', 'N/A')}</p>
            <p><strong>Start Date:</strong> {request.get('startDate', 'N/A')}</p>
            <p><strong>End Date:</strong> {request.get('endDate', 'N/A')}</p>
            <p><strong>Reason:</strong> {request.get('reason', 'N/A')}</p>

            <a href="{os.getenv('BASE_URL', 'http://localhost:5000')}/api/approvals/approve/{approve_token}" class="button">Approve</a>
            <a href="{os.getenv('BASE_URL', 'http://localhost:5000')}/api/approvals/reject/{reject_token}" class="button reject">Reject</a>
        </div>
    </body>
    </html>
    """

@router.get("/")
async def get_leave_requests():
    items = []
    async for item in collection.find():
        item["_id"] = str(item["_id"])
        item["id"] = item["_id"]
        items.append(LeaveRequest(**item))
    return items

@router.post("/")
async def create_leave_request(item: LeaveRequest):
    item_dict = item.dict(exclude_unset=True)
    result = await collection.insert_one(item_dict)
    item.id = str(result.inserted_id)

    # Send approval email if email notifications are enabled
    try:
        approver_email = await get_approver_email(item.employee)
        if approver_email:
            # Get approver ID (assuming employeeId is unique)
            approver = await employee_collection.find_one({"email": approver_email})
            if approver:
                approver_id = approver["employeeId"]
                approve_token = generate_approval_token("leave", item.id, approver_id, "approve")
                reject_token = generate_approval_token("leave", item.id, approver_id, "reject")

                # Store tokens
                for token in [approve_token, reject_token]:
                    token_record = ApprovalToken(token=token)
                    await token_collection.insert_one(token_record.dict(exclude_unset=True))

                html_content = render_leave_approval_email(item_dict, approve_token, reject_token)
                send_email(approver_email, "Leave Request Approval Required", html_content)
    except Exception as e:
        # Log error but don't fail the request creation
        error_msg = str(e).encode('ascii', 'ignore').decode('ascii')
        print(f"Error sending approval email: {error_msg}")

    return item

@router.get("/{item_id}")
async def get_leave_request(item_id: str):
    item = await collection.find_one({"_id": ObjectId(item_id)})
    if not item:
        raise HTTPException(status_code=404, detail="Leave request not found")
    item["_id"] = str(item["_id"])
    item["id"] = item["_id"]
    return LeaveRequest(**item)

@router.put("/{item_id}")
async def update_leave_request(item_id: str, item: LeaveRequest):
    item_dict = item.dict(exclude_unset=True)
    result = await collection.replace_one({"_id": ObjectId(item_id)}, item_dict)
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Leave request not found")
    item.id = item_id
    return item

@router.delete("/{item_id}")
async def delete_leave_request(item_id: str):
    result = await collection.delete_one({"_id": ObjectId(item_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Leave request not found")
    return {"message": "Leave request deleted"}