from fastapi import APIRouter, HTTPException, BackgroundTasks, WebSocket, WebSocketDisconnect
from bson import ObjectId
from database import db
from models.vehicle import Vehicle, TelematicsData, FuelLog, MaintenanceLog
from models.driver import Driver, TripLog, DriverVitals
from datetime import datetime, timedelta
import random
import asyncio
import json

router = APIRouter()
vehicles_collection = db.vehicles
drivers_collection = db.drivers

# Simulate real-time data updates
async def simulate_telematics_data():
    """Background task to simulate real-time telematics data"""
    while True:
        async for vehicle in vehicles_collection.find():
            # Simulate GPS movement
            lat_offset = (random.random() - 0.5) * 0.01
            lon_offset = (random.random() - 0.5) * 0.01

            current_lat = vehicle.get('currentLatitude', 23.5880)  # Default Muscat
            current_lon = vehicle.get('currentLongitude', 58.3829)

            new_lat = max(-90, min(90, current_lat + lat_offset))  # Clamp to valid latitude
            new_lon = max(-180, min(180, current_lon + lon_offset))  # Clamp to valid longitude

            # Simulate other telematics data
            # Racing metrics
            lap_time = random.uniform(60, 120) if random.random() > 0.7 else None  # Simulate lap completion occasionally
            tire_pressures = [random.uniform(30, 45) for _ in range(4)]  # PSI for 4 tires
            g_force = [random.uniform(-2, 2) for _ in range(3)]  # x, y, z acceleration
            brake_temp = [random.uniform(100, 300) for _ in range(4)]  # Celsius for 4 brakes

            telematics = TelematicsData(
                timestamp=datetime.utcnow(),
                latitude=new_lat,
                longitude=new_lon,
                speed=random.uniform(0, 120),
                engineRPM=random.uniform(800, 3000),
                fuelLevel=max(0, vehicle.get('currentFuelLevel', 50) - random.uniform(0, 0.5)),
                batteryVoltage=random.uniform(12.0, 14.5),
                coolantTemp=random.uniform(80, 110),
                odometer=vehicle.get('mileage', 0) + random.uniform(0, 1),
                lapTime=lap_time,
                tirePressures=tire_pressures,
                gForce=g_force,
                brakeTemp=brake_temp
            )

            # Update vehicle with new data
            await vehicles_collection.update_one(
                {"_id": vehicle["_id"]},
                {
                    "$set": {
                        "currentLatitude": new_lat,
                        "currentLongitude": new_lon,
                        "currentSpeed": telematics.speed,
                        "currentFuelLevel": telematics.fuelLevel,
                        "lastTelematicsUpdate": datetime.utcnow(),
                        "mileage": telematics.odometer
                    },
                    "$push": {
                        "telematicsHistory": {
                            "$each": [telematics.dict()],
                            "$slice": -100  # Keep last 100 entries
                        }
                    }
                }
            )

        # Simulate driver vitals for assigned drivers
        async for driver in drivers_collection.find():
            if driver.get("assignedVehicle"):
                vitals = DriverVitals(
                    timestamp=datetime.utcnow(),
                    heartRate=random.randint(60, 120),
                    bloodPressure=f"{random.randint(110, 140)}/{random.randint(70, 90)}",
                    bodyTemp=round(random.uniform(36.5, 37.5), 1),
                    oxygenSaturation=round(random.uniform(95, 100), 1),
                    fatigueLevel=round(random.uniform(0, 1), 2)
                )

                await drivers_collection.update_one(
                    {"_id": driver["_id"]},
                    {
                        "$set": {"currentVitals": vitals.dict()},
                        "$push": {
                            "vitalsHistory": {
                                "$each": [vitals.dict()],
                                "$slice": -100  # Keep last 100 entries
                            }
                        }
                    }
                )

        await asyncio.sleep(30)  # Update every 30 seconds

@router.get("/vehicles/{vehicle_id}/telematics")
async def get_vehicle_telematics(vehicle_id: str):
    """Get current telematics data for a vehicle"""
    vehicle = await vehicles_collection.find_one({"_id": ObjectId(vehicle_id)})
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")

    return {
        "vehicle_id": vehicle_id,
        "currentLocation": {
            "latitude": vehicle.get("currentLatitude"),
            "longitude": vehicle.get("currentLongitude")
        },
        "currentSpeed": vehicle.get("currentSpeed"),
        "fuelLevel": vehicle.get("currentFuelLevel"),
        "lastUpdate": vehicle.get("lastTelematicsUpdate"),
        "engineRPM": vehicle.get("engineRPM"),
        "batteryVoltage": vehicle.get("batteryVoltage"),
        "coolantTemp": vehicle.get("coolantTemp")
    }

@router.get("/vehicles/{vehicle_id}/telematics/history")
async def get_vehicle_telematics_history(vehicle_id: str, hours: int = 24):
    """Get telematics history for a vehicle"""
    vehicle = await vehicles_collection.find_one({"_id": ObjectId(vehicle_id)})
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")

    cutoff_time = datetime.utcnow() - timedelta(hours=hours)
    history = [
        entry for entry in vehicle.get("telematicsHistory", [])
        if entry["timestamp"] > cutoff_time
    ]

    return {"vehicle_id": vehicle_id, "history": history}

@router.post("/vehicles/{vehicle_id}/fuel-log")
async def add_fuel_log(vehicle_id: str, fuel_log: FuelLog):
    """Add a fuel log entry"""
    # Validate input
    if fuel_log.fuelAdded <= 0:
        raise HTTPException(status_code=400, detail="Fuel added must be positive")
    if fuel_log.cost < 0:
        raise HTTPException(status_code=400, detail="Cost cannot be negative")
    if fuel_log.odometer < 0:
        raise HTTPException(status_code=400, detail="Odometer reading cannot be negative")

    vehicle = await vehicles_collection.find_one({"_id": ObjectId(vehicle_id)})
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")

    # Validate odometer is not less than previous reading
    if vehicle.get("fuelLogs"):
        last_log = max(vehicle["fuelLogs"], key=lambda x: x["odometer"])
        if fuel_log.odometer < last_log["odometer"]:
            raise HTTPException(status_code=400, detail="Odometer reading cannot be less than previous reading")

    await vehicles_collection.update_one(
        {"_id": ObjectId(vehicle_id)},
        {
            "$push": {"fuelLogs": fuel_log.dict()},
            "$set": {"currentFuelLevel": 100}  # Assume full tank after refuel
        }
    )

    return {"message": "Fuel log added successfully"}

@router.post("/vehicles/{vehicle_id}/maintenance-log")
async def add_maintenance_log(vehicle_id: str, maintenance_log: MaintenanceLog):
    """Add a maintenance log entry"""
    vehicle = await vehicles_collection.find_one({"_id": ObjectId(vehicle_id)})
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")

    await vehicles_collection.update_one(
        {"_id": ObjectId(vehicle_id)},
        {"$push": {"maintenanceLogs": maintenance_log.dict()}}
    )

    return {"message": "Maintenance log added successfully"}

@router.get("/drivers/{driver_id}/location")
async def get_driver_location(driver_id: str):
    """Get current location of a driver"""
    driver = await drivers_collection.find_one({"_id": ObjectId(driver_id)})
    if not driver:
        raise HTTPException(status_code=404, detail="Driver not found")

    return {
        "driver_id": driver_id,
        "currentLocation": {
            "latitude": driver.get("currentLatitude"),
            "longitude": driver.get("currentLongitude")
        },
        "isOnDuty": driver.get("isOnDuty", False),
        "lastUpdate": driver.get("lastLocationUpdate")
    }

@router.post("/drivers/{driver_id}/trip-log")
async def add_trip_log(driver_id: str, trip_log: TripLog):
    """Add a trip log entry"""
    driver = await drivers_collection.find_one({"_id": ObjectId(driver_id)})
    if not driver:
        raise HTTPException(status_code=404, detail="Driver not found")

    await drivers_collection.update_one(
        {"_id": ObjectId(driver_id)},
        {
            "$push": {"tripLogs": trip_log.dict()},
            "$inc": {"totalTrips": 1}
        }
    )

    return {"message": "Trip log added successfully"}

@router.get("/fleet/stats")
async def get_fleet_stats():
    """Get overall fleet statistics"""
    vehicles = []
    async for v in vehicles_collection.find():
        vehicles.append(v)

    drivers = []
    async for d in drivers_collection.find():
        drivers.append(d)

    total_vehicles = len(vehicles)
    active_vehicles = len([v for v in vehicles if v.get("status") == "Active"])
    total_drivers = len(drivers)
    active_drivers = len([d for d in drivers if d.get("status") == "Active"])

    # Calculate fuel efficiency (mock calculation)
    total_fuel_cost = sum(
        sum(log.get("cost", 0) for log in v.get("fuelLogs", []))
        for v in vehicles
    )

    total_distance = sum(
        sum(log.get("distance", 0) for log in d.get("tripLogs", []))
        for d in drivers
    )

    avg_fuel_efficiency = total_distance / max(total_fuel_cost, 1)  # km per dollar

    return {
        "totalVehicles": total_vehicles,
        "activeVehicles": active_vehicles,
        "totalDrivers": total_drivers,
        "activeDrivers": active_drivers,
        "totalFuelCost": total_fuel_cost,
        "totalDistance": total_distance,
        "averageFuelEfficiency": avg_fuel_efficiency
    }

@router.get("/fleet/utilization")
async def get_fleet_utilization(days: int = 30):
    """Get fleet utilization metrics"""
    cutoff_date = datetime.utcnow() - timedelta(days=days)

    utilization_data = []
    async for driver in drivers_collection.find():
        recent_trips = [
            trip for trip in driver.get("tripLogs", [])
            if trip["timestamp"] > cutoff_date
        ]

        total_hours = sum(trip.get("duration", 0) for trip in recent_trips) / 60  # Convert to hours
        utilization_rate = min(total_hours / (days * 8), 1)  # Assuming 8 hours per day

        utilization_data.append({
            "driver_id": str(driver["_id"]),
            "driver_name": driver["name"],
            "totalTrips": len(recent_trips),
            "totalHours": total_hours,
            "utilizationRate": utilization_rate
        })

    return {"utilization": utilization_data}

@router.websocket("/ws/racing-data")
async def racing_data_websocket(websocket: WebSocket):
    """WebSocket endpoint for real-time racing data"""
    await websocket.accept()
    try:
        while True:
            # Collect current racing data for all vehicles and drivers
            racing_data = {"vehicles": [], "drivers": []}

            async for vehicle in vehicles_collection.find():
                if vehicle.get("status") == "Active":  # Only racing vehicles
                    data = {
                        "id": str(vehicle["_id"]),
                        "plate": vehicle.get("plate"),
                        "speed": vehicle.get("currentSpeed"),
                        "fuelLevel": vehicle.get("currentFuelLevel"),
                        "lapTime": vehicle.get("lapTime"),
                        "tirePressures": vehicle.get("tirePressures"),
                        "gForce": vehicle.get("gForce"),
                        "brakeTemp": vehicle.get("brakeTemp"),
                        "location": {
                            "lat": vehicle.get("currentLatitude"),
                            "lon": vehicle.get("currentLongitude")
                        }
                    }
                    racing_data["vehicles"].append(data)

            async for driver in drivers_collection.find():
                if driver.get("assignedVehicle") and driver.get("isOnDuty"):
                    vitals = driver.get("currentVitals", {})
                    data = {
                        "id": str(driver["_id"]),
                        "name": driver.get("name"),
                        "heartRate": vitals.get("heartRate"),
                        "bloodPressure": vitals.get("bloodPressure"),
                        "bodyTemp": vitals.get("bodyTemp"),
                        "oxygenSaturation": vitals.get("oxygenSaturation"),
                        "fatigueLevel": vitals.get("fatigueLevel")
                    }
                    racing_data["drivers"].append(data)

            await websocket.send_json(racing_data)
            await asyncio.sleep(5)  # Send updates every 5 seconds
    except WebSocketDisconnect:
        pass

@router.on_event("startup")
async def startup_event():
    """Start background tasks on startup"""
    asyncio.create_task(simulate_telematics_data())