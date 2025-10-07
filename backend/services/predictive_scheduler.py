import logging
import os
from datetime import datetime, timedelta
from typing import Dict, List, Optional
import asyncio
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.interval import IntervalTrigger
from apscheduler.triggers.cron import CronTrigger

from .data_preprocessing import MaintenanceDataPreprocessor
from .predictive_model import PredictiveMaintenanceModel
from .alert_system import AlertSystem

logger = logging.getLogger(__name__)

class PredictiveMaintenanceScheduler:
    """Scheduler for running predictive maintenance analysis periodically"""

    def __init__(self, db, scheduler: Optional[AsyncIOScheduler] = None):
        self.db = db
        self.scheduler = scheduler or AsyncIOScheduler()

        # Initialize services
        self.data_processor = MaintenanceDataPreprocessor()
        self.model_service = PredictiveMaintenanceModel()
        self.alert_service = AlertSystem(db)

        # Configuration
        self.prediction_interval_hours = int(os.getenv('PREDICTION_INTERVAL_HOURS', '24'))  # Daily by default
        self.alert_check_interval_minutes = int(os.getenv('ALERT_CHECK_INTERVAL_MINUTES', '60'))  # Hourly
        self.data_refresh_interval_days = int(os.getenv('DATA_REFRESH_INTERVAL_DAYS', '7'))  # Weekly

        # Track last run times
        self.last_prediction_run = None
        self.last_data_refresh = None

    def start_scheduler(self):
        """Start the predictive maintenance scheduler"""
        logger.info("Starting Predictive Maintenance Scheduler")

        # Schedule prediction analysis (daily by default)
        self.scheduler.add_job(
            self.run_predictive_analysis,
            trigger=IntervalTrigger(hours=self.prediction_interval_hours),
            id='predictive_analysis',
            name='Predictive Maintenance Analysis',
            replace_existing=True
        )

        # Schedule alert checking (hourly)
        self.scheduler.add_job(
            self.check_and_send_alerts,
            trigger=IntervalTrigger(minutes=self.alert_check_interval_minutes),
            id='alert_check',
            name='Alert Status Check',
            replace_existing=True
        )

        # Schedule data refresh (weekly)
        self.scheduler.add_job(
            self.refresh_training_data,
            trigger=CronTrigger(day_of_week='mon', hour=2),  # Every Monday at 2 AM
            id='data_refresh',
            name='Training Data Refresh',
            replace_existing=True
        )

        # Schedule maintenance cleanup (daily)
        self.scheduler.add_job(
            self.maintenance_cleanup,
            trigger=CronTrigger(hour=1),  # Daily at 1 AM
            id='maintenance_cleanup',
            name='Maintenance Cleanup',
            replace_existing=True
        )

        logger.info("Predictive Maintenance Scheduler started successfully")

    def stop_scheduler(self):
        """Stop the scheduler"""
        if self.scheduler.running:
            self.scheduler.shutdown()
            logger.info("Predictive Maintenance Scheduler stopped")

    async def run_predictive_analysis(self):
        """Run complete predictive maintenance analysis"""
        try:
            logger.info("Starting predictive maintenance analysis")

            start_time = datetime.now()

            # Get all active vehicles
            vehicles = await self._get_active_vehicles()
            if not vehicles:
                logger.warning("No active vehicles found for analysis")
                return

            total_predictions = 0
            alerts_generated = 0

            for vehicle in vehicles:
                try:
                    vehicle_id = str(vehicle['_id'])

                    # Generate predictions for this vehicle
                    predictions = await self._generate_vehicle_predictions(vehicle_id, vehicle)

                    if predictions:
                        total_predictions += len(predictions)

                        # Generate alerts based on predictions
                        alerts = await self._generate_alerts_from_predictions(vehicle_id, predictions, vehicle)
                        alerts_generated += len(alerts)

                except Exception as e:
                    logger.error(f"Error processing vehicle {vehicle.get('_id')}: {e}")
                    continue

            duration = (datetime.now() - start_time).total_seconds()

            logger.info(f"Completed predictive analysis: {total_predictions} predictions, {alerts_generated} alerts generated in {duration:.2f}s")

            self.last_prediction_run = datetime.now()

        except Exception as e:
            logger.error(f"Error in predictive analysis: {e}")

    async def _get_active_vehicles(self) -> List[Dict]:
        """Get all active vehicles from database"""
        try:
            vehicles = []
            async for vehicle in self.db.vehicles.find({"status": "Active"}):
                vehicles.append(vehicle)
            return vehicles
        except Exception as e:
            logger.error(f"Error getting active vehicles: {e}")
            return []

    async def _generate_vehicle_predictions(self, vehicle_id: str, vehicle: Dict) -> Dict:
        """Generate predictions for a specific vehicle"""
        predictions = {}

        # Load maintenance data for this vehicle
        maintenance_data = await self._get_vehicle_maintenance_data(vehicle_id)

        if maintenance_data.empty:
            logger.debug(f"No maintenance data available for vehicle {vehicle_id}")
            return predictions

        # Define components to predict
        components = ['engine', 'transmission', 'brakes', 'tires', 'electrical', 'suspension']

        for component in components:
            try:
                # Extract features for this component
                features = self._extract_vehicle_features(vehicle_id, component, maintenance_data, vehicle)

                if features:
                    # Make prediction
                    prediction = self.model_service.predict_failure_probability(component, features)

                    if prediction:
                        predictions[component] = prediction

            except Exception as e:
                logger.error(f"Error predicting {component} for vehicle {vehicle_id}: {e}")
                continue

        return predictions

    async def _get_vehicle_maintenance_data(self, vehicle_id: str):
        """Get maintenance data for a specific vehicle"""
        try:
            # Try to load from processed data first
            processed_file = f"vehicle_{vehicle_id}_maintenance.csv"
            if (self.data_processor.data_dir / processed_file).exists():
                return self.data_processor.load_processed_data(processed_file)

            # Otherwise, extract from database
            maintenance_records = []
            vehicle = await self.db.vehicles.find_one({"_id": vehicle_id})

            if vehicle and 'maintenanceLogs' in vehicle:
                for log in vehicle['maintenanceLogs']:
                    record = {
                        'vehicle_id': vehicle_id,
                        'component': self._infer_component_from_log(log),
                        'maintenance_type': log.get('type', 'repair'),
                        'date': log.get('timestamp'),
                        'mileage': log.get('mileage', 0),
                        'cost': log.get('cost', 0),
                        'description': log.get('description', ''),
                        'failure_indicated': self._is_failure_repair(log.get('type', ''))
                    }
                    maintenance_records.append(record)

            import pandas as pd
            df = pd.DataFrame(maintenance_records)

            if not df.empty:
                df['date'] = pd.to_datetime(df['date'], errors='coerce')
                df = df.dropna(subset=['date'])

            return df

        except Exception as e:
            logger.error(f"Error getting maintenance data for {vehicle_id}: {e}")
            return pd.DataFrame()

    def _infer_component_from_log(self, log: Dict) -> str:
        """Infer component from maintenance log"""
        maintenance_type = log.get('type', '').lower()
        description = log.get('description', '').lower()

        # Simple keyword matching
        component_keywords = {
            'engine': ['engine', 'motor', 'cylinder', 'piston', 'valve'],
            'transmission': ['transmission', 'gear', 'clutch'],
            'brakes': ['brake', 'rotor', 'pad', 'caliper'],
            'tires': ['tire', 'wheel'],
            'electrical': ['battery', 'alternator', 'electrical', 'light'],
            'suspension': ['shock', 'strut', 'suspension']
        }

        for component, keywords in component_keywords.items():
            if any(keyword in maintenance_type or keyword in description for keyword in keywords):
                return component

        return 'other'

    def _is_failure_repair(self, maintenance_type: str) -> bool:
        """Determine if maintenance was due to failure"""
        failure_keywords = ['repair', 'replace', 'fix', 'broken', 'failed', 'emergency']
        return any(keyword in maintenance_type.lower() for keyword in failure_keywords)

    def _extract_vehicle_features(self, vehicle_id: str, component: str,
                                maintenance_df, vehicle: Dict) -> Optional[Dict]:
        """Extract features for prediction"""
        try:
            # Filter data for this component
            component_data = maintenance_df[maintenance_df['component'] == component]

            if component_data.empty:
                # Use general vehicle data if no component-specific data
                component_data = maintenance_df

            if component_data.empty:
                return None

            current_date = datetime.now()
            current_mileage = vehicle.get('mileage', 0)

            # Calculate features
            last_maintenance = component_data['date'].max() if not component_data.empty else current_date - timedelta(days=365)
            days_since_last_maintenance = (current_date - last_maintenance).days

            last_mileage = component_data['mileage'].max() if not component_data.empty else 0
            mileage_since_last_maintenance = current_mileage - last_mileage

            maintenance_count = len(component_data)
            failure_count = component_data['failure_indicated'].sum()

            # Vehicle age
            vehicle_age_days = 365  # Default
            if vehicle.get('purchaseDate'):
                try:
                    purchase_date = pd.to_datetime(vehicle['purchaseDate'])
                    vehicle_age_days = (current_date - purchase_date).days
                except:
                    pass

            features = {
                'days_since_last_maintenance': max(days_since_last_maintenance, 0),
                'mileage_since_last_maintenance': max(mileage_since_last_maintenance, 0),
                'total_maintenance_count': maintenance_count,
                'failure_history_count': failure_count,
                'vehicle_age_days': vehicle_age_days,
                'current_mileage': current_mileage
            }

            return features

        except Exception as e:
            logger.error(f"Error extracting features for {vehicle_id} {component}: {e}")
            return None

    async def _generate_alerts_from_predictions(self, vehicle_id: str,
                                              predictions: Dict, vehicle: Dict) -> List[Dict]:
        """Generate alerts based on predictions"""
        alerts = []

        for component, prediction in predictions.items():
            try:
                alert = await self.alert_service.generate_alert(
                    vehicle_id=vehicle_id,
                    component=component,
                    prediction=prediction,
                    vehicle_info=vehicle
                )

                if alert:
                    alerts.append(alert)

            except Exception as e:
                logger.error(f"Error generating alert for {vehicle_id} {component}: {e}")
                continue

        return alerts

    async def check_and_send_alerts(self):
        """Check for pending alerts and ensure they are sent"""
        try:
            logger.info("Checking alert status")

            # Get active alerts that haven't been sent
            active_alerts = await self.alert_service.get_active_alerts()

            for alert in active_alerts:
                # Check if alert needs follow-up (e.g., not acknowledged within time limit)
                if self._alert_needs_followup(alert):
                    await self._send_followup_alert(alert)

            logger.info(f"Checked {len(active_alerts)} active alerts")

        except Exception as e:
            logger.error(f"Error checking alerts: {e}")

    def _alert_needs_followup(self, alert: Dict) -> bool:
        """Check if an alert needs follow-up"""
        created_at = alert.get('created_at')
        severity = alert.get('severity', 'LOW')

        if not created_at:
            return False

        hours_since_creation = (datetime.now() - created_at).total_seconds() / 3600

        # Follow-up thresholds based on severity
        followup_thresholds = {
            'CRITICAL': 2,  # 2 hours
            'HIGH': 12,     # 12 hours
            'MEDIUM': 48,   # 2 days
            'LOW': 168      # 1 week
        }

        threshold = followup_thresholds.get(severity, 168)
        return hours_since_creation > threshold and alert.get('status') == 'ACTIVE'

    async def _send_followup_alert(self, alert: Dict):
        """Send follow-up alert for unacknowledged alerts"""
        try:
            # Create follow-up alert
            followup_alert = alert.copy()
            followup_alert['title'] = f"FOLLOW-UP: {alert['title']}"
            followup_alert['message'] = f"This is a follow-up alert. Original alert: {alert['message']}"
            followup_alert['id'] = f"followup_{alert['id']}_{datetime.now().strftime('%Y%m%d_%H%M%S')}"

            await self.alert_service._send_notifications(followup_alert)
            logger.info(f"Sent follow-up alert for {alert['id']}")

        except Exception as e:
            logger.error(f"Error sending follow-up alert: {e}")

    async def refresh_training_data(self):
        """Refresh training data from database"""
        try:
            logger.info("Refreshing training data")

            # Load latest maintenance data
            maintenance_df = await self.data_processor.load_maintenance_data_from_db(self.db)

            if not maintenance_df.empty:
                # Save processed data
                self.data_processor.save_processed_data(maintenance_df, "latest_maintenance_data.csv")

                # Retrain models with new data
                await self._retrain_models(maintenance_df)

                logger.info(f"Refreshed training data: {len(maintenance_df)} records")
                self.last_data_refresh = datetime.now()

        except Exception as e:
            logger.error(f"Error refreshing training data: {e}")

    async def _retrain_models(self, maintenance_df):
        """Retrain models with new data"""
        try:
            # Prepare training data
            X, y = self.data_processor.prepare_training_data(maintenance_df)

            if len(X) > 10:  # Minimum training samples
                components = maintenance_df['component'].unique()

                for component in components:
                    try:
                        # Filter data for this component
                        component_mask = maintenance_df['component'] == component
                        if component_mask.sum() < 5:  # Skip if too few samples
                            continue

                        X_component = X[component_mask]
                        y_component = y[component_mask]

                        # Retrain model
                        result = self.model_service.train_model(
                            X_component, y_component,
                            algorithm='random_forest',
                            component=component
                        )

                        logger.info(f"Retrained model for {component}: {result['metrics']}")

                    except Exception as e:
                        logger.error(f"Error retraining {component} model: {e}")
                        continue

        except Exception as e:
            logger.error(f"Error in model retraining: {e}")

    async def maintenance_cleanup(self):
        """Perform maintenance cleanup tasks"""
        try:
            logger.info("Running maintenance cleanup")

            # Clean up old alerts
            await self.alert_service.cleanup_old_alerts(days_to_keep=90)

            # Clean up old prediction data (optional)
            # Could archive old predictions to save space

            logger.info("Maintenance cleanup completed")

        except Exception as e:
            logger.error(f"Error in maintenance cleanup: {e}")

    async def run_manual_analysis(self, vehicle_ids: Optional[List[str]] = None):
        """Run analysis manually for specific vehicles or all vehicles"""
        logger.info("Running manual predictive analysis")

        if vehicle_ids:
            # Analyze specific vehicles
            for vehicle_id in vehicle_ids:
                try:
                    vehicle = await self.db.vehicles.find_one({"_id": vehicle_id})
                    if vehicle:
                        predictions = await self._generate_vehicle_predictions(vehicle_id, vehicle)
                        if predictions:
                            await self._generate_alerts_from_predictions(vehicle_id, predictions, vehicle)
                except Exception as e:
                    logger.error(f"Error in manual analysis for {vehicle_id}: {e}")
        else:
            # Analyze all vehicles
            await self.run_predictive_analysis()

        logger.info("Manual analysis completed")

    def get_scheduler_status(self) -> Dict:
        """Get status of the scheduler"""
        return {
            'running': self.scheduler.running if self.scheduler else False,
            'jobs': [job.id for job in self.scheduler.get_jobs()] if self.scheduler else [],
            'last_prediction_run': self.last_prediction_run.isoformat() if self.last_prediction_run else None,
            'last_data_refresh': self.last_data_refresh.isoformat() if self.last_data_refresh else None,
            'prediction_interval_hours': self.prediction_interval_hours,
            'alert_check_interval_minutes': self.alert_check_interval_minutes
        }