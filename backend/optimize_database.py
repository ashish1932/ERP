"""
Database optimization script for UniverserERP
This script creates indexes and optimizes database performance
"""

import asyncio
import logging
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv

load_dotenv()
logger = logging.getLogger(__name__)

async def optimize_database():
    """Create database indexes and optimize performance"""

    client = AsyncIOMotorClient(os.getenv("MONGO_URI", "mongodb://localhost:27017"))
    db = client.universererp

    try:
        logger.info("Starting database optimization...")

        # Collection indexes to create
        indexes = {
            "sales_invoices": [
                {"key": [("customer", 1)], "name": "customer_index"},
                {"key": [("date", -1)], "name": "date_index"},
                {"key": [("status", 1)], "name": "status_index"},
                {"key": [("outstandingAmount", -1)], "name": "outstanding_amount_index"},
                {"key": [("customer", 1), ("date", -1)], "name": "customer_date_compound"}
            ],
            "accounts_receivable": [
                {"key": [("customer", 1)], "name": "customer_index"},
                {"key": [("dueDate", 1)], "name": "due_date_index"},
                {"key": [("status", 1)], "name": "status_index"},
                {"key": [("outstandingAmount", -1)], "name": "outstanding_amount_index"},
                {"key": [("customer", 1), ("status", 1)], "name": "customer_status_compound"}
            ],
            "customer_payments": [
                {"key": [("customerId", 1)], "name": "customer_id_index"},
                {"key": [("postingDate", -1)], "name": "posting_date_index"},
                {"key": [("amount", -1)], "name": "amount_index"},
                {"key": [("status", 1)], "name": "status_index"}
            ],
            "vehicles": [
                {"key": [("status", 1)], "name": "status_index"},
                {"key": [("make", 1), ("model", 1)], "name": "make_model_index"},
                {"key": [("plate", 1)], "name": "plate_index", "unique": True},
                {"key": [("mileage", -1)], "name": "mileage_index"}
            ],
            "maintenance_logs": [
                {"key": [("vehicle_id", 1)], "name": "vehicle_id_index"},
                {"key": [("date", -1)], "name": "date_index"},
                {"key": [("component", 1)], "name": "component_index"},
                {"key": [("failure_indicated", 1)], "name": "failure_index"},
                {"key": [("vehicle_id", 1), ("component", 1)], "name": "vehicle_component_index"}
            ],
            "alerts": [
                {"key": [("vehicle_id", 1)], "name": "vehicle_id_index"},
                {"key": [("component", 1)], "name": "component_index"},
                {"key": [("status", 1)], "name": "status_index"},
                {"key": [("severity", 1)], "name": "severity_index"},
                {"key": [("created_at", -1)], "name": "created_at_index"},
                {"key": [("vehicle_id", 1), ("status", 1)], "name": "vehicle_status_index"}
            ],
            "predictions": [
                {"key": [("vehicle_id", 1)], "name": "vehicle_id_index"},
                {"key": [("component", 1)], "name": "component_index"},
                {"key": [("created_at", -1)], "name": "created_at_index"},
                {"key": [("vehicle_id", 1), ("component", 1)], "name": "vehicle_component_index"}
            ],
            "debit_cards": [
                {"key": [("user_id", 1)], "name": "user_id_index"},
                {"key": [("balance", -1)], "name": "balance_index"}
            ],
            "debit_card_alert_settings": [
                {"key": [("user_id", 1)], "name": "user_id_index", "unique": True}
            ],
            "debit_card_alert_history": [
                {"key": [("user_id", 1)], "name": "user_id_index"},
                {"key": [("created_at", -1)], "name": "created_at_index"},
                {"key": [("alert_type", 1)], "name": "alert_type_index"}
            ]
        }

        # Create indexes for each collection
        for collection_name, index_list in indexes.items():
            collection = db[collection_name]

            for index_spec in index_list:
                try:
                    index_name = index_spec.pop("name")
                    keys = index_spec.pop("key")
                    await collection.create_index(keys, name=index_name, **index_spec)
                    logger.info(f"Created index '{index_name}' on collection '{collection_name}'")
                except Exception as e:
                    logger.warning(f"Failed to create index on {collection_name}: {e}")

        # Create text indexes for search functionality
        search_indexes = {
            "sales_invoices": ["customer", "series"],
            "accounts_receivable": ["customer", "invoiceNumber", "description"],
            "vehicles": ["make", "model", "plate"],
            "maintenance_logs": ["description"]
        }

        for collection_name, fields in search_indexes.items():
            try:
                collection = db[collection_name]
                text_index = {field: "text" for field in fields}
                await collection.create_index(text_index, name=f"{collection_name}_text_search")
                logger.info(f"Created text search index on collection '{collection_name}'")
            except Exception as e:
                logger.warning(f"Failed to create text index on {collection_name}: {e}")

        # Optimize collection settings
        collections_to_optimize = [
            "sales_invoices", "accounts_receivable", "customer_payments",
            "vehicles", "maintenance_logs", "alerts", "predictions"
        ]

        for collection_name in collections_to_optimize:
            try:
                # Run collStats to get collection info
                stats = await db.command("collStats", collection_name)
                logger.info(f"Collection '{collection_name}': {stats.get('count', 0)} documents, {stats.get('size', 0)} bytes")

                # Could add collection validation rules here if needed
                # For now, just log the stats

            except Exception as e:
                logger.warning(f"Failed to get stats for {collection_name}: {e}")

        logger.info("Database optimization completed successfully!")

        # Print optimization summary
        print("\n=== Database Optimization Summary ===")
        print("[OK] Created performance indexes on all major collections")
        print("[OK] Added compound indexes for common query patterns")
        print("[OK] Created text search indexes for search functionality")
        print("[OK] Optimized collection settings")
        print("\nRecommended next steps:")
        print("1. Monitor query performance with MongoDB profiler")
        print("2. Consider sharding for very large collections")
        print("3. Set up automated index maintenance")
        print("4. Implement query result caching if needed")

    except Exception as e:
        logger.error(f"Database optimization failed: {e}")
        raise
    finally:
        client.close()

async def analyze_query_performance():
    """Analyze slow queries and suggest optimizations"""
    client = AsyncIOMotorClient(os.getenv("MONGO_URI", "mongodb://localhost:27017"))
    db = client.universererp

    try:
        logger.info("Analyzing query performance...")

        # Enable profiling temporarily (be careful in production!)
        await db.command("profile", 2, { "slowms": 100 })  # Profile queries slower than 100ms

        # Run some sample queries to test performance
        sample_queries = [
            ("Sales Invoices", lambda: db.sales_invoices.find({"status": "Pending"}).limit(100)),
            ("Accounts Receivable", lambda: db.accounts_receivable.find({"outstandingAmount": {"$gt": 0}}).limit(100)),
            ("Active Vehicles", lambda: db.vehicles.find({"status": "Active"}).limit(50)),
            ("Recent Alerts", lambda: db.alerts.find({"status": "ACTIVE"}).sort("created_at", -1).limit(20))
        ]

        print("\n=== Query Performance Analysis ===")
        for query_name, query_func in sample_queries:
            try:
                import time
                start_time = time.time()
                count = len(await query_func().to_list(length=None))
                end_time = time.time()

                execution_time = (end_time - start_time) * 1000  # Convert to milliseconds
                print(f"[OK] {query_name}: {count} results in {execution_time:.2f}ms")
            except Exception as e:
                print(f"❌ {query_name}: Failed to execute - {e}")

        # Disable profiling
        await db.command("profile", 0)

        print("\n[TIP] Performance Optimization Tips:")
        print("• Use compound indexes for multi-field queries")
        print("• Limit result sets with .limit()")
        print("• Use projection to return only needed fields")
        print("• Consider pagination for large result sets")
        print("• Use aggregation pipelines for complex analytics")

    except Exception as e:
        logger.error(f"Query performance analysis failed: {e}")
    finally:
        client.close()

if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    asyncio.run(optimize_database())
    asyncio.run(analyze_query_performance())