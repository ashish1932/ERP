import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import logging
from datetime import datetime, timedelta
from typing import List, Dict, Optional, Any
import json
import os
from pathlib import Path

logger = logging.getLogger(__name__)

class AlertSystem:
    """System for generating and managing predictive maintenance alerts"""

    def __init__(self, db=None, alert_thresholds: Optional[Dict] = None):
        self.db = db
        self.alert_thresholds = alert_thresholds or {
            'CRITICAL': 0.8,
            'HIGH': 0.6,
            'MEDIUM': 0.4,
            'LOW': 0.2
        }

        # Email configuration (should be loaded from environment)
        self.smtp_server = os.getenv('SMTP_SERVER', 'smtp.gmail.com')
        self.smtp_port = int(os.getenv('SMTP_PORT', '587'))
        self.smtp_username = os.getenv('SMTP_USERNAME')
        self.smtp_password = os.getenv('SMTP_PASSWORD')
        self.from_email = os.getenv('FROM_EMAIL', 'alerts@company.com')

        # Alert templates
        self.alert_templates = self._load_alert_templates()

    def _load_alert_templates(self) -> Dict:
        """Load alert message templates"""
        return {
            'CRITICAL': {
                'title': '🚨 CRITICAL: {component} Failure Imminent',
                'message': 'Vehicle {vehicle_name} ({vehicle_id}) {component} failure predicted within {days} days with {probability:.1%} probability.',
                'actions': [
                    'Schedule immediate maintenance inspection',
                    'Prepare replacement parts',
                    'Consider vehicle replacement if cost exceeds threshold'
                ]
            },
            'HIGH': {
                'title': '⚠️ HIGH RISK: {component} Maintenance Required Soon',
                'message': 'Vehicle {vehicle_name} ({vehicle_id}) {component} requires attention within {days} days (probability: {probability:.1%}).',
                'actions': [
                    'Schedule maintenance within the next few days',
                    'Order necessary parts',
                    'Monitor vehicle closely'
                ]
            },
            'MEDIUM': {
                'title': '📋 MEDIUM RISK: {component} Maintenance Recommended',
                'message': 'Vehicle {vehicle_name} ({vehicle_id}) {component} should be inspected within {days} days (probability: {probability:.1%}).',
                'actions': [
                    'Schedule routine maintenance check',
                    'Include in next service interval',
                    'Monitor performance metrics'
                ]
            },
            'LOW': {
                'title': 'ℹ️ INFO: {component} Monitor Closely',
                'message': 'Vehicle {vehicle_name} ({vehicle_id}) {component} shows early signs that need monitoring (probability: {probability:.1%}).',
                'actions': [
                    'Continue regular monitoring',
                    'Include in next scheduled maintenance',
                    'Log any unusual symptoms'
                ]
            }
        }

    async def generate_alert(self, vehicle_id: str, component: str,
                           prediction: Dict, vehicle_info: Optional[Dict] = None) -> Optional[Dict]:
        """Generate an alert based on prediction results"""

        probability = prediction.get('failure_probability', 0)
        days_until_failure = prediction.get('days_until_failure', 30)
        risk_level = prediction.get('risk_level', 'LOW')

        # Check if alert should be generated based on thresholds
        threshold = self.alert_thresholds.get(risk_level, 0.5)
        if probability < threshold:
            logger.info(f"Alert not generated: probability {probability:.3f} below threshold {threshold}")
            return None

        # Check for existing active alerts to avoid duplicates
        existing_alert = await self._check_existing_alert(vehicle_id, component)
        if existing_alert:
            logger.info(f"Active alert already exists for {vehicle_id} {component}")
            return None

        # Get vehicle information
        if not vehicle_info and self.db is not None:
            vehicle_info = await self._get_vehicle_info(vehicle_id)

        vehicle_name = vehicle_info.get('name', f'Vehicle {vehicle_id}') if vehicle_info else f'Vehicle {vehicle_id}'

        # Create alert data
        alert_data = {
            'id': f"alert_{vehicle_id}_{component}_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
            'vehicle_id': vehicle_id,
            'vehicle_name': vehicle_name,
            'component': component,
            'alert_type': 'PREDICTIVE',
            'severity': risk_level,
            'title': self._format_alert_title(component, risk_level),
            'message': self._format_alert_message(vehicle_name, vehicle_id, component, probability, days_until_failure, risk_level),
            'recommended_actions': self._get_recommended_actions(risk_level),
            'predicted_failure_date': datetime.now() + timedelta(days=days_until_failure),
            'threshold_probability': threshold,
            'actual_probability': probability,
            'status': 'ACTIVE',
            'created_at': datetime.now(),
            'updated_at': datetime.now(),
            'metadata': {
                'model_version': prediction.get('model_version'),
                'confidence_score': prediction.get('confidence_score'),
                'prediction_source': 'ML_MODEL'
            }
        }

        # Save alert to database
        if self.db is not None:
            await self.db.alerts.insert_one(alert_data)

        # Send notifications
        await self._send_notifications(alert_data)

        logger.info(f"Generated {risk_level} alert for {vehicle_id} {component}")
        return alert_data

    def _format_alert_title(self, component: str, risk_level: str) -> str:
        """Format alert title"""
        template = self.alert_templates.get(risk_level, self.alert_templates['LOW'])
        return template['title'].format(component=component.title())

    def _format_alert_message(self, vehicle_name: str, vehicle_id: str, component: str,
                            probability: float, days: int, risk_level: str) -> str:
        """Format alert message"""
        template = self.alert_templates.get(risk_level, self.alert_templates['LOW'])
        return template['message'].format(
            vehicle_name=vehicle_name,
            vehicle_id=vehicle_id,
            component=component,
            probability=probability,
            days=days
        )

    def _get_recommended_actions(self, risk_level: str) -> List[str]:
        """Get recommended actions based on risk level"""
        template = self.alert_templates.get(risk_level, self.alert_templates['LOW'])
        return template['actions']

    async def _check_existing_alert(self, vehicle_id: str, component: str) -> Optional[Dict]:
        """Check if there's an existing active alert for this vehicle/component"""
        if self.db is None:
            return None

        try:
            alert = await self.db.alerts.find_one({
                'vehicle_id': vehicle_id,
                'component': component,
                'status': 'ACTIVE'
            })
            return alert
        except Exception as e:
            logger.error(f"Error checking existing alerts: {e}")
            return None

    async def _get_vehicle_info(self, vehicle_id: str) -> Optional[Dict]:
        """Get vehicle information from database"""
        if self.db is None:
            return None

        try:
            vehicle = await self.db.vehicles.find_one({'_id': vehicle_id})
            if vehicle:
                return {
                    'name': f"{vehicle.get('make', '')} {vehicle.get('model', '')} ({vehicle.get('plate', '')})".strip(),
                    'make': vehicle.get('make'),
                    'model': vehicle.get('model'),
                    'plate': vehicle.get('plate')
                }
        except Exception as e:
            logger.error(f"Error getting vehicle info: {e}")

        return None

    async def _send_notifications(self, alert: Dict):
        """Send alert notifications through various channels"""
        try:
            # Send email notification
            await self._send_email_alert(alert)

            # Log alert (could be extended to SMS, push notifications, etc.)
            logger.info(f"Alert notification sent: {alert['title']}")

        except Exception as e:
            logger.error(f"Error sending alert notifications: {e}")

    async def _send_email_alert(self, alert: Dict):
        """Send email alert notification"""
        if not all([self.smtp_username, self.smtp_password]):
            logger.warning("Email credentials not configured, skipping email alert")
            return

        try:
            # Create message
            msg = MIMEMultipart()
            msg['From'] = self.from_email
            msg['To'] = os.getenv('ALERT_RECIPIENTS', 'maintenance@company.com')
            msg['Subject'] = alert['title']

            # Email body
            body = f"""
{alert['message']}

Recommended Actions:
{chr(10).join(f"• {action}" for action in alert['recommended_actions'])}

Alert Details:
• Vehicle: {alert['vehicle_name']}
• Component: {alert['component']}
• Risk Level: {alert['severity']}
• Predicted Failure: {alert['predicted_failure_date'].strftime('%Y-%m-%d')}
• Probability: {alert['actual_probability']:.1%}
• Alert ID: {alert['id']}

This is an automated alert from the Predictive Maintenance System.
Please take appropriate action to prevent vehicle downtime.

---
Predictive Maintenance System
Generated: {alert['created_at'].strftime('%Y-%m-%d %H:%M:%S')}
"""

            msg.attach(MIMEText(body, 'plain'))

            # Send email
            server = smtplib.SMTP(self.smtp_server, self.smtp_port)
            server.starttls()
            server.login(self.smtp_username, self.smtp_password)
            server.send_message(msg)
            server.quit()

            logger.info(f"Email alert sent for {alert['id']}")

        except Exception as e:
            logger.error(f"Error sending email alert: {e}")

    async def acknowledge_alert(self, alert_id: str, user_id: str) -> bool:
        """Acknowledge an alert"""
        if self.db is None:
            return False

        try:
            result = await self.db.alerts.update_one(
                {'id': alert_id},
                {
                    '$set': {
                        'status': 'ACKNOWLEDGED',
                        'acknowledged_by': user_id,
                        'acknowledged_at': datetime.now(),
                        'updated_at': datetime.now()
                    }
                }
            )
            return result.modified_count > 0
        except Exception as e:
            logger.error(f"Error acknowledging alert {alert_id}: {e}")
            return False

    async def resolve_alert(self, alert_id: str, resolution_notes: str = "") -> bool:
        """Mark an alert as resolved"""
        if self.db is None:
            return False

        try:
            result = await self.db.alerts.update_one(
                {'id': alert_id},
                {
                    '$set': {
                        'status': 'RESOLVED',
                        'resolved_at': datetime.now(),
                        'resolution_notes': resolution_notes,
                        'updated_at': datetime.now()
                    }
                }
            )
            return result.modified_count > 0
        except Exception as e:
            logger.error(f"Error resolving alert {alert_id}: {e}")
            return False

    async def get_active_alerts(self, severity_filter: Optional[str] = None) -> List[Dict]:
        """Get all active alerts"""
        try:
            query = {'status': 'ACTIVE'}
            if severity_filter:
                query['severity'] = severity_filter

            alerts = []
            async for alert in self.db.alerts.find(query).sort('created_at', -1):
                alerts.append(alert)

            return alerts
        except Exception as e:
            logger.error(f"Error getting active alerts: {e}")
            return []

    async def get_alert_history(self, vehicle_id: Optional[str] = None,
                               days: int = 30) -> List[Dict]:
        """Get alert history"""
        if self.db is None:
            return []

        try:
            query = {
                'created_at': {
                    '$gte': datetime.now() - timedelta(days=days)
                }
            }

            if vehicle_id:
                query['vehicle_id'] = vehicle_id

            alerts = []
            async for alert in self.db.alerts.find(query).sort('created_at', -1):
                alerts.append(alert)

            return alerts
        except Exception as e:
            logger.error(f"Error getting alert history: {e}")
            return []

    async def cleanup_old_alerts(self, days_to_keep: int = 90):
        """Clean up old resolved alerts"""
        if self.db is None:
            return

        try:
            cutoff_date = datetime.now() - timedelta(days=days_to_keep)

            result = await self.db.alerts.delete_many({
                'status': 'RESOLVED',
                'resolved_at': {'$lt': cutoff_date}
            })

            logger.info(f"Cleaned up {result.deleted_count} old alerts")
        except Exception as e:
            logger.error(f"Error cleaning up old alerts: {e}")

    def update_alert_thresholds(self, new_thresholds: Dict):
        """Update alert generation thresholds"""
        self.alert_thresholds.update(new_thresholds)
        logger.info(f"Updated alert thresholds: {self.alert_thresholds}")

    async def generate_scheduled_maintenance_alerts(self):
        """Generate alerts for scheduled maintenance (not prediction-based)"""
        # This could be extended to check maintenance schedules
        # and generate alerts for upcoming regular maintenance
        pass

    async def export_alerts_to_csv(self, file_path: str, days: int = 30):
        """Export alerts to CSV for reporting"""
        try:
            alerts = await self.get_alert_history(days=days)

            if not alerts:
                logger.warning("No alerts to export")
                return

            # Convert to DataFrame and save
            import pandas as pd
            df = pd.DataFrame(alerts)
            df.to_csv(file_path, index=False)

            logger.info(f"Exported {len(alerts)} alerts to {file_path}")

        except Exception as e:
            logger.error(f"Error exporting alerts to CSV: {e}")