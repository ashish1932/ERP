import asyncio
from database import db

async def migrate_fleet_maintenance():
    """Migrate existing fleet maintenance records from maintenance_requests to fleet_maintenance collection"""

    # Get all fleet maintenance records
    fleet_records = []
    async for record in db.maintenance_requests.find({"type": "fleet"}):
        # Transform the record to match the new FleetMaintenance model
        fleet_record = {
            "vehicle": record.get("property", ""),
            "location": record.get("location", "Fleet Workshop"),
            "title": record.get("title", ""),
            "description": record.get("description", ""),
            "priority": record.get("priority", "Medium"),
            "status": record.get("status", "Pending Approval"),
            "assignedTo": record.get("assignedTo", "Pending Assignment"),
            "estimatedCost": record.get("estimatedCost", "TBD"),
            "requestedDate": record.get("requestedDate", ""),
            "dueDate": record.get("dueDate", ""),
            "category": record.get("category", ""),
            "urgency": record.get("urgency", "Normal"),
            "createdBy": record.get("createdBy"),
            "createdDate": record.get("createdDate"),
            "lastUpdated": record.get("lastUpdated"),
            "createdAt": record.get("createdAt"),
            "updatedAt": record.get("updatedAt")
        }
        fleet_records.append(fleet_record)

    if fleet_records:
        # Insert into new collection
        result = await db.fleet_maintenance.insert_many(fleet_records)
        print(f"Migrated {len(result.inserted_ids)} fleet maintenance records")

        # Remove fleet records from old collection
        delete_result = await db.maintenance_requests.delete_many({"type": "fleet"})
        print(f"Removed {delete_result.deleted_count} fleet records from maintenance_requests")
    else:
        print("No fleet maintenance records found to migrate")

if __name__ == "__main__":
    asyncio.run(migrate_fleet_maintenance())