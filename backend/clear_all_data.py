import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv

load_dotenv()

client = AsyncIOMotorClient(os.getenv("MONGO_URI", "mongodb://localhost:27017"))
db = client.universererp

async def clear_all_data():
    """Clear all data from all collections in the database"""

    # List of all collections to clear
    collections = [
        'abroad_staff',
        'accounts_payable',
        'accounts_receivable',
        'chart_of_accounts',
        'customer_payments',
        'daily_tasks',
        'debit_cards',
        'debit_card_alert_settings',
        'debit_card_alert_history',
        'drivers',
        'employees',
        'fleet_maintenance',
        'house_purchases',
        'inventory',
        'leave_requests',
        'maintenance_requests',
        'maintenance_schedules',
        'maintenance_scheduling',
        'payment_history',
        'properties',
        'purchase_invoices',
        'racing_payments',
        'sales_invoices',
        'shipments',
        'spv_companies',
        'spv_expenditures',
        'team_members',
        'travel_requests',
        'travel_trips',
        'vehicles'
    ]

    print("Clearing all data from database...")

    for collection_name in collections:
        try:
            collection = db[collection_name]
            result = await collection.delete_many({})
            print(f"Cleared {result.deleted_count} documents from {collection_name}")
        except Exception as e:
            print(f"Error clearing {collection_name}: {e}")

    print("All data cleared successfully!")

if __name__ == "__main__":
    asyncio.run(clear_all_data())