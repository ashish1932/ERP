from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv

load_dotenv()

# Use MongoDB Atlas connection string for development
# Replace with your own MongoDB Atlas connection string
mongo_uri = os.getenv("MONGO_URI", "mongodb+srv://demo:demo123@cluster0.mongodb.net/?retryWrites=true&w=majority")
client = AsyncIOMotorClient(mongo_uri)
db = client.universererp