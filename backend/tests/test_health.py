import pytest
from httpx import AsyncClient
from main import app

@pytest.mark.asyncio
async def test_health_check():
    """Test the health check endpoint."""
    async with AsyncClient(app=app, base_url="http://testserver") as client:
        response = await client.get("/health")
        assert response.status_code == 200
        data = response.json()
        assert "status" in data
        assert data["status"] == "healthy"
        assert "timestamp" in data
        assert "version" in data
        assert "service" in data

@pytest.mark.asyncio
async def test_root_endpoint():
    """Test the root endpoint."""
    async with AsyncClient(app=app, base_url="http://testserver") as client:
        response = await client.get("/")
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        assert data["message"] == "Backend is running"

@pytest.mark.asyncio
async def test_api_test_endpoint():
    """Test the /api/test endpoint."""
    async with AsyncClient(app=app, base_url="http://testserver") as client:
        response = await client.get("/api/test")
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        assert data["message"] == "API is working"