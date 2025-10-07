import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.linear_model import LogisticRegression
from xgboost import XGBClassifier, XGBRegressor
from sklearn.model_selection import train_test_split, cross_val_score, GridSearchCV
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score
from sklearn.preprocessing import StandardScaler
import joblib
import os
from pathlib import Path
from datetime import datetime
from typing import Dict, List, Tuple, Optional, Any
import logging

logger = logging.getLogger(__name__)

class PredictiveMaintenanceModel:
    """Machine learning model for predictive maintenance"""

    def __init__(self, model_dir: str = "models"):
        self.model_dir = Path(model_dir)
        self.model_dir.mkdir(exist_ok=True)
        self.models = {}
        self.scalers = {}
        self.model_metadata = {}

        # Supported algorithms
        self.algorithms = {
            'random_forest': RandomForestClassifier,
            'xgboost': XGBClassifier,
            'logistic_regression': LogisticRegression,
            'random_forest_regressor': RandomForestRegressor,
            'xgboost_regressor': XGBRegressor
        }

    def train_model(self, X: pd.DataFrame, y: pd.Series,
                   algorithm: str = 'random_forest',
                   component: str = 'general',
                   hyperparameters: Optional[Dict] = None) -> Dict:
        """Train a predictive model for a specific component"""

        logger.info(f"Training {algorithm} model for component: {component}")

        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y if len(y.unique()) > 1 else None
        )

        # Scale features
        scaler = StandardScaler()
        X_train_scaled = scaler.fit_transform(X_train)
        X_test_scaled = scaler.transform(X_test)

        # Default hyperparameters
        default_params = self._get_default_params(algorithm)
        if hyperparameters:
            default_params.update(hyperparameters)

        # Initialize model
        model_class = self.algorithms.get(algorithm)
        if not model_class:
            raise ValueError(f"Unsupported algorithm: {algorithm}")

        model = model_class(**default_params)

        # Hyperparameter tuning (optional, can be time-consuming)
        if algorithm in ['random_forest', 'xgboost']:
            model = self._tune_hyperparameters(model, X_train_scaled, y_train, algorithm)

        # Train model
        model.fit(X_train_scaled, y_train)

        # Evaluate model
        metrics = self._evaluate_model(model, X_test_scaled, y_test)

        # Save model and scaler
        model_version = f"{component}_{algorithm}_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        self._save_model(model, scaler, model_version, component, algorithm, metrics)

        logger.info(f"Model trained successfully. Metrics: {metrics}")

        return {
            'model_version': model_version,
            'metrics': metrics,
            'algorithm': algorithm,
            'component': component,
            'training_samples': len(X_train),
            'test_samples': len(X_test)
        }

    def _get_default_params(self, algorithm: str) -> Dict:
        """Get default hyperparameters for different algorithms"""
        defaults = {
            'random_forest': {
                'n_estimators': 100,
                'max_depth': 10,
                'min_samples_split': 5,
                'min_samples_leaf': 2,
                'random_state': 42
            },
            'xgboost': {
                'n_estimators': 100,
                'max_depth': 6,
                'learning_rate': 0.1,
                'subsample': 0.8,
                'colsample_bytree': 0.8,
                'random_state': 42
            },
            'logistic_regression': {
                'C': 1.0,
                'max_iter': 1000,
                'random_state': 42
            },
            'random_forest_regressor': {
                'n_estimators': 100,
                'max_depth': 10,
                'min_samples_split': 5,
                'min_samples_leaf': 2,
                'random_state': 42
            },
            'xgboost_regressor': {
                'n_estimators': 100,
                'max_depth': 6,
                'learning_rate': 0.1,
                'subsample': 0.8,
                'colsample_bytree': 0.8,
                'random_state': 42
            }
        }
        return defaults.get(algorithm, {})

    def _tune_hyperparameters(self, model, X_train: np.ndarray, y_train: pd.Series,
                            algorithm: str) -> Any:
        """Perform hyperparameter tuning"""
        if algorithm == 'random_forest':
            param_grid = {
                'n_estimators': [50, 100, 200],
                'max_depth': [5, 10, 15, None],
                'min_samples_split': [2, 5, 10]
            }
        elif algorithm == 'xgboost':
            param_grid = {
                'n_estimators': [50, 100, 200],
                'max_depth': [3, 6, 9],
                'learning_rate': [0.01, 0.1, 0.2]
            }
        else:
            return model

        # Simple grid search (can be replaced with more sophisticated tuning)
        best_score = 0
        best_params = model.get_params()

        from sklearn.model_selection import cross_val_score

        for n_estimators in param_grid.get('n_estimators', [100]):
            for max_depth in param_grid.get('max_depth', [10]):
                for min_samples_split in param_grid.get('min_samples_split', [2]):
                    for learning_rate in param_grid.get('learning_rate', [0.1]):
                        try:
                            temp_model = model.__class__(
                                n_estimators=n_estimators,
                                max_depth=max_depth,
                                min_samples_split=min_samples_split,
                                learning_rate=learning_rate,
                                random_state=42
                            )
                            scores = cross_val_score(temp_model, X_train, y_train, cv=3, scoring='accuracy')
                            avg_score = scores.mean()

                            if avg_score > best_score:
                                best_score = avg_score
                                best_params = temp_model.get_params()
                        except:
                            continue

        model.set_params(**best_params)
        return model

    def _evaluate_model(self, model, X_test: np.ndarray, y_test: pd.Series) -> Dict:
        """Evaluate model performance"""
        y_pred = model.predict(X_test)

        metrics = {
            'accuracy': accuracy_score(y_test, y_pred),
            'precision': precision_score(y_test, y_pred, average='weighted', zero_division=0),
            'recall': recall_score(y_test, y_pred, average='weighted', zero_division=0),
            'f1_score': f1_score(y_test, y_pred, average='weighted', zero_division=0)
        }

        # Add AUC for classification models
        if hasattr(model, 'predict_proba'):
            try:
                y_pred_proba = model.predict_proba(X_test)
                if len(np.unique(y_test)) == 2:  # Binary classification
                    metrics['auc_roc'] = roc_auc_score(y_test, y_pred_proba[:, 1])
                else:  # Multi-class
                    metrics['auc_roc'] = roc_auc_score(y_test, y_pred_proba, multi_class='ovr')
            except:
                metrics['auc_roc'] = None

        return metrics

    def _save_model(self, model, scaler, version: str, component: str,
                   algorithm: str, metrics: Dict):
        """Save trained model and metadata"""
        model_path = self.model_dir / f"{version}.pkl"
        scaler_path = self.model_dir / f"{version}_scaler.pkl"

        # Save model and scaler
        joblib.dump(model, model_path)
        joblib.dump(scaler, scaler_path)

        # Store in memory
        self.models[component] = model
        self.scalers[component] = scaler

        # Save metadata
        metadata = {
            'version': version,
            'component': component,
            'algorithm': algorithm,
            'metrics': metrics,
            'created_at': datetime.now(),
            'model_path': str(model_path),
            'scaler_path': str(scaler_path)
        }

        self.model_metadata[component] = metadata

        # Save metadata to file
        metadata_path = self.model_dir / f"{version}_metadata.pkl"
        joblib.dump(metadata, metadata_path)

    def load_model(self, component: str) -> bool:
        """Load a trained model for a component"""
        try:
            # Find latest model for component
            model_files = list(self.model_dir.glob(f"{component}_*.pkl"))
            if not model_files:
                return False

            # Get latest model
            latest_model = max(model_files, key=lambda x: x.stat().st_mtime)
            model_name = latest_model.stem.split('_metadata')[0] if '_metadata' in latest_model.name else latest_model.stem

            # Load model and scaler
            model_path = self.model_dir / f"{model_name}.pkl"
            scaler_path = self.model_dir / f"{model_name}_scaler.pkl"

            if model_path.exists() and scaler_path.exists():
                self.models[component] = joblib.load(model_path)
                self.scalers[component] = joblib.load(scaler_path)

                # Load metadata
                metadata_path = self.model_dir / f"{model_name}_metadata.pkl"
                if metadata_path.exists():
                    self.model_metadata[component] = joblib.load(metadata_path)

                logger.info(f"Loaded model for component: {component}")
                return True

        except Exception as e:
            logger.error(f"Error loading model for {component}: {e}")

        return False

    def predict_failure_probability(self, component: str, features: Dict) -> Optional[Dict]:
        """Predict failure probability for a component"""
        if component not in self.models:
            if not self.load_model(component):
                logger.warning(f"No model available for component: {component}")
                return None

        model = self.models[component]
        scaler = self.scalers[component]

        # Convert features to array
        feature_values = list(features.values())
        features_scaled = scaler.transform([feature_values])

        # Make prediction
        if hasattr(model, 'predict_proba'):
            probabilities = model.predict_proba(features_scaled)[0]
            failure_probability = probabilities[1] if len(probabilities) > 1 else probabilities[0]
        else:
            # For regression models
            failure_probability = model.predict(features_scaled)[0]
            failure_probability = min(max(failure_probability, 0), 1)  # Clamp to [0,1]

        # Estimate days until failure based on probability
        days_until_failure = self._estimate_days_until_failure(failure_probability)

        # Calculate confidence score
        confidence = self._calculate_confidence(features_scaled, model)

        return {
            'failure_probability': float(failure_probability),
            'days_until_failure': days_until_failure,
            'confidence_score': confidence,
            'risk_level': self._get_risk_level(failure_probability),
            'model_version': self.model_metadata.get(component, {}).get('version', 'unknown')
        }

    def _estimate_days_until_failure(self, probability: float) -> int:
        """Estimate days until failure based on probability"""
        if probability >= 0.9:
            return np.random.randint(1, 7)  # 1-7 days
        elif probability >= 0.7:
            return np.random.randint(7, 30)  # 1-4 weeks
        elif probability >= 0.5:
            return np.random.randint(30, 90)  # 1-3 months
        elif probability >= 0.3:
            return np.random.randint(90, 180)  # 3-6 months
        else:
            return np.random.randint(180, 365)  # 6-12 months

    def _calculate_confidence(self, features_scaled: np.ndarray, model) -> float:
        """Calculate prediction confidence score"""
        try:
            # Use model-specific methods to estimate confidence
            if hasattr(model, 'predict_proba'):
                probabilities = model.predict_proba(features_scaled)[0]
                confidence = max(probabilities)  # Highest probability
            elif hasattr(model, 'estimators_'):  # Ensemble model
                # Use standard deviation of predictions from individual trees
                predictions = np.array([tree.predict(features_scaled)[0] for tree in model.estimators_])
                confidence = 1.0 - (np.std(predictions) / max(np.mean(predictions), 0.1))
                confidence = max(0.1, min(confidence, 1.0))
            else:
                confidence = 0.5  # Default confidence

            return float(confidence)
        except:
            return 0.5

    def _get_risk_level(self, probability: float) -> str:
        """Get risk level based on failure probability"""
        if probability >= 0.8:
            return 'CRITICAL'
        elif probability >= 0.6:
            return 'HIGH'
        elif probability >= 0.4:
            return 'MEDIUM'
        elif probability >= 0.2:
            return 'LOW'
        else:
            return 'VERY_LOW'

    def get_model_info(self, component: str) -> Optional[Dict]:
        """Get information about a trained model"""
        return self.model_metadata.get(component)

    def list_available_models(self) -> List[str]:
        """List all components with trained models"""
        return list(self.models.keys())

    def delete_model(self, component: str) -> bool:
        """Delete a trained model"""
        try:
            if component in self.models:
                del self.models[component]
            if component in self.scalers:
                del self.scalers[component]
            if component in self.model_metadata:
                metadata = self.model_metadata[component]
                # Delete files
                if 'model_path' in metadata:
                    os.remove(metadata['model_path'])
                if 'scaler_path' in metadata:
                    os.remove(metadata['scaler_path'])
                del self.model_metadata[component]

            logger.info(f"Deleted model for component: {component}")
            return True
        except Exception as e:
            logger.error(f"Error deleting model for {component}: {e}")
            return False