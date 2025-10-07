import requests
import json

# Simple test without JWT to check if the endpoint is accessible
url = 'http://localhost:8000/api/test'

try:
    response = requests.get(url)
    print('Backend Status:', response.status_code)
    print('Response:', response.json())
except Exception as e:
    print('Error:', str(e))

# Test health endpoint
url = 'http://localhost:8000/health'

try:
    response = requests.get(url)
    print('Health Status:', response.status_code)
    print('Response:', response.json())
except Exception as e:
    print('Error:', str(e))