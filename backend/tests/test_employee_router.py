import pytest
from httpx import AsyncClient
from main import app
from unittest.mock import AsyncMock, patch
from bson import ObjectId

@pytest.mark.asyncio
async def test_get_employees():
    """Test GET /api/employees - retrieve all employees."""
    mock_employee = {
        "_id": ObjectId(),
        "name": "John Doe",
        "designation": "Developer",
        "department": "IT",
        "location": "New York"
    }

    with patch('routes.employee_router.collection') as mock_collection:
        mock_collection.find = AsyncMock()
        mock_collection.find.return_value = [mock_employee]

        async with AsyncClient(app=app, base_url="http://testserver") as client:
            response = await client.get("/api/employees/")
            assert response.status_code == 200
            data = response.json()
            assert len(data) == 1
            assert data[0]["name"] == "John Doe"

@pytest.mark.asyncio
async def test_create_employee_success():
    """Test POST /api/employees - create employee successfully."""
    employee_data = {
        "name": "Jane Smith",
        "designation": "Manager",
        "department": "HR",
        "location": "London"
    }

    with patch('routes.employee_router.collection') as mock_collection:
        mock_collection.find_one = AsyncMock(return_value=None)
        mock_collection.insert_one = AsyncMock()
        mock_collection.insert_one.return_value.inserted_id = ObjectId()

        async with AsyncClient(app=app, base_url="http://testserver") as client:
            response = await client.post("/api/employees/", json=employee_data)
            assert response.status_code == 200
            data = response.json()
            assert data["name"] == "Jane Smith"

@pytest.mark.asyncio
async def test_create_employee_validation_error():
    """Test POST /api/employees - validation error for missing required fields."""
    employee_data = {
        "name": "Jane Smith"
        # Missing designation, department, location
    }

    async with AsyncClient(app=app, base_url="http://testserver") as client:
        response = await client.post("/api/employees/", json=employee_data)
        assert response.status_code == 400
        data = response.json()
        assert "detail" in data

@pytest.mark.asyncio
async def test_create_employee_duplicate_email():
    """Test POST /api/employees - duplicate email error."""
    employee_data = {
        "name": "Jane Smith",
        "designation": "Manager",
        "department": "HR",
        "location": "London",
        "email": "jane@example.com"
    }

    with patch('routes.employee_router.collection') as mock_collection:
        mock_collection.find_one = AsyncMock(return_value={"email": "jane@example.com"})

        async with AsyncClient(app=app, base_url="http://testserver") as client:
            response = await client.post("/api/employees/", json=employee_data)
            assert response.status_code == 400
            data = response.json()
            assert "Email already exists" in data["detail"]

@pytest.mark.asyncio
async def test_get_employee_by_id():
    """Test GET /api/employees/{id} - retrieve specific employee."""
    employee_id = str(ObjectId())
    mock_employee = {
        "_id": ObjectId(employee_id),
        "name": "John Doe",
        "designation": "Developer",
        "department": "IT",
        "location": "New York"
    }

    with patch('routes.employee_router.collection') as mock_collection:
        mock_collection.find_one = AsyncMock(return_value=mock_employee)

        async with AsyncClient(app=app, base_url="http://testserver") as client:
            response = await client.get(f"/api/employees/{employee_id}")
            assert response.status_code == 200
            data = response.json()
            assert data["name"] == "John Doe"

@pytest.mark.asyncio
async def test_get_employee_not_found():
    """Test GET /api/employees/{id} - employee not found."""
    employee_id = str(ObjectId())

    with patch('routes.employee_router.collection') as mock_collection:
        mock_collection.find_one = AsyncMock(return_value=None)

        async with AsyncClient(app=app, base_url="http://testserver") as client:
            response = await client.get(f"/api/employees/{employee_id}")
            assert response.status_code == 404
            data = response.json()
            assert "Employee not found" in data["detail"]

@pytest.mark.asyncio
async def test_update_employee_success():
    """Test PUT /api/employees/{id} - update employee successfully."""
    employee_id = str(ObjectId())
    update_data = {
        "name": "John Updated",
        "designation": "Senior Developer",
        "department": "IT",
        "location": "New York"
    }

    with patch('routes.employee_router.collection') as mock_collection:
        mock_collection.find_one = AsyncMock(return_value={"_id": ObjectId(employee_id)})
        mock_collection.replace_one = AsyncMock()

        async with AsyncClient(app=app, base_url="http://testserver") as client:
            response = await client.put(f"/api/employees/{employee_id}", json=update_data)
            assert response.status_code == 200
            data = response.json()
            assert data["name"] == "John Updated"

@pytest.mark.asyncio
async def test_update_employee_not_found():
    """Test PUT /api/employees/{id} - employee not found."""
    employee_id = str(ObjectId())
    update_data = {
        "name": "John Updated",
        "designation": "Senior Developer",
        "department": "IT",
        "location": "New York"
    }

    with patch('routes.employee_router.collection') as mock_collection:
        mock_collection.find_one = AsyncMock(return_value=None)

        async with AsyncClient(app=app, base_url="http://testserver") as client:
            response = await client.put(f"/api/employees/{employee_id}", json=update_data)
            assert response.status_code == 404
            data = response.json()
            assert "Employee not found" in data["detail"]

@pytest.mark.asyncio
async def test_delete_employee_success():
    """Test DELETE /api/employees/{id} - delete employee successfully."""
    employee_id = str(ObjectId())

    with patch('routes.employee_router.collection') as mock_collection:
        mock_collection.delete_one = AsyncMock()
        mock_collection.delete_one.return_value.deleted_count = 1

        async with AsyncClient(app=app, base_url="http://testserver") as client:
            response = await client.delete(f"/api/employees/{employee_id}")
            assert response.status_code == 200
            data = response.json()
            assert "Employee deleted" in data["message"]

@pytest.mark.asyncio
async def test_delete_employee_not_found():
    """Test DELETE /api/employees/{id} - employee not found."""
    employee_id = str(ObjectId())

    with patch('routes.employee_router.collection') as mock_collection:
        mock_collection.delete_one = AsyncMock()
        mock_collection.delete_one.return_value.deleted_count = 0

        async with AsyncClient(app=app, base_url="http://testserver") as client:
            response = await client.delete(f"/api/employees/{employee_id}")
            assert response.status_code == 404
            data = response.json()
            assert "Employee not found" in data["detail"]

@pytest.mark.asyncio
async def test_create_employee_with_real_world_data():
    """Test creating employee with real-world data from test_data.json."""
    # This would use actual test data, but for mocking purposes
    employee_data = {
        "name": "Test Employee 2",
        "designation": "Test Role",
        "department": "Test Dept",
        "location": "London",
        "salary": "$1500",
        "contractEnd": "2025-02-01",
        "reportingManager": "Test SPV",
        "status": "Active"
    }

    with patch('routes.employee_router.collection') as mock_collection:
        mock_collection.find_one = AsyncMock(return_value=None)
        mock_collection.insert_one = AsyncMock()
        mock_collection.insert_one.return_value.inserted_id = ObjectId()

        async with AsyncClient(app=app, base_url="http://testserver") as client:
            response = await client.post("/api/employees/", json=employee_data)
            assert response.status_code == 200
            data = response.json()
            assert data["name"] == "Test Employee 2"
            assert data["location"] == "London"