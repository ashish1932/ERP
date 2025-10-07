import asyncio
from database import db

async def check_fleet_data():
    print("Checking fleet_maintenance collection:")
    count = 0
    async for item in db.fleet_maintenance.find():
        count += 1
        print(f"Record {count}: {item}")
        if count > 10:  # Limit output
            break
    print(f"Total records in fleet_maintenance: {count}")

    print("\nChecking maintenance_requests collection for house records:")
    count_house = 0
    async for item in db.maintenance_requests.find({"type": "house"}):
        count_house += 1
        print(f"House Record {count_house}: {item}")
        if count_house > 10:  # Limit output
            break
    print(f"Total house records in maintenance_requests: {count_house}")

    print("\nChecking all maintenance_requests collection:")
    count_all = 0
    async for item in db.maintenance_requests.find():
        count_all += 1
        print(f"All Record {count_all}: {item}")
        if count_all > 10:  # Limit output
            break
    print(f"Total records in maintenance_requests: {count_all}")

if __name__ == "__main__":
    asyncio.run(check_fleet_data())