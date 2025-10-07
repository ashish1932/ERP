# UniverserERP - Enterprise Resource Planning System

A comprehensive ERP system built with FastAPI (backend) and React (frontend) featuring advanced predictive maintenance, financial analytics, and real-world statistical data integration.

## 🚀 Features

### Core ERP Modules
- **Financial Management**: Accounts payable/receivable, payments, treasury, banking
- **Fleet Management**: Vehicle tracking, maintenance scheduling, driver management
- **HR & Operations**: Employee management, leave requests, travel coordination
- **Property Management**: House purchases, maintenance, abroad properties
- **Inventory & Logistics**: Stock management, shipment tracking

### Advanced Analytics & AI
- **Predictive Maintenance**: ML-powered vehicle maintenance prediction with real statistical analysis
- **Financial Analytics**: Portfolio analysis, risk assessment, correlation analysis, statistical testing
- **Real-time Market Data**: Integration with financial APIs for live market data
- **Statistical Analysis**: Comprehensive statistical modeling and reporting

### Technical Features
- **Real-time Alerts**: Automated maintenance and financial alerts
- **API Integration**: RESTful APIs with comprehensive documentation
- **Database Optimization**: MongoDB with performance indexes and caching
- **Scalable Architecture**: Microservices-ready design

## 🏗️ Architecture

### Backend (FastAPI)
- **Framework**: FastAPI with async support
- **Database**: MongoDB with Motor (async driver)
- **ML/AI**: Scikit-learn, XGBoost, pandas, numpy
- **External APIs**: Alpha Vantage, financial data providers
- **Authentication**: JWT-based (extensible)
- **Caching**: Built-in caching for API responses

### Frontend (React)
- **Framework**: React 19 with Vite
- **UI Library**: Tailwind CSS
- **Charts**: Recharts for data visualization
- **State Management**: React hooks
- **HTTP Client**: Axios for API calls

## 📊 Key Analytics Features

### Predictive Maintenance
- Machine learning models for component failure prediction
- Statistical analysis of maintenance patterns
- Real-time alert system with email notifications
- Maintenance scheduling optimization
- Cost-benefit analysis for preventive maintenance

### Financial Analytics
- Portfolio performance analysis
- Risk metrics (VaR, Sharpe ratio, max drawdown)
- Correlation analysis between assets
- Statistical hypothesis testing
- Forecasting models for investment returns

### Statistical Analysis
- Correlation analysis
- Regression modeling
- Time series analysis
- Hypothesis testing
- Principal component analysis

## 🔧 Installation & Setup

### Prerequisites
- Python 3.8+
- Node.js 16+
- MongoDB
- Git

### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration

# Run database optimization
python optimize_database.py

# Start the server
uvicorn main:app --host 0.0.0.0 --port 5000 --reload
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### Environment Variables
```env
# Database
MONGO_URI=mongodb://localhost:27017/universererp

# External APIs (optional)
ALPHA_VANTAGE_API_KEY=your_alpha_vantage_key
FINNHUB_API_KEY=your_finnhub_key

# Email (for alerts)
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=your_email@gmail.com
SMTP_PASSWORD=your_app_password

# JWT (if implementing auth)
JWT_SECRET_KEY=your_secret_key
```

## 🚀 API Endpoints

### Predictive Maintenance
- `GET /api/predictive-maintenance/alerts` - Get maintenance alerts
- `POST /api/predictive-maintenance/alerts/{alert_id}/acknowledge` - Acknowledge alert
- `GET /api/predictive-maintenance/vehicles` - Get vehicles for maintenance
- `GET /api/predictive-maintenance/analytics` - Get maintenance analytics

### Financial Data
- `GET /api/market-data/stock/{symbol}` - Get stock quote
- `GET /api/market-data/indices` - Get market indices
- `GET /api/market-data/commodities` - Get commodities data
- `GET /api/market-data/market-overview` - Get market overview

### Statistical Analysis
- `POST /api/statistical-analysis/maintenance-analysis` - Analyze maintenance data
- `POST /api/statistical-analysis/correlation-analysis` - Perform correlation analysis
- `GET /api/statistical-analysis/kpi-dashboard` - Get KPI dashboard

## 📈 Usage Examples

### Running Predictive Analysis
```python
from services.predictive_scheduler import PredictiveMaintenanceScheduler

scheduler = PredictiveMaintenanceScheduler(db)
await scheduler.run_predictive_analysis()
```

### Financial Analytics
```python
from services.market_data_service import MarketDataService

async with MarketDataService() as service:
    quote = await service.get_stock_quote("AAPL")
    indices = await service.get_market_indices()
```

### Statistical Analysis
```python
from services.statistical_analysis_service import StatisticalAnalysisService

analyzer = StatisticalAnalysisService()
analysis = analyzer.analyze_maintenance_patterns(maintenance_df)
insights = analyzer.generate_predictive_insights(analysis)
```

## 🔍 Testing

### Backend Tests
```bash
cd backend
python test_alerts.py
python test_payments.py
```

### Database Optimization
```bash
cd backend
python optimize_database.py
```

## 📊 Performance Optimization

### Database Indexes
The system includes optimized MongoDB indexes for:
- Customer and date-based queries
- Status and amount filtering
- Text search capabilities
- Compound indexes for complex queries

### Caching
- 5-minute cache for market data API calls
- Built-in FastAPI response caching
- Database query result caching

### Monitoring
- Query performance profiling
- Alert system monitoring
- API response time tracking

## 🚀 Deployment

### Production Setup
1. **Database**: Set up MongoDB replica set for high availability
2. **Backend**: Use Gunicorn with Uvicorn workers
3. **Frontend**: Build with `npm run build` and serve static files
4. **Reverse Proxy**: Nginx for load balancing and SSL
5. **Monitoring**: Set up logging and monitoring with ELK stack

### Docker Deployment
```dockerfile
# Backend
FROM python:3.9-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
EXPOSE 5000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "5000"]

# Frontend
FROM node:16-alpine
WORKDIR /app
COPY package*.json .
RUN npm install
COPY . .
RUN npm run build
EXPOSE 80
CMD ["npx", "serve", "-s", "dist", "-l", "80"]
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new features
5. Submit a pull request

### Code Standards
- Backend: PEP 8 with type hints
- Frontend: ESLint configuration
- Tests: pytest for backend, Jest for frontend
- Documentation: Comprehensive docstrings and comments

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Check the documentation
- Review the API documentation at `/docs` when running the backend

## 🔄 Recent Updates

### Version 2.0.0
- ✅ Added predictive maintenance with ML models
- ✅ Integrated real market data APIs
- ✅ Implemented statistical analysis services
- ✅ Added financial analytics dashboard
- ✅ Optimized database performance
- ✅ Enhanced API with comprehensive endpoints
- ✅ Improved error handling and logging

### Roadmap
- [ ] User authentication and authorization
- [ ] Real-time notifications with WebSocket
- [ ] Advanced reporting and dashboard customization
- [ ] Mobile app development
- [ ] Integration with more financial data providers
- [ ] Enhanced ML models with deep learning

---

**Built with ❤️ for modern enterprise management**