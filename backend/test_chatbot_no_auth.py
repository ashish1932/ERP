import requests
import json

# Test the chatbot endpoint without authentication
url = 'http://localhost:8000/api/chatbot/chat-test'
headers = {
    'Content-Type': 'application/json'
}
data = {
    'session_id': 'test_session_123',
    'user_message': 'Hello, how are you today?'
}

try:
    response = requests.post(url, headers=headers, json=data)
    print('Status Code:', response.status_code)
    print('Response:', response.json())
except Exception as e:
    print('Error:', str(e))