import jwt
import datetime

secret = '4f8d9e2a7b5c1f3e6d8a4b2c9e7f1a5d3b8e6c2f9a4d7b1e5c8a2f6d9e3b7c1a5f'
payload = {'sub': 'test_user', 'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=1)}
token = jwt.encode(payload, secret, algorithm='HS256')
print('Token:', token)