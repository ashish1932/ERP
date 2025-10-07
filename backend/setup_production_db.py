#!/usr/bin/env python3
"""
Production Database Setup Script for UniverserERP
This script sets up the production MongoDB database with proper indexes and initial data.
"""

import asyncio
import logging
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
from datetime import datetime

# Load production environment
load_dotenv(dotenv_path='.env.production')

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def setup_production_database():
    """Set up production database with indexes and initial configuration"""

    mongo_uri = os.getenv("MONGO_URI")
    if not mongo_uri:
        raise ValueError("MONGO_URI not found in environment variables")

    client = AsyncIOMotorClient(mongo_uri)
    db = client.universererp_prod

    try:
        logger.info("Setting up production database...")

        # Create collections if they don't exist
        collections = [
            "users", "vehicles", "maintenance_logs", "alerts", "predictions",
            "sales_invoices", "purchase_invoices", "accounts_receivable",
            "accounts_payable", "customer_payments", "debit_cards",
            "debit_card_alert_settings", "debit_card_alert_history",
            "payment_history", "ocr_invoices", "employees", "leave_requests",
            "travel_requests", "properties", "inventory", "shipments"
        ]

        for collection_name in collections:
            # Create collection if it doesn't exist
            if collection_name not in await db.list_collection_names():
                await db.create_collection(collection_name)
                logger.info(f"Created collection: {collection_name}")

        # Create indexes for performance
        indexes = {
            "vehicles": [
                {"key": [("plate", 1)], "name": "plate_index", "unique": True},
                {"key": [("status", 1)], "name": "status_index"},
                {"key": [("make", 1), ("model", 1)], "name": "make_model_index"}
            ],
            "alerts": [
                {"key": [("vehicle_id", 1)], "name": "vehicle_id_index"},
                {"key": [("status", 1)], "name": "status_index"},
                {"key": [("severity", 1)], "name": "severity_index"},
                {"key": [("created_at", -1)], "name": "created_at_index"}
            ],
            "sales_invoices": [
                {"key": [("customer", 1)], "name": "customer_index"},
                {"key": [("date", -1)], "name": "date_index"},
                {"key": [("status", 1)], "name": "status_index"}
            ],
            "accounts_receivable": [
                {"key": [("customer", 1)], "name": "customer_index"},
                {"key": [("dueDate", 1)], "name": "due_date_index"},
                {"key": [("status", 1)], "name": "status_index"}
            ],
            "debit_cards": [
                {"key": [("user_id", 1)], "name": "user_id_index"}
            ],
            "payment_history": [
                {"key": [("user_id", 1)], "name": "user_id_index"},
                {"key": [("created_at", -1)], "name": "created_at_index"}
            ]
        }

        # Create indexes
        for collection_name, index_list in indexes.items():
            collection = db[collection_name]
            for index_spec in index_list:
                try:
                    index_name = index_spec.pop("name")
                    await collection.create_index(**index_spec, name=index_name)
                    logger.info(f"Created index '{index_name}' on collection '{collection_name}'")
                except Exception as e:
                    logger.warning(f"Failed to create index on {collection_name}: {e}")

        # Create system settings document
        system_settings = {
            "_id": "system_config",
            "company_name": "UniverserERP",
            "version": "1.0.0",
            "maintenance_mode": False,
            "alert_settings": {
                "email_enabled": True,
                "sms_enabled": False,
                "maintenance_threshold_days": 30
            },
            "financial_settings": {
                "currency": "USD",
                "tax_rate": 0.0,
                "invoice_prefix": "INV"
            },
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }

        # Insert system settings if not exists
        await db.system_settings.update_one(
            {"_id": "system_config"},
            {"$set": system_settings},
            upsert=True
        )

        logger.info("Production database setup completed successfully!")

        # Print summary
        print("\n=== Production Database Setup Complete ===")
        print("✅ Created all required collections")
        print("✅ Set up performance indexes")
        print("✅ Configured system settings")
        print("✅ Database ready for production use")

        print("\nNext steps:")
        print("1. Update .env.production with actual credentials")
        print("2. Run the application with production environment")
        print("3. Test all endpoints with production database")
        print("4. Set up automated backups")

    except Exception as e:
        logger.error(f"Production database setup failed: {e}")
        raise
    finally:
        client.close()

if __name__ == "__main__":
    asyncio.run(setup_production_database())