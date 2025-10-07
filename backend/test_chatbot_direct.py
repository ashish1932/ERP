import asyncio
from services.chatbot_service import chatbot_service

async def test_chatbot():
    try:
        # Test simple conversational message
        response = await chatbot_service.process_message(
            session_id="test_session_123",
            user_message="Hello, how are you today?",
            user_id="test_user"
        )
        print("Response:", response)
    except Exception as e:
        print("Error:", str(e))

if __name__ == "__main__":
    asyncio.run(test_chatbot())