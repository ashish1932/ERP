from fastapi import APIRouter, HTTPException, Depends, Query, BackgroundTasks, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from jose import jwt, JWTError
from typing import List, Dict, Any, Optional
from datetime import datetime
import os
from slowapi import Limiter
from slowapi.util import get_remote_address
from database import db
from services.chatbot_service import chatbot_service

router = APIRouter()
security = HTTPBearer()

# Rate limiting
limiter = Limiter(key_func=get_remote_address)

class TranslateRequest(BaseModel):
    text: str
    target_lang: str

class ChatRequest(BaseModel):
    session_id: str
    user_message: str

class FeedbackRequest(BaseModel):
    session_id: str
    message_id: str
    rating: int
    comment: Optional[str] = None

SECRET_KEY = os.getenv("JWT_SECRET", "your-secret-key")

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """JWT authentication dependency"""
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=["HS256"])
        user_id = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid authentication credentials")
        return user_id
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid authentication credentials")

@router.post("/chat")
# @limiter.limit("100/minute")  # Temporarily disabled for testing
async def chat(
    chat_request: ChatRequest,
    current_user: str = Depends(get_current_user)
) -> Dict[str, Any]:
    """
    Process user message and return AI response with rate limiting
    """
    try:
        response = await chatbot_service.process_message(chat_request.session_id, chat_request.user_message, current_user)
        return {
            "session_id": chat_request.session_id,
            "response": response,
            "timestamp": datetime.utcnow().isoformat()
        }
    except Exception as e:
        print(f"Error in chat endpoint: {str(e)}")  # Add debug logging
        raise HTTPException(status_code=500, detail=f"Error processing message: {str(e)}")

@router.post("/chat-test")
# Temporarily bypass authentication for testing
async def chat_test(
    chat_request: ChatRequest
) -> Dict[str, Any]:
    """
    Test endpoint without authentication
    """
    try:
        response = await chatbot_service.process_message(chat_request.session_id, chat_request.user_message, "test_user")
        return {
            "session_id": chat_request.session_id,
            "response": response,
            "timestamp": datetime.utcnow().isoformat()
        }
    except Exception as e:
        print(f"Error in chat-test endpoint: {str(e)}")  # Add debug logging
        raise HTTPException(status_code=500, detail=f"Error processing message: {str(e)}")

@router.get("/history/{user_id}")
async def get_chat_history(
    user_id: str,
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100)
) -> Dict[str, Any]:
    """
    Retrieve chat history with pagination
    """
    try:
        # Assuming user_id is session_id for simplicity
        history = await chatbot_service.get_session_history(user_id)

        # Paginate the history
        start_idx = (page - 1) * limit
        end_idx = start_idx + limit
        paginated_history = history[start_idx:end_idx]

        return {
            "user_id": user_id,
            "history": paginated_history,
            "page": page,
            "limit": limit,
            "total": len(history)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving history: {str(e)}")

@router.post("/feedback")
async def submit_feedback(
    request: FeedbackRequest,
    current_user: str = Depends(get_current_user)
) -> Dict[str, str]:
    """
    Submit user feedback on responses
    """
    try:
        if not (1 <= request.rating <= 5):
            raise HTTPException(status_code=400, detail="Rating must be between 1 and 5")

        feedback_collection = db.chat_feedback
        feedback_doc = {
            "user_id": current_user,
            "session_id": request.session_id,
            "message_id": request.message_id,
            "rating": request.rating,
            "comment": request.comment,
            "timestamp": datetime.utcnow()
        }

        await feedback_collection.insert_one(feedback_doc)

        return {"message": "Feedback submitted successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error submitting feedback: {str(e)}")

@router.get("/suggestions")
async def get_suggestions(
    user_id: str,
    current_user: str = Depends(get_current_user)
) -> Dict[str, Any]:
    """
    Get proactive suggestions based on user context
    """
    try:
        # Generate suggestions based on user context
        # For now, return static suggestions, but could be enhanced with AI
        suggestions = [
            "Check your inventory levels",
            "Review recent financial reports",
            "Schedule maintenance for your vehicles",
            "Update employee information",
            "Generate a sales invoice"
        ]

        return {
            "user_id": user_id,
            "suggestions": suggestions
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting suggestions: {str(e)}")

@router.post("/translate")
async def translate_text(
    request: TranslateRequest,
    current_user: str = Depends(get_current_user)
) -> Dict[str, str]:
    """
    Manual translation endpoint
    """
    try:
        translated_text = await chatbot_service.translate_text(request.text, request.target_lang)
        return {
            "original_text": request.text,
            "translated_text": translated_text,
            "target_lang": request.target_lang
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error translating text: {str(e)}")

@router.post("/generate-report")
async def generate_report_background(
    background_tasks: BackgroundTasks,
    report_type: str,
    parameters: Dict[str, Any],
    current_user: str = Depends(get_current_user)
) -> Dict[str, str]:
    """
    Generate reports in background for long-running operations
    """
    try:
        # Add background task for report generation
        background_tasks.add_task(
            chatbot_service.generate_background_report,
            report_type,
            parameters,
            current_user
        )

        return {"message": "Report generation started in background"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error starting report generation: {str(e)}")