import jwt
import datetime
import requests
import json

# Generate JWT token
secret = '4f8d9e2a7b5c1f3e6d8a4b2c9e7f1a5d3b8e6c2f9a4d7b1e5c8a2f6d9e3b7c1a5f'
payload = {'sub': 'test_user', 'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=1)}
token = jwt.encode(payload, secret, algorithm='HS256')

print('Generated JWT Token:', token)

# Test the chatbot endpoint
url = 'http://localhost:8000/api/chatbot/chat'
headers = {
    'Authorization': f'Bearer {token}',
    'Content-Type': 'application/json'
}
data = {
    'session_id': 'test_session_123',
    'user_message': 'Hello, can you help me with inventory?'
}

try:
    response = requests.post(url, headers=headers, json=data)
    print('Status Code:', response.status_code)
    print('Response:', response.json())
except Exception as e:
    print('Error:', str(e))