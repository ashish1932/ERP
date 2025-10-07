import pytest
import json
from models.employee import Employee
from datetime import datetime

def test_employee_creation():
    """Test creating an Employee instance with valid data."""
    employee_data = {
        "name": "John Doe",
        "employeeId": "EMP001",
        "designation": "Software Engineer",
        "department": "IT",
        "email": "john.doe@example.com",
        "salary": 50000,
        "status": "Active"
    }
    employee = Employee(**employee_data)
    assert employee.name == "John Doe"
    assert employee.employeeId == "EMP001"
    assert employee.salary == 50000
    assert employee.status == "Active"

def test_employee_default_values():
    """Test default values for Employee."""
    employee = Employee()
    assert employee.payrollStatus == "Active"
    assert employee.status == "Active"
    assert employee.payrollComponents == {}
    assert employee.taxInformation == {}

def test_employee_validation():
    """Test validation for invalid data."""
    # Test invalid email format (Pydantic doesn't validate email by default, but we can add custom)
    employee_data = {
        "name": "Jane Doe",
        "email": "invalid-email"
    }
    employee = Employee(**employee_data)
    assert employee.email == "invalid-email"  # Pydantic allows it unless specified

def test_employee_with_payroll_data():
    """Test Employee with payroll components."""
    payroll_data = {
        "basic": 40000,
        "hra": 8000,
        "conveyance": 1920
    }
    employee = Employee(
        name="Alice Smith",
        payrollComponents=payroll_data
    )
    assert employee.payrollComponents == payroll_data

def test_employee_edge_cases():
    """Test edge cases for Employee model."""
    # Empty strings
    employee = Employee(name="", email="")
    assert employee.name == ""
    assert employee.email == ""

    # Large salary
    employee = Employee(salary=999999999)
    assert employee.salary == 999999999

    # Negative salary (should allow, as it's Union[str, int])
    employee = Employee(salary=-1000)
    assert employee.salary == -1000

def test_employee_with_real_world_data():
    """Test Employee model with real-world data from test_data.json."""
    # Load test data
    with open("test_data.json", "r") as f:
        data_str = f.read().strip()
        # Remove surrounding quotes if present
        if data_str.startswith("'") and data_str.endswith("'"):
            data_str = data_str[1:-1]
        test_data = json.loads(data_str)

    # Map the data to Employee fields
    employee_data = {
        "name": test_data.get("name"),
        "designation": test_data.get("role"),
        "location": test_data.get("location"),
        "department": test_data.get("department"),
        "salary": test_data.get("salary"),
        "contractEnd": test_data.get("contractEnd"),
        "reportingManager": test_data.get("spv"),
        "status": test_data.get("status")
    }

    employee = Employee(**employee_data)
    assert employee.name == "Test Employee 2"
    assert employee.designation == "Test Role"
    assert employee.location == "London"
    assert employee.department == "Test Dept"
    assert employee.salary == "$1500"
    assert employee.contractEnd == "2025-02-01"
    assert employee.reportingManager == "Test SPV"
    assert employee.status == "Active"