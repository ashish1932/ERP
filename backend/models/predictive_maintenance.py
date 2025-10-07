from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime

class MaintenanceRecord(BaseModel):
    """Historical maintenance record for training"""
    vehicle_id: str
    component: str  # 'engine', 'transmission', 'brakes', 'tires', etc.
    maintenance_type: str  # 'repair', 'replacement', 'inspection'
    date: datetime
    mileage: float
    cost: Optional[float] = None
    description: str
    failure_indicated: bool = False  # Whether this was a failure repair

class VehicleUsageData(BaseModel):
    """Daily usage data for vehicles"""
    vehicle_id: str
    date: datetime
    mileage_driven: float
    hours_used: Optional[float] = None
    harsh_braking_events: Optional[int] = None
    harsh_acceleration_events: Optional[int] = None
    average_speed: Optional[float] = None
    fuel_consumption: Optional[float] = None

class PredictionFeatures(BaseModel):
    """Features used for ML prediction"""
    vehicle_id: str
    component: str
    days_since_last_maintenance: int
    mileage_since_last_maintenance: float
    average_daily_mileage: float
    total_maintenance_count: int
    failure_history_count: int
    vehicle_age_years: float
    component_age_days: Optional[int] = None
    usage_intensity_score: float  # 0-1 scale based on daily usage patterns

class MaintenancePrediction(BaseModel):
    """Prediction result for a component"""
    id: Optional[str] = None
    vehicle_id: str
    component: str
    predicted_failure_probability: float  # 0-1
    predicted_days_until_failure: int
    confidence_score: float  # 0-1
    risk_level: str  # 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'
    recommended_actions: List[str]
    model_version: str
    created_at: datetime
    updated_at: datetime

class MaintenanceAlert(BaseModel):
    """Alert generated from predictions"""
    id: Optional[str] = None
    vehicle_id: str
    component: str
    alert_type: str  # 'PREDICTIVE', 'SCHEDULED', 'OVERDUE'
    severity: str  # 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'
    title: str
    message: str
    recommended_actions: List[str]
    predicted_failure_date: Optional[datetime] = None
    threshold_probability: float
    actual_probability: float
    status: str = 'ACTIVE'  # 'ACTIVE', 'ACKNOWLEDGED', 'RESOLVED', 'DISMISSED'
    acknowledged_by: Optional[str] = None
    acknowledged_at: Optional[datetime] = None
    resolved_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

class ModelMetrics(BaseModel):
    """Performance metrics for trained models"""
    model_name: str
    component: str
    version: str
    accuracy: float
    precision: float
    recall: float
    f1_score: float
    auc_roc: Optional[float] = None
    training_date: datetime
    training_samples: int
    test_samples: int
    feature_importance: Dict[str, float]

class AlertSettings(BaseModel):
    """User-configurable alert settings"""
    user_id: str
    component_alert_thresholds: Dict[str, float]  # component -> probability threshold
    email_notifications: bool = True
    sms_notifications: bool = False
    dashboard_notifications: bool = True
    auto_schedule_maintenance: bool = False
    maintenance_lead_time_days: int = 7
    created_at: datetime
    updated_at: datetime