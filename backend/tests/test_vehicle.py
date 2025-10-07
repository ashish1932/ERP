import pytest
from models.vehicle import Vehicle, TelematicsData, FuelLog, MaintenanceLog
from datetime import datetime

def test_vehicle_creation():
    """Test creating a Vehicle instance with valid data."""
    vehicle_data = {
        "make": "Toyota",
        "model": "Camry",
        "plate": "ABC123",
        "vin": "1HGBH41JXMN109186",
        "status": "Active",
        "fuelType": "Petrol",
        "transmission": "Automatic"
    }
    vehicle = Vehicle(**vehicle_data)
    assert vehicle.make == "Toyota"
    assert vehicle.model == "Camry"
    assert vehicle.plate == "ABC123"
    assert vehicle.status == "Active"

def test_vehicle_default_values():
    """Test default values for Vehicle."""
    vehicle = Vehicle(make="Honda", model="Civic", plate="XYZ789")
    assert vehicle.status == "Active"
    assert vehicle.fuelType == "Petrol"
    assert vehicle.transmission == "Automatic"
    assert vehicle.telematicsHistory == []
    assert vehicle.fuelLogs == []
    assert vehicle.maintenanceLogs == []

def test_vehicle_with_telematics_data():
    """Test Vehicle with telematics data."""
    telematics = TelematicsData(
        timestamp=datetime.now(),
        latitude=40.7128,
        longitude=-74.0060,
        speed=60.5,
        fuelLevel=75.0
    )
    vehicle = Vehicle(
        make="Ford",
        model="F-150",
        plate="TRK001",
        telematicsHistory=[telematics]
    )
    assert len(vehicle.telematicsHistory) == 1
    assert vehicle.telematicsHistory[0].speed == 60.5

def test_vehicle_with_fuel_log():
    """Test Vehicle with fuel logs."""
    fuel_log = FuelLog(
        timestamp=datetime.now(),
        fuelAdded=50.0,
        cost=75.0,
        location="Gas Station A",
        odometer=15000.0
    )
    vehicle = Vehicle(
        make="Chevrolet",
        model="Silverado",
        plate="TRK002",
        fuelLogs=[fuel_log]
    )
    assert len(vehicle.fuelLogs) == 1
    assert vehicle.fuelLogs[0].fuelAdded == 50.0

def test_vehicle_with_maintenance_log():
    """Test Vehicle with maintenance logs."""
    maintenance = MaintenanceLog(
        timestamp=datetime.now(),
        type="oil_change",
        description="Regular oil change",
        cost=45.0,
        mileage=15000.0,
        performedBy="Joe's Garage"
    )
    vehicle = Vehicle(
        make="BMW",
        model="X5",
        plate="SUV001",
        maintenanceLogs=[maintenance]
    )
    assert len(vehicle.maintenanceLogs) == 1
    assert vehicle.maintenanceLogs[0].type == "oil_change"

def test_vehicle_validation():
    """Test validation for Vehicle model."""
    # Valid vehicle
    vehicle = Vehicle(make="Tesla", model="Model 3", plate="EV001")
    assert vehicle.make == "Tesla"

    # Test required fields
    with pytest.raises(ValueError):
        Vehicle(model="Model 3", plate="EV001")  # missing make

    with pytest.raises(ValueError):
        Vehicle(make="Tesla", plate="EV001")  # missing model

    with pytest.raises(ValueError):
        Vehicle(make="Tesla", model="Model 3")  # missing plate

def test_vehicle_edge_cases():
    """Test edge cases for Vehicle model."""
    # Empty strings (should allow if not required)
    vehicle = Vehicle(make="", model="", plate="")
    assert vehicle.make == ""

    # Large mileage
    vehicle = Vehicle(make="Truck", model="Big", plate="BIG001", mileage=999999999.9)
    assert vehicle.mileage == 999999999.9

    # Negative values (should allow)
    vehicle = Vehicle(make="Test", model="Test", plate="TEST", mileage=-1000)
    assert vehicle.mileage == -1000

def test_telematics_data_validation():
    """Test TelematicsData validation."""
    telematics = TelematicsData(
        timestamp=datetime.now(),
        latitude=90.0,
        longitude=180.0
    )
    assert telematics.latitude == 90.0
    assert telematics.longitude == 180.0

def test_fuel_log_validation():
    """Test FuelLog validation."""
    fuel_log = FuelLog(
        timestamp=datetime.now(),
        fuelAdded=0.0,
        cost=0.0,
        location="",
        odometer=0.0
    )
    assert fuel_log.fuelAdded == 0.0

def test_maintenance_log_validation():
    """Test MaintenanceLog validation."""
    maintenance = MaintenanceLog(
        timestamp=datetime.now(),
        type="",
        description="",
        mileage=0.0,
        performedBy=""
    )
    assert maintenance.type == ""