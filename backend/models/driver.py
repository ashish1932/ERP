from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class DriverVitals(BaseModel):
    timestamp: datetime
    heartRate: Optional[int] = None  # BPM
    bloodPressure: Optional[str] = None  # e.g., "120/80"
    bodyTemp: Optional[float] = None  # Celsius
    oxygenSaturation: Optional[float] = None  # percentage
    fatigueLevel: Optional[float] = None  # 0-1 scale

class EmergencyContact(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    relation: Optional[str] = None

class TripLog(BaseModel):
    timestamp: datetime
    startLocation: str
    endLocation: str
    distance: float
    duration: int  # minutes
    purpose: str
    vehicle: str

class Driver(BaseModel):
    id: Optional[str] = None
    name: str
    employeeId: str
    email: str
    phone: str
    dateOfBirth: Optional[str] = None
    nationality: Optional[str] = None
    licenseNumber: str
    licenseType: str = 'Full'
    licenseExpiry: str
    experience: Optional[str] = None
    hireDate: Optional[str] = None
    salary: Optional[float] = None
    status: str = 'Active'
    assignedVehicle: Optional[str] = None
    location: Optional[str] = None
    emergencyContact: EmergencyContact = EmergencyContact()
    address: Optional[str] = None
    performance: str = 'Good'
    rating: float = 4.0
    totalTrips: int = 0
    # Real-time data fields
    currentLatitude: Optional[float] = None
    currentLongitude: Optional[float] = None
    isOnDuty: bool = False
    lastLocationUpdate: Optional[datetime] = None
    # Racing vitals
    currentVitals: Optional[DriverVitals] = None
    # Historical data
    tripLogs: List[TripLog] = []
    vitalsHistory: List[DriverVitals] = []
    createdAt: Optional[datetime] = None
    updatedAt: Optional[datetime] = None