from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import HTMLResponse
from jose import jwt, JWTError
from bson import ObjectId
from datetime import datetime
import os

from database import db
from models.approval_token import ApprovalToken
from models.approval_log import ApprovalLog

router = APIRouter()

SECRET_KEY = os.getenv("JWT_SECRET", "your-secret-key")  # Should be set in env

token_collection = db.approval_tokens
log_collection = db.approval_logs

def update_request_status(request_type: str, request_id: str, status: str, approver_id: str):
    """Update the status of a request."""
    collection_map = {
        "leave": db.leave_requests,
        "travel": db.travel_requests,
        # Add more as needed
    }

    collection = collection_map.get(request_type)
    if not collection:
        raise HTTPException(status_code=400, detail="Invalid request type")

    status_map = {
        "approve": {"leave": "Approved", "travel": "Confirmed"},
        "reject": {"leave": "Rejected", "travel": "Cancelled"}
    }

    new_status = status_map.get(status, {}).get(request_type)
    if not new_status:
        raise HTTPException(status_code=400, detail="Invalid action")

    update_data = {
        "status": new_status,
        "approvedBy" if request_type == "leave" else "processedBy": approver_id,
        "approvedDate" if request_type == "leave" else "processedDate": datetime.utcnow().isoformat(),
        "lastUpdated": datetime.utcnow().isoformat()
    }

    result = collection.update_one({"_id": ObjectId(request_id)}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Request not found")

@router.get("/approve/{token}", response_class=HTMLResponse)
async def approve_request(token: str, request: Request):
    return await process_approval(token, "approve", request)

@router.get("/reject/{token}", response_class=HTMLResponse)
async def reject_request(token: str, request: Request):
    return await process_approval(token, "reject", request)

async def process_approval(token: str, action: str, request: Request):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        request_type = payload.get("request_type")
        request_id = payload.get("request_id")
        approver_id = payload.get("approver_id")

        if not all([request_type, request_id, approver_id]):
            raise HTTPException(status_code=400, detail="Invalid token payload")

        # Check if token is already used
        token_doc = await token_collection.find_one({"token": token})
        if token_doc and token_doc.get("used"):
            return generate_response("error", "This approval link has already been used.")

        # Update request status
        update_request_status(request_type, request_id, action, approver_id)

        # Log the approval action
        log_entry = ApprovalLog(
            request_type=request_type,
            request_id=request_id,
            action=action,
            approver_id=approver_id,
            ip_address=request.client.host if request.client else None
        )
        await log_collection.insert_one(log_entry.dict(exclude_unset=True))

        # Mark token as used
        if token_doc:
            await token_collection.update_one(
                {"token": token},
                {"$set": {"used": True, "used_at": datetime.utcnow()}}
            )
        else:
            # Create token record if not exists
            token_record = ApprovalToken(token=token, used=True, used_at=datetime.utcnow())
            await token_collection.insert_one(token_record.dict(exclude_unset=True))

        return generate_response("success", f"Request has been {action}d successfully.")

    except JWTError:
        return generate_response("error", "Invalid or expired approval link.")
    except Exception as e:
        return generate_response("error", f"An error occurred: {str(e)}")

def generate_response(status: str, message: str) -> str:
    """Generate HTML response for approval actions."""
    if status == "success":
        color = "#28a745"
        title = "Success"
    else:
        color = "#dc3545"
        title = "Error"

    html = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <title>{title}</title>
        <style>
            body {{ font-family: Arial, sans-serif; text-align: center; padding: 50px; }}
            .container {{ max-width: 600px; margin: 0 auto; }}
            .message {{ font-size: 18px; color: {color}; margin: 20px 0; }}
        </style>
    </head>
    <body>
        <div class="container">
            <h1>{title}</h1>
            <p class="message">{message}</p>
            <p><a href="/">Return to Dashboard</a></p>
        </div>
    </body>
    </html>
    """
    return html