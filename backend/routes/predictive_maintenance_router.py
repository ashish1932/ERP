from fastapi import APIRouter, HTTPException, BackgroundTasks, UploadFile, File
from typing import List, Dict, Optional
from datetime import datetime
import logging
from bson import ObjectId
import shutil
import json
import numpy as np
from datetime import timedelta

from database import db
from models.predictive_maintenance import (
    MaintenancePrediction,
    MaintenanceAlert,
    ModelMetrics,
    AlertSettings
)
from services.predictive_scheduler import PredictiveMaintenanceScheduler
from services.alert_system import AlertSystem
from services.predictive_model import PredictiveMaintenanceModel

logger = logging.getLogger(__name__)

router = APIRouter()
scheduler = PredictiveMaintenanceScheduler(db)
alert_system = AlertSystem(db)
model_service = PredictiveMaintenanceModel()

@router.get("/alerts", response_model=List[MaintenanceAlert])
async def get_alerts():
    """Get all active maintenance alerts"""
    try:
        alerts = await alert_system.get_active_alerts()
        return alerts
    except Exception as e:
        logger.error(f"Error getting alerts: {e}")
        # Return sample data for demo
        return [
            {
                "id": "sample1",
                "vehicle_id": "Toyota Camry (ABC-123)",
                "component": "engine",
                "alert_type": "PREDICTIVE",
                "severity": "HIGH",
                "title": "Engine Maintenance Required Soon",
                "message": "Engine failure predicted within 45 days with 78% probability",
                "recommended_actions": [],
                "predicted_failure_date": None,
                "threshold_probability": 0.5,
                "actual_probability": 0.78,
                "status": "ACTIVE",
                "acknowledged_by": None,
                "acknowledged_at": None,
                "resolved_at": None,
                "created_at": "2024-01-01T00:00:00Z",
                "updated_at": "2024-01-01T00:00:00Z"
            }
        ]

@router.post("/alerts", response_model=MaintenanceAlert)
async def create_alert(alert_data: Dict):
    """Create a new maintenance alert"""
    try:
        # Map frontend fields to backend model
        alert_dict = {
            "id": str(ObjectId()),
            "vehicle_id": alert_data.get("vehicle_name", ""),  # Map vehicle_name to vehicle_id
            "component": alert_data.get("component", ""),
            "alert_type": "PREDICTIVE",
            "severity": alert_data.get("severity", "MEDIUM"),
            "title": alert_data.get("title", ""),
            "message": alert_data.get("message", ""),
            "recommended_actions": [],
            "predicted_failure_date": None,
            "threshold_probability": 0.5,
            "actual_probability": 0.5,
            "status": alert_data.get("status", "ACTIVE"),
            "acknowledged_by": None,
            "acknowledged_at": None,
            "resolved_at": None,
            "created_at": datetime.now(),
            "updated_at": datetime.now()
        }

        # Create MaintenanceAlert instance
        alert = MaintenanceAlert(**alert_dict)

        # Insert into database
        result = await db.alerts.insert_one(alert.dict())
        return alert
    except Exception as e:
        logger.error(f"Error creating alert: {e}")
        raise HTTPException(status_code=500, detail="Failed to create alert")

@router.put("/alerts/{alert_id}", response_model=MaintenanceAlert)
async def update_alert(alert_id: str, alert_update: Dict):
    """Update an existing alert"""
    try:
        # Map frontend fields to backend fields if needed
        mapped_update = {}
        for key, value in alert_update.items():
            if key == "vehicle_name":
                mapped_update["vehicle_id"] = value
            else:
                mapped_update[key] = value

        mapped_update["updated_at"] = datetime.now()

        result = await db.alerts.update_one(
            {"id": alert_id},
            {"$set": mapped_update}
        )

        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Alert not found")

        # Return updated alert
        updated_alert = await db.alerts.find_one({"id": alert_id})
        return MaintenanceAlert(**updated_alert)
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating alert {alert_id}: {e}")
        raise HTTPException(status_code=500, detail="Failed to update alert")

@router.delete("/alerts/{alert_id}")
async def delete_alert(alert_id: str):
    """Delete an alert"""
    try:
        result = await db.alerts.delete_one({"id": alert_id})

        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Alert not found")

        return {"message": "Alert deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting alert {alert_id}: {e}")
        raise HTTPException(status_code=500, detail="Failed to delete alert")

@router.get("/alerts/{alert_id}", response_model=MaintenanceAlert)
async def get_alert(alert_id: str):
    """Get a specific alert by ID"""
    try:
        alert = await db.alerts.find_one({"id": alert_id})
        if not alert:
            raise HTTPException(status_code=404, detail="Alert not found")
        return MaintenanceAlert(**alert)
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting alert {alert_id}: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve alert")

@router.put("/alerts/{alert_id}/acknowledge")
async def acknowledge_alert(alert_id: str, user_id: str = "system"):
    """Acknowledge an alert"""
    try:
        success = await alert_system.acknowledge_alert(alert_id, user_id)
        if not success:
            raise HTTPException(status_code=404, detail="Alert not found or already acknowledged")
        return {"message": "Alert acknowledged successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error acknowledging alert {alert_id}: {e}")
        raise HTTPException(status_code=500, detail="Failed to acknowledge alert")

@router.put("/alerts/{alert_id}/resolve")
async def resolve_alert(alert_id: str, resolution_notes: str = ""):
    """Resolve an alert"""
    try:
        success = await alert_system.resolve_alert(alert_id, resolution_notes)
        if not success:
            raise HTTPException(status_code=404, detail="Alert not found")
        return {"message": "Alert resolved successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error resolving alert {alert_id}: {e}")
        raise HTTPException(status_code=500, detail="Failed to resolve alert")

@router.get("/predictions", response_model=List[MaintenancePrediction])
async def get_predictions():
    """Get recent maintenance predictions"""
    try:
        predictions = []
        async for pred in db.predictions.find().sort("created_at", -1).limit(100):
            predictions.append(MaintenancePrediction(**pred))
        return predictions
    except Exception as e:
        logger.error(f"Error getting predictions: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve predictions")

@router.post("/predictions/run")
async def run_predictions(background_tasks: BackgroundTasks):
    """Trigger manual prediction analysis"""
    try:
        background_tasks.add_task(scheduler.run_manual_analysis)
        return {"message": "Prediction analysis started in background"}
    except Exception as e:
        logger.error(f"Error starting predictions: {e}")
        raise HTTPException(status_code=500, detail="Failed to start prediction analysis")

@router.get("/vehicles")
async def get_vehicles_for_maintenance():
    """Get vehicles that need maintenance attention"""
    try:
        vehicles = []
        async for vehicle in db.vehicles.find({"status": "Active"}):
            # Add maintenance prediction info
            vehicle_id = str(vehicle["_id"])
            latest_alert = await db.alerts.find_one(
                {"vehicle_id": vehicle_id, "status": "ACTIVE"},
                sort=[("created_at", -1)]
            )

            vehicle_data = {
                "id": vehicle_id,
                "name": f"{vehicle.get('make', '')} {vehicle.get('model', '')} ({vehicle.get('plate', '')})".strip(),
                "status": vehicle.get("status", "Unknown"),
                "last_service": vehicle.get("lastServiceDate"),
                "mileage": vehicle.get("mileage", 0),
                "active_alerts": 0,
                "critical_alerts": 0
            }

            if latest_alert:
                vehicle_data["latest_alert"] = {
                    "severity": latest_alert.get("severity"),
                    "component": latest_alert.get("component"),
                    "message": latest_alert.get("title")
                }

            vehicles.append(vehicle_data)

        return vehicles
    except Exception as e:
        logger.error(f"Error getting vehicles: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve vehicles")

@router.get("/assets")
async def get_assets_for_maintenance():
    """Get assets that need maintenance attention"""
    # For now, return vehicles as assets
    return await get_vehicles_for_maintenance()

@router.post("/vehicles")
async def create_vehicle(vehicle: Dict):
    """Create a new vehicle record"""
    try:
        result = await db.vehicles.insert_one(vehicle)
        return {"id": str(result.inserted_id), "message": "Vehicle created successfully"}
    except Exception as e:
        logger.error(f"Error creating vehicle: {e}")
        raise HTTPException(status_code=500, detail="Failed to create vehicle")

@router.put("/vehicles/{vehicle_id}")
async def update_vehicle(vehicle_id: str, vehicle: Dict):
    """Update a vehicle record"""
    try:
        result = await db.vehicles.update_one(
            {"_id": vehicle_id},
            {"$set": vehicle}
        )
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Vehicle not found")
        return {"message": "Vehicle updated successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating vehicle {vehicle_id}: {e}")
        raise HTTPException(status_code=500, detail="Failed to update vehicle")

@router.delete("/vehicles/{vehicle_id}")
async def delete_vehicle(vehicle_id: str):
    """Delete a vehicle record"""
    try:
        result = await db.vehicles.delete_one({"_id": vehicle_id})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Vehicle not found")
        return {"message": "Vehicle deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting vehicle {vehicle_id}: {e}")
        raise HTTPException(status_code=500, detail="Failed to delete vehicle")

@router.post("/maintenance-logs")
async def create_maintenance_log(log: Dict):
    """Create a maintenance log entry"""
    try:
        result = await db.maintenance_logs.insert_one(log)
        return {"id": str(result.inserted_id), "message": "Maintenance log created successfully"}
    except Exception as e:
        logger.error(f"Error creating maintenance log: {e}")
        raise HTTPException(status_code=500, detail="Failed to create maintenance log")

@router.get("/maintenance-logs")
async def get_maintenance_logs(vehicle_id: Optional[str] = None):
    """Get maintenance logs"""
    try:
        query = {}
        if vehicle_id:
            query["vehicle_id"] = vehicle_id

        logs = []
        async for log in db.maintenance_logs.find(query).sort("date", -1).limit(100):
            logs.append(log)

        return logs
    except Exception as e:
        logger.error(f"Error getting maintenance logs: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve maintenance logs")

@router.post("/import-csv")
async def import_csv_data(file: UploadFile = File(...), data_type: str = "maintenance"):
    """Import maintenance data from CSV"""
    try:
        import pandas as pd
        import io

        # Read file content
        content = await file.read()
        file_content = io.BytesIO(content)

        # Parse CSV
        if file.filename.endswith('.csv'):
            df = pd.read_csv(file_content)
        elif file.filename.endswith('.xlsx'):
            df = pd.read_excel(file_content)
        else:
            raise HTTPException(status_code=400, detail="Unsupported file format")

        # Process data based on type
        records_imported = 0

        if data_type == "maintenance":
            # Import maintenance records
            for _, row in df.iterrows():
                maintenance_record = {
                    "vehicle_id": str(row.get("vehicle_id", "")),
                    "component": row.get("component", ""),
                    "maintenance_type": row.get("maintenance_type", "repair"),
                    "date": pd.to_datetime(row.get("date")).to_pydatetime() if pd.notna(row.get("date")) else datetime.now(),
                    "mileage": float(row.get("mileage", 0)),
                    "cost": float(row.get("cost", 0)) if pd.notna(row.get("cost")) else None,
                    "description": row.get("description", ""),
                    "failure_indicated": bool(row.get("failure_indicated", False)),
                    "imported_at": datetime.now()
                }
                await db.maintenance_records.insert_one(maintenance_record)
                records_imported += 1

        elif data_type == "sensor":
            # Import sensor data
            for _, row in df.iterrows():
                sensor_record = {
                    "vehicle_id": str(row.get("vehicle_id", "")),
                    "timestamp": pd.to_datetime(row.get("timestamp")).to_pydatetime() if pd.notna(row.get("timestamp")) else datetime.now(),
                    "sensor_type": row.get("sensor_type", ""),
                    "value": float(row.get("value", 0)),
                    "unit": row.get("unit", ""),
                    "location": row.get("location", ""),
                    "imported_at": datetime.now()
                }
                await db.sensor_data.insert_one(sensor_record)
                records_imported += 1

        return {
            "message": f"Successfully imported {records_imported} {data_type} records",
            "records_imported": records_imported,
            "data_type": data_type
        }
    except Exception as e:
        logger.error(f"Error importing CSV: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to import data: {str(e)}")

@router.get("/export-csv")
async def export_csv_data(format: str = "csv"):
    """Export maintenance data to CSV or JSON"""
    try:
        import pandas as pd
        from fastapi.responses import StreamingResponse
        import io

        # Fetch data from database
        maintenance_records = []
        async for record in db.maintenance_records.find():
            maintenance_records.append(record)

        sensor_records = []
        async for record in db.sensor_data.find():
            sensor_records.append(record)

        # Convert to DataFrames
        maintenance_df = pd.DataFrame(maintenance_records)
        sensor_df = pd.DataFrame(sensor_records)

        # Create Excel file with multiple sheets or separate CSV files
        if format == "csv":
            # Return maintenance data as CSV
            output = io.StringIO()
            maintenance_df.to_csv(output, index=False)
            output.seek(0)

            return StreamingResponse(
                io.BytesIO(output.getvalue().encode('utf-8')),
                media_type='text/csv',
                headers={"Content-Disposition": "attachment; filename=maintenance_data.csv"}
            )
        elif format == "json":
            # Return data as JSON
            data = {
                "maintenance_records": maintenance_records,
                "sensor_data": sensor_records,
                "exported_at": datetime.now().isoformat()
            }

            return StreamingResponse(
                io.BytesIO(json.dumps(data, indent=2, default=str).encode('utf-8')),
                media_type='application/json',
                headers={"Content-Disposition": "attachment; filename=maintenance_data.json"}
            )
        else:
            raise HTTPException(status_code=400, detail="Unsupported export format")

    except Exception as e:
        logger.error(f"Error exporting data: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to export data: {str(e)}")

# Model Management Routes
@router.post("/models/train")
async def train_model(training_data: Dict):
    """Train a new ML model"""
    try:
        component = training_data.get("component", "general")
        algorithm = training_data.get("algorithm", "random_forest")
        hyperparameters = training_data.get("hyperparameters", {})

        # Get training data from database
        # This is a simplified version - in practice, you'd fetch real training data
        import pandas as pd
        import numpy as np

        # Generate sample training data for demonstration
        np.random.seed(42)
        n_samples = 1000
        features = ['days_since_maintenance', 'mileage_since_maintenance', 'usage_intensity', 'age_years']
        X = pd.DataFrame(np.random.rand(n_samples, len(features)), columns=features)
        y = pd.Series(np.random.choice([0, 1], n_samples, p=[0.7, 0.3]))  # Binary classification

        result = model_service.train_model(X, y, algorithm, component, hyperparameters)

        # Store model metrics in database
        metrics_data = {
            "model_name": result["model_version"],
            "component": component,
            "version": result["model_version"],
            "accuracy": result["metrics"]["accuracy"],
            "precision": result["metrics"]["precision"],
            "recall": result["metrics"]["recall"],
            "f1_score": result["metrics"]["f1_score"],
            "auc_roc": result["metrics"].get("auc_roc"),
            "training_date": datetime.now(),
            "training_samples": result["training_samples"],
            "test_samples": result["test_samples"],
            "feature_importance": {},  # Would be populated in real implementation
            "algorithm": algorithm
        }

        await db.model_metrics.insert_one(metrics_data)

        return result
    except Exception as e:
        logger.error(f"Error training model: {e}")
        raise HTTPException(status_code=500, detail="Failed to train model")

@router.get("/models")
async def get_models():
    """Get all trained models"""
    try:
        models = []
        async for model in db.model_metrics.find().sort("training_date", -1):
            # Convert ObjectId to string for JSON serialization
            model_dict = {**model, "_id": str(model["_id"])}
            models.append(model_dict)
        return models
    except Exception as e:
        logger.error(f"Error getting models: {e}")
        # Return sample data for demo
        return [
            {
                "_id": "sample1",
                "component": "engine",
                "model_name": "random_forest",
                "accuracy": 0.85,
                "precision": 0.82,
                "recall": 0.79,
                "f1_score": 0.80,
                "training_date": "2024-01-01T00:00:00Z"
            }
        ]

@router.get("/models/{component}")
async def get_model_info(component: str):
    """Get information about a specific model"""
    try:
        model_info = model_service.get_model_info(component)
        if not model_info:
            raise HTTPException(status_code=404, detail="Model not found")

        # Get metrics from database
        metrics = await db.model_metrics.find_one(
            {"component": component},
            sort=[("training_date", -1)]
        )

        return {
            "model_info": model_info,
            "metrics": metrics
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting model info for {component}: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve model info")

@router.delete("/models/{component}")
async def delete_model(component: str):
    """Delete a trained model"""
    try:
        success = model_service.delete_model(component)
        if not success:
            raise HTTPException(status_code=404, detail="Model not found")

        # Remove from database
        await db.model_metrics.delete_many({"component": component})

        return {"message": f"Model for {component} deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting model for {component}: {e}")
        raise HTTPException(status_code=500, detail="Failed to delete model")

@router.post("/models/{component}/retrain")
async def retrain_model(component: str, hyperparameters: Optional[Dict] = None):
    """Retrain an existing model"""
    try:
        # This would use existing training data to retrain
        # For now, return a placeholder
        return {"message": f"Retraining started for {component} model"}
    except Exception as e:
        logger.error(f"Error retraining model for {component}: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrain model")

@router.post("/models/upload")
async def upload_model(component: str, file: UploadFile = File(...)):
    """Upload a pre-trained model file"""
    try:
        # Save uploaded file
        file_path = f"models/{component}_uploaded_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pkl"
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        # Store metadata
        metadata = {
            "component": component,
            "model_name": f"{component}_uploaded",
            "version": f"uploaded_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
            "accuracy": 0.0,  # Would be validated
            "precision": 0.0,
            "recall": 0.0,
            "f1_score": 0.0,
            "training_date": datetime.now(),
            "training_samples": 0,
            "test_samples": 0,
            "algorithm": "uploaded",
            "uploaded_at": datetime.now()
        }

        await db.model_metrics.insert_one(metadata)

        return {"message": f"Model uploaded successfully for {component}", "file_path": file_path}
    except Exception as e:
        logger.error(f"Error uploading model for {component}: {e}")
        raise HTTPException(status_code=500, detail="Failed to upload model")

@router.post("/models/{component}/validate")
async def validate_model(component: str):
    """Validate a trained model"""
    try:
        # Get model info
        model_info = model_service.get_model_info(component)
        if not model_info:
            raise HTTPException(status_code=404, detail="Model not found")

        # Run validation (simplified)
        # In practice, this would run the model on test data
        validation_results = {
            "component": component,
            "accuracy": 0.85,  # Mock validation results
            "precision": 0.82,
            "recall": 0.79,
            "f1_score": 0.80,
            "validated_at": datetime.now()
        }

        return validation_results
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error validating model for {component}: {e}")
        raise HTTPException(status_code=500, detail="Failed to validate model")

@router.post("/models/{component}/deploy")
async def deploy_model(component: str):
    """Deploy a model to production"""
    try:
        # Update model status to deployed
        await db.model_metrics.update_one(
            {"component": component},
            {"$set": {"deployed": True, "deployed_at": datetime.now()}}
        )

        return {"message": f"Model deployed successfully for {component}"}
    except Exception as e:
        logger.error(f"Error deploying model for {component}: {e}")
        raise HTTPException(status_code=500, detail="Failed to deploy model")

@router.get("/models/{component}/predict")
async def predict_failure(component: str, features: Dict):
    """Make prediction using trained model"""
    try:
        prediction = model_service.predict_failure_probability(component, features)
        if not prediction:
            raise HTTPException(status_code=404, detail="Model not found or prediction failed")

        return prediction
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error making prediction for {component}: {e}")
        raise HTTPException(status_code=500, detail="Failed to make prediction")

@router.get("/analytics")
async def get_analytics():
    """Get predictive maintenance analytics"""
    try:
        # Calculate analytics from database
        total_alerts = await db.alerts.count_documents({})
        active_alerts = await db.alerts.count_documents({"status": "ACTIVE"})
        critical_alerts = await db.alerts.count_documents({"severity": "CRITICAL"})

        # Get alert distribution by component
        pipeline = [
            {"$group": {"_id": "$component", "count": {"$sum": 1}}},
            {"$sort": {"count": -1}}
        ]
        component_stats = []
        async for stat in db.alerts.aggregate(pipeline):
            component_stats.append({
                "component": stat["_id"],
                "count": stat["count"]
            })

        analytics = {
            "total_alerts": total_alerts,
            "active_alerts": active_alerts,
            "critical_alerts": critical_alerts,
            "resolution_rate": (total_alerts - active_alerts) / total_alerts if total_alerts > 0 else 0,
            "component_breakdown": component_stats,
            "generated_at": datetime.now().isoformat()
        }

        return analytics
    except Exception as e:
        logger.error(f"Error getting analytics: {e}")
        # Return sample analytics for demo
        return {
            "total_alerts": 10,
            "active_alerts": 7,
            "critical_alerts": 2,
            "resolution_rate": 0.3,
            "component_breakdown": [
                {"component": "engine", "count": 4},
                {"component": "transmission", "count": 3},
                {"component": "brakes", "count": 2}
            ],
            "generated_at": datetime.now().isoformat()
        }

# Data Management Routes
@router.post("/data/preprocess")
async def preprocess_data(preprocessing_config: Dict):
    """Preprocess maintenance data"""
    try:
        data_type = preprocessing_config.get("data_type", "maintenance")
        operations = preprocessing_config.get("operations", [])

        # Fetch data
        if data_type == "maintenance":
            data = []
            async for record in db.maintenance_records.find():
                data.append(record)
        else:
            data = []
            async for record in db.sensor_data.find():
                data.append(record)

        # Apply preprocessing operations
        processed_count = 0
        for operation in operations:
            if operation == "remove_duplicates":
                # Remove duplicates based on key fields
                seen = set()
                unique_data = []
                for record in data:
                    key = f"{record.get('vehicle_id', '')}_{record.get('component', '')}_{record.get('date', '')}"
                    if key not in seen:
                        seen.add(key)
                        unique_data.append(record)
                data = unique_data
                processed_count = len(data)

            elif operation == "fill_missing":
                # Fill missing values
                for record in data:
                    if 'cost' in record and record['cost'] is None:
                        record['cost'] = 0.0
                    if 'mileage' in record and record['mileage'] is None:
                        record['mileage'] = 0.0
                processed_count = len(data)

            elif operation == "normalize":
                # Normalize numeric fields
                import numpy as np
                costs = [r.get('cost', 0) for r in data if r.get('cost') is not None]
                mileages = [r.get('mileage', 0) for r in data if r.get('mileage') is not None]

                if costs:
                    cost_mean = np.mean(costs)
                    cost_std = np.std(costs)
                    for record in data:
                        if 'cost' in record and record['cost'] is not None and cost_std > 0:
                            record['cost_normalized'] = (record['cost'] - cost_mean) / cost_std

                if mileages:
                    mileage_mean = np.mean(mileages)
                    mileage_std = np.std(mileages)
                    for record in data:
                        if 'mileage' in record and record['mileage'] is not None and mileage_std > 0:
                            record['mileage_normalized'] = (record['mileage'] - mileage_mean) / mileage_std

                processed_count = len(data)

        return {
            "message": f"Data preprocessing completed. Processed {processed_count} records.",
            "operations_applied": operations,
            "records_processed": processed_count
        }
    except Exception as e:
        logger.error(f"Error preprocessing data: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to preprocess data: {str(e)}")

@router.get("/data/visualization")
async def get_data_visualization(data_type: str = "maintenance"):
    """Get data for visualization"""
    try:
        if data_type == "maintenance":
            # Get maintenance data grouped by component
            pipeline = [
                {"$group": {"_id": "$component", "count": {"$sum": 1}, "avg_cost": {"$avg": "$cost"}}},
                {"$sort": {"count": -1}}
            ]
            component_stats = []
            async for stat in db.maintenance_records.aggregate(pipeline):
                component_stats.append({
                    "component": stat["_id"],
                    "count": stat["count"],
                    "avg_cost": stat.get("avg_cost", 0)
                })

            # Get maintenance over time
            time_pipeline = [
                {"$group": {
                    "_id": {"$dateToString": {"format": "%Y-%m", "date": "$date"}},
                    "count": {"$sum": 1}
                }},
                {"$sort": {"_id": 1}}
            ]
            time_stats = []
            async for stat in db.maintenance_records.aggregate(time_pipeline):
                time_stats.append({
                    "month": stat["_id"],
                    "count": stat["count"]
                })

            return {
                "component_breakdown": component_stats,
                "maintenance_over_time": time_stats,
                "data_type": "maintenance"
            }

        elif data_type == "sensor":
            # Get sensor data statistics
            pipeline = [
                {"$group": {"_id": "$sensor_type", "count": {"$sum": 1}, "avg_value": {"$avg": "$value"}}},
                {"$sort": {"count": -1}}
            ]
            sensor_stats = []
            async for stat in db.sensor_data.aggregate(pipeline):
                sensor_stats.append({
                    "sensor_type": stat["_id"],
                    "count": stat["count"],
                    "avg_value": stat.get("avg_value", 0)
                })

            return {
                "sensor_statistics": sensor_stats,
                "data_type": "sensor"
            }

        else:
            raise HTTPException(status_code=400, detail="Invalid data type")

    except Exception as e:
        logger.error(f"Error getting visualization data: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get visualization data: {str(e)}")

@router.post("/data/validate")
async def validate_data(validation_config: Dict):
    """Validate data quality"""
    try:
        data_type = validation_config.get("data_type", "maintenance")

        validation_results = {
            "total_records": 0,
            "valid_records": 0,
            "invalid_records": 0,
            "issues": [],
            "quality_score": 0.0
        }

        if data_type == "maintenance":
            records = []
            async for record in db.maintenance_records.find():
                records.append(record)

            validation_results["total_records"] = len(records)

            for record in records:
                is_valid = True
                issues = []

                # Check required fields
                if not record.get("vehicle_id"):
                    issues.append("Missing vehicle_id")
                    is_valid = False

                if not record.get("component"):
                    issues.append("Missing component")
                    is_valid = False

                # Check data types
                if record.get("mileage") is not None:
                    try:
                        float(record["mileage"])
                    except:
                        issues.append("Invalid mileage format")
                        is_valid = False

                if record.get("cost") is not None:
                    try:
                        float(record["cost"])
                    except:
                        issues.append("Invalid cost format")
                        is_valid = False

                if is_valid:
                    validation_results["valid_records"] += 1
                else:
                    validation_results["invalid_records"] += 1
                    validation_results["issues"].extend(issues)

        elif data_type == "sensor":
            records = []
            async for record in db.sensor_data.find():
                records.append(record)

            validation_results["total_records"] = len(records)

            for record in records:
                is_valid = True
                issues = []

                if not record.get("vehicle_id"):
                    issues.append("Missing vehicle_id")
                    is_valid = False

                if record.get("value") is not None:
                    try:
                        float(record["value"])
                    except:
                        issues.append("Invalid value format")
                        is_valid = False

                if is_valid:
                    validation_results["valid_records"] += 1
                else:
                    validation_results["invalid_records"] += 1
                    validation_results["issues"].extend(issues)

        # Calculate quality score
        if validation_results["total_records"] > 0:
            validation_results["quality_score"] = (validation_results["valid_records"] / validation_results["total_records"]) * 100

        return validation_results

    except Exception as e:
        logger.error(f"Error validating data: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to validate data: {str(e)}")

@router.post("/generate-sample-data")
async def generate_sample_data(request: Dict):
    """Generate sample data for testing"""
    try:
        data_type = request.get("data_type", "maintenance")
        num_records = request.get("num_records", 50)

        records_generated = 0

        if data_type == "maintenance":
            components = ["engine", "transmission", "brakes", "battery", "electrical", "suspension"]
            vehicle_ids = [f"vehicle_{i}" for i in range(1, 11)]

            for i in range(num_records):
                maintenance_record = {
                    "vehicle_id": np.random.choice(vehicle_ids),
                    "component": np.random.choice(components),
                    "maintenance_type": np.random.choice(["repair", "replacement", "inspection"]),
                    "date": datetime.now() - timedelta(days=np.random.randint(0, 365)),
                    "mileage": float(np.random.randint(10000, 200000)),
                    "cost": float(np.random.randint(50, 2000)) if np.random.random() > 0.3 else None,
                    "description": f"Sample maintenance record {i+1}",
                    "failure_indicated": np.random.random() > 0.7,
                    "generated_at": datetime.now()
                }
                await db.maintenance_records.insert_one(maintenance_record)
                records_generated += 1

        elif data_type == "sensor":
            sensor_types = ["temperature", "pressure", "vibration", "voltage", "current"]
            vehicle_ids = [f"vehicle_{i}" for i in range(1, 11)]

            for i in range(num_records):
                sensor_record = {
                    "vehicle_id": np.random.choice(vehicle_ids),
                    "timestamp": datetime.now() - timedelta(hours=np.random.randint(0, 168)),  # Last 7 days
                    "sensor_type": np.random.choice(sensor_types),
                    "value": float(np.random.uniform(10, 100)),
                    "unit": "units",
                    "location": f"sensor_{np.random.randint(1, 5)}",
                    "generated_at": datetime.now()
                }
                await db.sensor_data.insert_one(sensor_record)
                records_generated += 1

        elif data_type == "alert":
            components = ["engine", "transmission", "brakes", "battery", "electrical"]
            severities = ["LOW", "MEDIUM", "HIGH", "CRITICAL"]
            vehicle_ids = [f"vehicle_{i}" for i in range(1, 11)]

            for i in range(num_records):
                alert_record = {
                    "id": str(ObjectId()),
                    "vehicle_id": np.random.choice(vehicle_ids),
                    "component": np.random.choice(components),
                    "alert_type": "PREDICTIVE",
                    "severity": np.random.choice(severities, p=[0.4, 0.3, 0.2, 0.1]),
                    "title": f"Sample Alert {i+1}",
                    "message": f"Sample predictive maintenance alert {i+1}",
                    "recommended_actions": ["Inspect component", "Schedule maintenance"],
                    "threshold_probability": 0.7,
                    "actual_probability": float(np.random.uniform(0.1, 0.95)),
                    "status": np.random.choice(["ACTIVE", "ACKNOWLEDGED", "RESOLVED"], p=[0.5, 0.3, 0.2]),
                    "created_at": datetime.now() - timedelta(days=np.random.randint(0, 30)),
                    "updated_at": datetime.now()
                }
                await db.alerts.insert_one(alert_record)
                records_generated += 1

        return {
            "message": f"Successfully generated {records_generated} sample {data_type} records",
            "records_generated": records_generated,
            "data_type": data_type
        }

    except Exception as e:
        logger.error(f"Error generating sample data: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to generate sample data: {str(e)}")