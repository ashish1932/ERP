import asyncio
from database import db

async def clean_misclassified_maintenance():
    print("Checking for misclassified maintenance records...")

    # Check fleet_maintenance collection for any house-related records
    misclassified_records = []
    async for record in db.fleet_maintenance.find():
        # If the record has 'property' field or 'location' that suggests house, it's misclassified
        if 'property' in record or ('location' in record and 'villa' in record['location'].lower()):
            misclassified_records.append(record)
            print(f"Misclassified record found in fleet_maintenance: {record}")

    if misclassified_records:
        print(f"Found {len(misclassified_records)} misclassified records. Moving to house maintenance...")

        for record in misclassified_records:
            # Prepare for house maintenance (add type=house, change property to property if needed)
            house_record = dict(record)
            house_record['type'] = 'house'
            if 'vehicle' in house_record:
                house_record['property'] = house_record.pop('vehicle')

            # Insert into maintenance_requests
            await db.maintenance_requests.insert_one(house_record)

            # Remove from fleet_maintenance
            await db.fleet_maintenance.delete_one({"_id": record["_id"]})

        print(f"Moved {len(misclassified_records)} records to house maintenance.")
    else:
        print("No misclassified records found in fleet_maintenance.")

    # Ensure all maintenance_requests have proper type
    async for record in db.maintenance_requests.find({"type": {"$exists": False}}):
        # If no type, and it looks like house data (has property, not vehicle), set type=house
        if 'property' in record and 'vehicle' not in record:
            await db.maintenance_requests.update_one(
                {"_id": record["_id"]},
                {"$set": {"type": "house"}}
            )
            print(f"Set type=house for record: {record['_id']}")

    # Ensure fleet records in maintenance_requests are properly typed
    async for record in db.maintenance_requests.find({"type": "fleet"}):
        print(f"Fleet record in maintenance_requests: {record}")

    print("Cleanup completed.")

if __name__ == "__main__":
    asyncio.run(clean_misclassified_maintenance())