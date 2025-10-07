import logging
logging.basicConfig(level=logging.INFO)
logging.info("Backend starting...")
from fastapi import FastAPI, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse
from slowapi.middleware import SlowAPIMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
import os
import random
from dotenv import load_dotenv
from datetime import datetime

load_dotenv()

from routes.abroad_staff_router import router as abroad_staff_router
from routes.accounts_payable_router import router as accounts_payable_router
from routes.accounts_receivable_router import router as accounts_receivable_router
from routes.chart_of_accounts_router import router as chart_of_accounts_router
from routes.customer_payment_router import router as customer_payment_router
from routes.dashboard_router import router as dashboard_router
from routes.inventory_router import router as inventory_router
from routes.purchase_invoice_router import router as purchase_invoice_router
from routes.racing_payment_router import router as racing_payment_router
from routes.sales_invoice_router import router as sales_invoice_router
from routes.shipment_router import router as shipment_router
from routes.spv_company_router import router as spv_company_router
from routes.spv_expenditure_router import router as spv_expenditure_router
from routes.team_member_router import router as team_member_router
from routes.travel_trip_router import router as travel_trip_router
from routes.maintenance_scheduling_router import router as maintenance_scheduling_router
from routes.maintenance_request_router import router as maintenance_request_router
from routes.maintenance_schedule_router import router as maintenance_schedule_router
from routes.fleet_maintenance_router import router as fleet_maintenance_router
from routes.house_maintenance_router import router as house_maintenance_router
from routes.vehicle_router import router as vehicle_router
from routes.driver_router import router as driver_router
from routes.fleet_realtime_router import router as fleet_realtime_router
from routes.property_router import router as property_router
from routes.house_purchase_router import router as house_purchase_router
from routes.daily_task_router import router as daily_task_router
from routes.employee_router import router as employee_router
from routes.leave_request_router import router as leave_request_router
from routes.travel_request_router import router as travel_request_router
from routes.debit_card_router import router as debit_card_router
from routes.payment_router import router as payment_router
from routes.predictive_maintenance_router import router as predictive_maintenance_router
from routes.market_data_router import router as market_data_router
from routes.statistical_analysis_router import router as statistical_analysis_router
from routes.ai_financial_advisor_router import router as ai_financial_advisor_router
from routes.payroll_router import router as payroll_router
from routes.financial_reports_router import router as financial_reports_router
from routes.system_settings_router import router as system_settings_router
from routes.investment_management_router import router as investment_management_router
from routes.capital_calls_router import router as capital_calls_router
from routes.approval_router import router as approval_router
from routes.ocr_invoice_router import router as ocr_invoice_router
# from routes.chatbot_router import router as chatbot_router

app = FastAPI(redirect_slashes=True)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# Add trusted host middleware for security
app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=["localhost", "127.0.0.1", "*.localhost"]
)

# Add rate limiting middleware
limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
app.add_middleware(SlowAPIMiddleware)

# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    response = JSONResponse(
        status_code=500,
        content={"detail": "Internal server error", "type": "server_error"}
    )
    # Add CORS headers for error responses
    response.headers["Access-Control-Allow-Origin"] = "http://localhost:5173"
    response.headers["Access-Control-Allow-Credentials"] = "true"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
    response.headers["Access-Control-Allow-Headers"] = "*"
    return response

# Rate limiting disabled for development
# request_counts = {}
#
# @app.middleware("http")
# async def rate_limit_middleware(request: Request, call_next):
#     client_ip = request.client.host
#     current_time = asyncio.get_event_loop().time()
#
#     if client_ip not in request_counts:
#         request_counts[client_ip] = []
#
#     # Clean old requests (keep only last minute)
#     request_counts[client_ip] = [
#         timestamp for timestamp in request_counts[client_ip]
#         if current_time - timestamp < 60
#     ]
#
#     if len(request_counts[client_ip]) >= 1000:  # 1000 requests per minute
#         response = JSONResponse(
#             status_code=429,
#             content={"detail": "Too many requests", "type": "rate_limit_exceeded"}
#         )
#         # Add CORS headers manually for rate limited responses
#         response.headers["Access-Control-Allow-Origin"] = "http://localhost:5173"
#         response.headers["Access-Control-Allow-Credentials"] = "true"
#         response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
#         response.headers["Access-Control-Allow-Headers"] = "*"
#         return response
#
#     request_counts[client_ip].append(current_time)
#     response = await call_next(request)
#     return response

@app.middleware("http")
async def add_cors_headers(request, call_next):
    response = await call_next(request)
    response.headers["Access-Control-Allow-Origin"] = "http://localhost:5173"
    response.headers["Access-Control-Allow-Credentials"] = "true"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
    response.headers["Access-Control-Allow-Headers"] = "*"
    return response

app.include_router(abroad_staff_router, prefix="/api/abroad-staff", tags=["abroad_staff"])
app.include_router(accounts_payable_router, prefix="/api/payables", tags=["payables"])
app.include_router(accounts_receivable_router, prefix="/api/receivables", tags=["receivables"])
app.include_router(chart_of_accounts_router, prefix="/api/accounts", tags=["accounts"])
app.include_router(customer_payment_router, prefix="/api/customer-payments", tags=["customer_payments"])
app.include_router(dashboard_router, prefix="/api/dashboard", tags=["dashboard"])
app.include_router(inventory_router, prefix="/api/inventory", tags=["inventory"])
app.include_router(purchase_invoice_router, prefix="/api/purchase-invoices", tags=["purchase_invoices"])
app.include_router(racing_payment_router, prefix="/api/racing-payments", tags=["racing_payments"])
app.include_router(sales_invoice_router, prefix="/api/sales-invoices", tags=["sales_invoices"])
app.include_router(shipment_router, prefix="/api/shipments", tags=["shipments"])
app.include_router(spv_company_router, prefix="/api/spv-companies", tags=["spv_companies"])
app.include_router(spv_expenditure_router, prefix="/api/spv-expenditures", tags=["spv_expenditures"])
app.include_router(team_member_router, prefix="/api/team-members", tags=["team_members"])
app.include_router(travel_trip_router, prefix="/api/travel-trips", tags=["travel_trips"])
app.include_router(maintenance_scheduling_router, prefix="/api/maintenanceschedulingcar", tags=["maintenance_scheduling"])
app.include_router(maintenance_request_router, prefix="/api/maintenance-requests", tags=["maintenance_requests"])
app.include_router(maintenance_schedule_router, prefix="/api/maintenance-schedules", tags=["maintenance_schedules"])
app.include_router(fleet_maintenance_router, prefix="/api/fleet-maintenance", tags=["fleet_maintenance"])
app.include_router(house_maintenance_router, prefix="/api/house-maintenance", tags=["house_maintenance"])
app.include_router(vehicle_router, prefix="/api/vehicles", tags=["vehicles"])
app.include_router(driver_router, prefix="/api/drivers", tags=["drivers"])
app.include_router(fleet_realtime_router, prefix="/api/fleet-realtime", tags=["fleet_realtime"])
app.include_router(property_router, prefix="/api/properties", tags=["properties"])
app.include_router(house_purchase_router, prefix="/api/house-purchases", tags=["house_purchases"])
app.include_router(daily_task_router, prefix="/api/daily-tasks", tags=["daily_tasks"])
app.include_router(employee_router, prefix="/api/employees", tags=["employees"])
app.include_router(leave_request_router, prefix="/api/leave-requests", tags=["leave_requests"])
app.include_router(travel_request_router, prefix="/api/travel-requests", tags=["travel_requests"])
app.include_router(debit_card_router, prefix="/api", tags=["debit_cards"])
app.include_router(payment_router, prefix="/api/payments", tags=["payments"])
app.include_router(predictive_maintenance_router, prefix="/api/predictive-maintenance", tags=["predictive_maintenance"])
app.include_router(market_data_router, prefix="/api/market-data", tags=["market_data"])
app.include_router(statistical_analysis_router, prefix="/api/statistical-analysis", tags=["statistical_analysis"])
app.include_router(ai_financial_advisor_router, prefix="/api/ai-advisor", tags=["ai_financial_advisor"])
app.include_router(payroll_router, prefix="/api/payroll", tags=["payroll"])
app.include_router(financial_reports_router, prefix="/api/financial-reports", tags=["financial_reports"])
app.include_router(system_settings_router, prefix="/api/system-settings", tags=["system_settings"])
app.include_router(investment_management_router, prefix="/api/investment-management", tags=["investment_management"])
app.include_router(capital_calls_router, prefix="/api/capital-calls", tags=["capital_calls"])
app.include_router(approval_router, prefix="/api/approvals", tags=["approvals"])
app.include_router(ocr_invoice_router, prefix="/api/ocr-invoices", tags=["ocr_invoices"])
# app.include_router(chatbot_router, prefix="/api/chatbot", tags=["chatbot"])

@app.get("/weather")
async def get_weather(
    lat: float = Query(..., description="Latitude"),
    lon: float = Query(..., description="Longitude"),
    asl: float = Query(..., description="Altitude above sea level")
):
    # Mock weather data in Meteoblue format
    temperatures = [22, 24, 26, 25, 23, 21, 20]
    conditions = ["Sunny", "Partly Cloudy", "Cloudy", "Rainy", "Sunny", "Clear", "Sunny"]

    return {
        "data_day": {
            "temperature_mean": [random.choice(temperatures)],
            "weather": [random.choice(conditions)]
        }
    }

@app.get("/")
async def root():
    return {"message": "Backend is running"}

@app.get("/api/test")
async def test():
    return {"message": "API is working"}

@app.get("/health")
async def health_check():
    """Health check endpoint for monitoring"""
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat(),
        "version": "1.0.0",
        "service": "UniverserERP Backend"
    }

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))  # Default port to 8000 for frontend compatibility
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)