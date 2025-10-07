from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class TelematicsData(BaseModel):
    timestamp: datetime
    latitude: float
    longitude: float
    speed: Optional[float] = None
    engineRPM: Optional[float] = None
    fuelLevel: Optional[float] = None  # percentage
    batteryVoltage: Optional[float] = None
    coolantTemp: Optional[float] = None
    odometer: Optional[float] = None
    # Racing-specific data
    lapTime: Optional[float] = None  # seconds
    tirePressures: Optional[List[float]] = None  # [front_left, front_right, rear_left, rear_right] in PSI
    gForce: Optional[List[float]] = None  # [x, y, z] acceleration
    brakeTemp: Optional[List[float]] = None  # [front_left, front_right, rear_left, rear_right] in Celsius

class FuelLog(BaseModel):
    timestamp: datetime
    fuelAdded: float  # liters
    cost: float
    location: str
    odometer: float

class MaintenanceLog(BaseModel):
    timestamp: datetime
    type: str  # 'oil_change', 'tire_rotation', 'brake_replacement', etc.
    description: str
    cost: Optional[float] = None
    mileage: float
    performedBy: str

class Vehicle(BaseModel):
    id: Optional[str] = None
    make: str
    model: str
    year: Optional[str] = None
    plate: str
    vin: Optional[str] = None
    status: str = 'Active'
    driver: Optional[str] = None
    location: Optional[str] = None
    mileage: Optional[float] = None
    fuelType: str = 'Petrol'
    fuelEfficiency: Optional[str] = None
    nextPM: Optional[str] = None
    insuranceExpiry: Optional[str] = None
    registrationExpiry: Optional[str] = None
    purchaseDate: Optional[str] = None
    purchasePrice: Optional[str] = None
    color: Optional[str] = None
    seats: Optional[int] = None
    engineSize: Optional[str] = None
    transmission: str = 'Automatic'
    # Real-time data fields
    currentLatitude: Optional[float] = None
    currentLongitude: Optional[float] = None
    currentSpeed: Optional[float] = None
    currentFuelLevel: Optional[float] = None
    lastTelematicsUpdate: Optional[datetime] = None
    # Historical data
    telematicsHistory: List[TelematicsData] = []
    fuelLogs: List[FuelLog] = []
    maintenanceLogs: List[MaintenanceLog] = []
    createdAt: Optional[datetime] = None
    updatedAt: Optional[datetime] = None