import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from typing import List, Dict, Optional, Tuple
import os
from pathlib import Path
import logging

logger = logging.getLogger(__name__)

class MaintenanceDataPreprocessor:
    """Handles loading, cleaning, and preprocessing of maintenance data"""

    def __init__(self, data_dir: str = "data"):
        self.data_dir = Path(data_dir)
        self.data_dir.mkdir(exist_ok=True)

    def load_maintenance_data_from_csv(self, file_path: str) -> pd.DataFrame:
        """Load maintenance records from CSV file"""
        try:
            df = pd.read_csv(file_path)

            # Standardize column names
            column_mapping = {
                'vehicle_id': 'vehicle_id',
                'vehicleid': 'vehicle_id',
                'Vehicle ID': 'vehicle_id',
                'component': 'component',
                'Component': 'component',
                'part': 'component',
                'Part': 'component',
                'maintenance_type': 'maintenance_type',
                'type': 'maintenance_type',
                'Type': 'maintenance_type',
                'date': 'date',
                'Date': 'date',
                'maintenance_date': 'date',
                'mileage': 'mileage',
                'Mileage': 'mileage',
                'odometer': 'mileage',
                'cost': 'cost',
                'Cost': 'cost',
                'price': 'cost',
                'description': 'description',
                'Description': 'description',
                'notes': 'description',
                'failure': 'failure_indicated',
                'Failure': 'failure_indicated',
                'is_failure': 'failure_indicated'
            }

            df = df.rename(columns=column_mapping)

            # Convert date column
            if 'date' in df.columns:
                df['date'] = pd.to_datetime(df['date'], errors='coerce')

            # Fill missing values
            df['cost'] = df['cost'].fillna(0)
            df['failure_indicated'] = df['failure_indicated'].fillna(False).astype(bool)
            df['description'] = df['description'].fillna('')

            logger.info(f"Loaded {len(df)} maintenance records from {file_path}")
            return df

        except Exception as e:
            logger.error(f"Error loading maintenance data from {file_path}: {e}")
            raise

    def load_usage_data_from_csv(self, file_path: str) -> pd.DataFrame:
        """Load vehicle usage data from CSV file"""
        try:
            df = pd.read_csv(file_path)

            # Standardize column names
            column_mapping = {
                'vehicle_id': 'vehicle_id',
                'vehicleid': 'vehicle_id',
                'Vehicle ID': 'vehicle_id',
                'date': 'date',
                'Date': 'date',
                'usage_date': 'date',
                'mileage_driven': 'mileage_driven',
                'miles': 'mileage_driven',
                'km': 'mileage_driven',
                'distance': 'mileage_driven',
                'hours_used': 'hours_used',
                'hours': 'hours_used',
                'harsh_braking': 'harsh_braking_events',
                'braking_events': 'harsh_braking_events',
                'harsh_acceleration': 'harsh_acceleration_events',
                'acceleration_events': 'harsh_acceleration_events',
                'average_speed': 'average_speed',
                'avg_speed': 'average_speed',
                'fuel_consumption': 'fuel_consumption',
                'fuel_used': 'fuel_consumption'
            }

            df = df.rename(columns=column_mapping)

            # Convert date column
            if 'date' in df.columns:
                df['date'] = pd.to_datetime(df['date'], errors='coerce')

            # Fill missing numeric values
            numeric_columns = ['mileage_driven', 'hours_used', 'harsh_braking_events',
                             'harsh_acceleration_events', 'average_speed', 'fuel_consumption']
            for col in numeric_columns:
                if col in df.columns:
                    df[col] = df[col].fillna(0)

            logger.info(f"Loaded {len(df)} usage records from {file_path}")
            return df

        except Exception as e:
            logger.error(f"Error loading usage data from {file_path}: {e}")
            raise

    async def load_maintenance_data_from_db(self, db) -> pd.DataFrame:
        """Load maintenance data from MongoDB database"""
        try:
            maintenance_records = []

            # Get all vehicles and their maintenance logs
            async for vehicle in db.vehicles.find():
                vehicle_id = str(vehicle['_id'])
                maintenance_logs = vehicle.get('maintenanceLogs', [])

                for log in maintenance_logs:
                    record = {
                        'vehicle_id': vehicle_id,
                        'component': self._infer_component_from_description(log.get('type', '')),
                        'maintenance_type': log.get('type', 'repair'),
                        'date': log.get('timestamp'),
                        'mileage': log.get('mileage', 0),
                        'cost': log.get('cost', 0),
                        'description': log.get('description', ''),
                        'failure_indicated': self._is_failure_repair(log.get('type', ''))
                    }
                    maintenance_records.append(record)

            df = pd.DataFrame(maintenance_records)

            if not df.empty:
                df['date'] = pd.to_datetime(df['date'], errors='coerce')
                df = df.dropna(subset=['date'])  # Remove records without valid dates

            logger.info(f"Loaded {len(df)} maintenance records from database")
            return df

        except Exception as e:
            logger.error(f"Error loading maintenance data from database: {e}")
            raise

    def _infer_component_from_description(self, description: str) -> str:
        """Infer component from maintenance description"""
        description = description.lower()

        component_mapping = {
            'engine': ['engine', 'motor', 'cylinder', 'piston', 'valve', 'crankshaft'],
            'transmission': ['transmission', 'gear', 'clutch', 'drivetrain'],
            'brakes': ['brake', 'rotor', 'pad', 'caliper', 'hydraulic'],
            'tires': ['tire', 'wheel', 'rim', 'axle'],
            'electrical': ['battery', 'alternator', 'starter', 'electrical', 'light'],
            'suspension': ['shock', 'strut', 'spring', 'suspension', 'steering'],
            'cooling': ['radiator', 'coolant', 'thermostat', 'water pump'],
            'fuel': ['fuel', 'injector', 'pump', 'carburetor']
        }

        for component, keywords in component_mapping.items():
            if any(keyword in description for keyword in keywords):
                return component

        return 'other'

    def _is_failure_repair(self, maintenance_type: str) -> bool:
        """Determine if maintenance was due to failure"""
        failure_indicators = [
            'repair', 'replace', 'fix', 'broken', 'failed', 'fault',
            'emergency', 'breakdown', 'accident'
        ]

        maintenance_type = maintenance_type.lower()
        return any(indicator in maintenance_type for indicator in failure_indicators)

    def create_failure_labels(self, maintenance_df: pd.DataFrame,
                            prediction_window_days: int = 30) -> pd.DataFrame:
        """Create failure labels for supervised learning"""
        df = maintenance_df.copy()
        df = df.sort_values(['vehicle_id', 'date'])

        # Create failure labels - 1 if failure occurs within prediction window
        df['failure_within_window'] = 0

        for vehicle_id in df['vehicle_id'].unique():
            vehicle_data = df[df['vehicle_id'] == vehicle_id].copy()

            for idx, row in vehicle_data.iterrows():
                current_date = row['date']
                current_mileage = row['mileage']

                # Check if failure occurs within prediction window
                future_failures = vehicle_data[
                    (vehicle_data['date'] > current_date) &
                    (vehicle_data['date'] <= current_date + timedelta(days=prediction_window_days)) &
                    (vehicle_data['failure_indicated'] == True)
                ]

                if not future_failures.empty:
                    df.loc[idx, 'failure_within_window'] = 1

        return df

    def engineer_features(self, maintenance_df: pd.DataFrame,
                         usage_df: Optional[pd.DataFrame] = None,
                         current_date: Optional[datetime] = None) -> pd.DataFrame:
        """Engineer features for ML models"""
        if current_date is None:
            current_date = datetime.now()

        df = maintenance_df.copy()
        df = df.sort_values(['vehicle_id', 'component', 'date'])

        # Group by vehicle and component
        grouped = df.groupby(['vehicle_id', 'component'])

        # Calculate maintenance history features
        df['days_since_last_maintenance'] = grouped['date'].diff().dt.days
        df['mileage_since_last_maintenance'] = grouped['mileage'].diff()

        # Rolling statistics
        df['rolling_maintenance_count_90d'] = grouped.apply(
            lambda x: x.rolling('90D', on='date')['date'].count()
        ).reset_index(level=[0,1], drop=True)

        df['rolling_failure_count_90d'] = grouped.apply(
            lambda x: x[x['failure_indicated']].rolling('90D', on='date')['date'].count()
        ).reset_index(level=[0,1], drop=True)

        # Fill NaN values
        df['days_since_last_maintenance'] = df['days_since_last_maintenance'].fillna(365)
        df['mileage_since_last_maintenance'] = df['mileage_since_last_maintenance'].fillna(0)
        df['rolling_maintenance_count_90d'] = df['rolling_maintenance_count_90d'].fillna(0)
        df['rolling_failure_count_90d'] = df['rolling_failure_count_90d'].fillna(0)

        # Calculate usage intensity if usage data is available
        if usage_df is not None:
            df = self._add_usage_features(df, usage_df)

        # Calculate vehicle age (simplified - would need vehicle purchase date)
        df['vehicle_age_days'] = (current_date - df.groupby('vehicle_id')['date'].transform('min')).dt.days

        # Component-specific features
        df['component_age_days'] = df.groupby(['vehicle_id', 'component'])['date'].transform(
            lambda x: (current_date - x.min()).days
        )

        # Normalize features
        numeric_features = [
            'days_since_last_maintenance', 'mileage_since_last_maintenance',
            'rolling_maintenance_count_90d', 'rolling_failure_count_90d',
            'vehicle_age_days', 'component_age_days'
        ]

        for feature in numeric_features:
            if feature in df.columns:
                df[f'{feature}_normalized'] = (df[feature] - df[feature].mean()) / df[feature].std()

        return df

    def _add_usage_features(self, df: pd.DataFrame, usage_df: pd.DataFrame) -> pd.DataFrame:
        """Add usage-based features"""
        # Merge usage data
        usage_agg = usage_df.groupby('vehicle_id').agg({
            'mileage_driven': ['mean', 'std', 'max'],
            'hours_used': 'mean',
            'harsh_braking_events': 'mean',
            'harsh_acceleration_events': 'mean',
            'average_speed': 'mean'
        }).fillna(0)

        # Flatten column names
        usage_agg.columns = ['_'.join(col).strip() for col in usage_agg.columns.values]
        usage_agg = usage_agg.reset_index()

        # Merge with maintenance data
        df = df.merge(usage_agg, on='vehicle_id', how='left')

        # Fill missing values
        usage_cols = [col for col in df.columns if 'usage' in col.lower() or
                     any(x in col.lower() for x in ['mileage_driven', 'hours_used', 'harsh_', 'average_speed'])]
        df[usage_cols] = df[usage_cols].fillna(0)

        # Calculate usage intensity score
        df['usage_intensity_score'] = (
            df['harsh_braking_events_mean'] +
            df['harsh_acceleration_events_mean'] +
            (df['mileage_driven_mean'] / df['mileage_driven_mean'].max())
        ) / 3

        return df

    def prepare_training_data(self, maintenance_df: pd.DataFrame,
                            usage_df: Optional[pd.DataFrame] = None,
                            prediction_window_days: int = 30) -> Tuple[pd.DataFrame, pd.Series]:
        """Prepare data for ML training"""
        # Create failure labels
        labeled_df = self.create_failure_labels(maintenance_df, prediction_window_days)

        # Engineer features
        feature_df = self.engineer_features(labeled_df, usage_df)

        # Select features for training
        feature_columns = [
            'days_since_last_maintenance', 'mileage_since_last_maintenance',
            'rolling_maintenance_count_90d', 'rolling_failure_count_90d',
            'vehicle_age_days', 'component_age_days'
        ]

        # Add usage features if available
        usage_features = [col for col in feature_df.columns if any(x in col.lower() for x in
                        ['usage', 'mileage_driven', 'hours_used', 'harsh_', 'average_speed'])]
        feature_columns.extend(usage_features)

        # Filter out rows with missing target
        feature_df = feature_df.dropna(subset=['failure_within_window'])

        X = feature_df[feature_columns].fillna(0)
        y = feature_df['failure_within_window']

        logger.info(f"Prepared training data: {len(X)} samples, {len(feature_columns)} features")
        return X, y

    def save_processed_data(self, df: pd.DataFrame, filename: str):
        """Save processed data to CSV"""
        output_path = self.data_dir / filename
        df.to_csv(output_path, index=False)
        logger.info(f"Saved processed data to {output_path}")

    def load_processed_data(self, filename: str) -> pd.DataFrame:
        """Load processed data from CSV"""
        file_path = self.data_dir / filename
        if file_path.exists():
            return pd.read_csv(file_path)
        else:
            raise FileNotFoundError(f"Processed data file not found: {file_path}")