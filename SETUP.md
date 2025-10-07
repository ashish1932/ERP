# UniverserERP Project Setup Instructions

This guide provides comprehensive setup instructions for the UniverserERP project, including development environment setup, dependency installation, and testing configuration.

## Prerequisites

- Python 3.8+
- Node.js 16+
- MongoDB (local or cloud instance)
- Git

## Project Structure

```
UniverserERP/
├── backend/          # Python FastAPI backend
├── frontend/         # React frontend
├── monitoring/       # Monitoring configuration
└── nginx/           # Nginx configuration
```

## Backend Setup

### 1. Install Python Dependencies

Navigate to the backend directory and install dependencies:

```bash
cd UniverserERP/backend
pip install -r requirements.txt
```

The requirements.txt includes:
- FastAPI and Uvicorn for the web framework
- Motor and PyMongo for MongoDB integration
- Pytest, pytest-asyncio, and httpx for testing
- Other dependencies for ML, payments, etc.

### 2. Environment Configuration

Copy the .env file and update the values:

```bash
cp .env .env.local
```

Key environment variables:
- `MONGO_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT tokens
- `SENDGRID_API_KEY`: Email service API key
- `STRIPE_SECRET_KEY`: Payment processing key

### 3. Database Setup

Ensure MongoDB is running. For local MongoDB:
```bash
# Install MongoDB and start service
mongod
```

### 4. Backend Testing Setup

The backend uses pytest for testing. Test files are located in `backend/tests/`.

#### Install Testing Dependencies
Already included in requirements.txt:
- pytest
- pytest-asyncio
- httpx

#### Run Tests

```bash
cd UniverserERP/backend

# Run all tests
python -m pytest tests/ -v

# Run with coverage
python -m pytest tests/ --cov=. --cov-report=html

# Run specific test file
python -m pytest tests/test_employee.py -v
```

#### Test Structure

- `test_employee.py`: Unit tests for Employee model
- `test_email_service.py`: Tests for email service
- `test_health.py`: Integration tests for API endpoints

#### Creating New Tests

1. Create test files in `backend/tests/` with `test_` prefix
2. Use pytest fixtures for setup/teardown
3. Use `pytest.mark.asyncio` for async tests
4. Mock external dependencies (database, APIs) using pytest-mock

Example test file structure:
```python
import pytest
from models.employee import Employee

def test_employee_creation():
    employee = Employee(name="John Doe", employeeId="EMP001")
    assert employee.name == "John Doe"
```

## Frontend Setup

### 1. Install Node Dependencies

Navigate to the frontend directory and install dependencies:

```bash
cd UniverserERP/frontend
npm install
```

The package.json includes:
- React and React DOM
- Vite for build tooling
- Tailwind CSS for styling
- Jest and React Testing Library for testing
- Axios for API calls

### 2. Frontend Testing Setup

The frontend uses Jest with React Testing Library for unit testing.

#### Test Configuration

Configuration files:
- `jest.config.js`: Jest configuration
- `babel.config.js`: Babel configuration for ES6+ support
- `src/setupTests.js`: Test environment setup

#### Run Tests

```bash
cd UniverserERP/frontend

# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run with coverage
npm run test:coverage

# Run specific test file
npm test Toast.test.jsx
```

#### Test Structure

- Tests are located in `__tests__/` directories alongside components
- `src/components/UI/__tests__/Toast.test.jsx`: Tests for Toast component

#### Creating New Tests

1. Create test files with `.test.jsx` or `.spec.jsx` extension
2. Use React Testing Library for component testing
3. Import `jest-dom` matchers in setupTests.js

Example test structure:
```jsx
import React from 'react';
import { render, screen } from '@testing-library/react';
import Toast from '../Toast';

test('renders toast message', () => {
  render(<Toast message="Test message" />);
  expect(screen.getByText('Test message')).toBeInTheDocument();
});
```

## Running the Application

### Development Mode

1. Start the backend:
```bash
cd UniverserERP/backend
python main.py
# or
uvicorn main:app --reload
```

2. Start the frontend:
```bash
cd UniverserERP/frontend
npm run dev
```

3. Access the application at `http://localhost:5173`

### Production Deployment

For production deployment, refer to:
- `PRODUCTION_README.md`
- `docker-compose.prod.yml` (optional)
- `nginx/nginx.conf`

## Testing Workflow

### Backend Testing

1. Write unit tests for models and services
2. Write integration tests for API endpoints
3. Mock external dependencies
4. Run tests with coverage reporting

### Frontend Testing

1. Write unit tests for components
2. Test user interactions with React Testing Library
3. Mock API calls with Jest
4. Run tests with coverage

### Continuous Integration

Add to your CI pipeline:
```yaml
# Backend tests
- run: cd backend && python -m pytest tests/ --cov=. --cov-report=xml

# Frontend tests
- run: cd frontend && npm test -- --coverage --watchAll=false
```

## Todo List Management

When working on features, use the following todo structure:

```python
# In your code or documentation
todos = [
    "[ ] Analyze requirements",
    "[ ] Implement feature",
    "[ ] Write tests",
    "[ ] Update documentation",
    "[x] Deploy to production"  # Completed items
]
```

Update todos as you progress through tasks.

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**: Ensure MongoDB is running and URI is correct
2. **Port Conflicts**: Check if ports 8000 (backend) and 5173 (frontend) are available
3. **Test Failures**: Ensure all dependencies are installed and environment variables are set
4. **CORS Issues**: Verify CORS settings in backend middleware

### Getting Help

- Check existing test files for examples
- Review FastAPI and React documentation
- Ensure all environment variables are properly configured

## Next Steps

1. Run the test suites to verify setup
2. Explore the API documentation at `/docs` when backend is running
3. Review the existing components and models
4. Start developing new features with tests