import pandas as pd
import numpy as np
from scipy import stats
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA
from sklearn.cluster import KMeans
from typing import Dict, List, Optional, Tuple
import logging
from datetime import datetime, timedelta

logger = logging.getLogger(__name__)

class StatisticalAnalysisService:
    """Service for statistical analysis of maintenance and operational data"""

    def __init__(self):
        self.scaler = StandardScaler()

    def analyze_maintenance_patterns(self, maintenance_df: pd.DataFrame) -> Dict:
        """Analyze maintenance patterns and failure statistics"""
        try:
            analysis = {}

            # Basic statistics
            analysis['total_maintenance_events'] = len(maintenance_df)
            analysis['unique_vehicles'] = maintenance_df['vehicle_id'].nunique()
            analysis['unique_components'] = maintenance_df['component'].nunique()

            # Failure rate analysis
            failure_rate = maintenance_df['failure_indicated'].mean()
            analysis['overall_failure_rate'] = failure_rate

            # Component failure rates
            component_failures = maintenance_df.groupby('component')['failure_indicated'].agg(['count', 'sum', 'mean'])
            component_failures.columns = ['total_events', 'failure_events', 'failure_rate']
            analysis['component_failure_rates'] = component_failures.to_dict('index')

            # Time between failures analysis
            failure_times = maintenance_df[maintenance_df['failure_indicated']].copy()
            if len(failure_times) > 1:
                failure_times = failure_times.sort_values(['vehicle_id', 'component', 'date'])
                failure_times['days_since_last_failure'] = failure_times.groupby(['vehicle_id', 'component'])['date'].diff().dt.days
                analysis['mean_time_between_failures'] = failure_times['days_since_last_failure'].mean()
                analysis['median_time_between_failures'] = failure_times['days_since_last_failure'].median()

            # Seasonal patterns
            if 'date' in maintenance_df.columns:
                maintenance_df['month'] = maintenance_df['date'].dt.month
                monthly_patterns = maintenance_df.groupby('month').size()
                analysis['monthly_patterns'] = monthly_patterns.to_dict()

            # Cost analysis
            if 'cost' in maintenance_df.columns:
                cost_stats = maintenance_df['cost'].describe()
                analysis['cost_statistics'] = cost_stats.to_dict()

                # Cost by component
                cost_by_component = maintenance_df.groupby('component')['cost'].agg(['sum', 'mean', 'std'])
                analysis['cost_by_component'] = cost_by_component.to_dict('index')

            return analysis

        except Exception as e:
            logger.error(f"Error in maintenance pattern analysis: {e}")
            return {}

    def perform_predictive_modeling_analysis(self, features_df: pd.DataFrame, target_series: pd.Series) -> Dict:
        """Perform statistical analysis for predictive modeling"""
        try:
            analysis = {}

            # Feature correlation analysis
            correlation_matrix = features_df.corr()
            analysis['feature_correlations'] = correlation_matrix.to_dict()

            # Feature importance (using correlation with target)
            if target_series is not None:
                target_correlations = features_df.corrwith(target_series).abs().sort_values(ascending=False)
                analysis['feature_importance'] = target_correlations.to_dict()

            # Statistical tests for feature significance
            significant_features = []
            for column in features_df.columns:
                if features_df[column].dtype in ['int64', 'float64']:
                    # T-test or correlation test
                    try:
                        if target_series is not None:
                            correlation, p_value = stats.pearsonr(features_df[column], target_series)
                            if p_value < 0.05:  # 95% confidence
                                significant_features.append({
                                    'feature': column,
                                    'correlation': correlation,
                                    'p_value': p_value
                                })
                    except:
                        continue

            analysis['significant_features'] = significant_features

            # Principal Component Analysis
            try:
                scaled_features = self.scaler.fit_transform(features_df)
                pca = PCA(n_components=min(5, len(features_df.columns)))
                pca_components = pca.fit_transform(scaled_features)

                analysis['pca_explained_variance'] = pca.explained_variance_ratio_.tolist()
                analysis['pca_components'] = pca.components_.tolist()

            except Exception as e:
                logger.warning(f"PCA analysis failed: {e}")

            # Clustering analysis
            try:
                optimal_clusters = min(5, len(features_df) // 10)  # Rule of thumb
                if optimal_clusters > 1:
                    kmeans = KMeans(n_clusters=optimal_clusters, random_state=42, n_init=10)
                    clusters = kmeans.fit_predict(scaled_features)

                    analysis['cluster_centers'] = kmeans.cluster_centers_.tolist()
                    analysis['cluster_labels'] = clusters.tolist()
                    analysis['cluster_sizes'] = np.bincount(clusters).tolist()

            except Exception as e:
                logger.warning(f"Clustering analysis failed: {e}")

            return analysis

        except Exception as e:
            logger.error(f"Error in predictive modeling analysis: {e}")
            return {}

    def analyze_vehicle_usage_patterns(self, usage_df: pd.DataFrame) -> Dict:
        """Analyze vehicle usage patterns and statistics"""
        try:
            analysis = {}

            # Daily usage statistics
            usage_stats = usage_df.describe()
            analysis['usage_statistics'] = usage_stats.to_dict()

            # Usage patterns by time
            if 'date' in usage_df.columns:
                usage_df['hour'] = usage_df['date'].dt.hour
                usage_df['day_of_week'] = usage_df['date'].dt.day_name()

                hourly_usage = usage_df.groupby('hour')['mileage_driven'].mean()
                daily_usage = usage_df.groupby('day_of_week')['mileage_driven'].mean()

                analysis['hourly_usage_pattern'] = hourly_usage.to_dict()
                analysis['daily_usage_pattern'] = daily_usage.to_dict()

            # Harsh driving analysis
            harsh_events = usage_df[['harsh_braking_events', 'harsh_acceleration_events']].sum()
            analysis['harsh_driving_events'] = harsh_events.to_dict()

            # Fuel efficiency analysis
            if 'fuel_consumption' in usage_df.columns and 'mileage_driven' in usage_df.columns:
                efficiency = usage_df['mileage_driven'] / usage_df['fuel_consumption']
                analysis['fuel_efficiency_stats'] = efficiency.describe().to_dict()

            # Speed analysis
            if 'average_speed' in usage_df.columns:
                speed_stats = usage_df['average_speed'].describe()
                analysis['speed_statistics'] = speed_stats.to_dict()

            return analysis

        except Exception as e:
            logger.error(f"Error in usage pattern analysis: {e}")
            return {}

    def generate_predictive_insights(self, maintenance_analysis: Dict,
                                   modeling_analysis: Dict,
                                   usage_analysis: Dict) -> Dict:
        """Generate actionable insights from statistical analysis"""
        try:
            insights = {
                'maintenance_insights': [],
                'modeling_insights': [],
                'usage_insights': [],
                'recommendations': []
            }

            # Maintenance insights
            if 'component_failure_rates' in maintenance_analysis:
                failure_rates = maintenance_analysis['component_failure_rates']
                high_failure_components = [
                    comp for comp, stats in failure_rates.items()
                    if stats.get('failure_rate', 0) > 0.3
                ]

                if high_failure_components:
                    insights['maintenance_insights'].append({
                        'type': 'high_failure_rate',
                        'components': high_failure_components,
                        'message': f"Components with high failure rates: {', '.join(high_failure_components)}"
                    })

            # Modeling insights
            if 'significant_features' in modeling_analysis:
                sig_features = modeling_analysis['significant_features']
                if sig_features:
                    top_features = sorted(sig_features, key=lambda x: abs(x['correlation']), reverse=True)[:3]
                    insights['modeling_insights'].append({
                        'type': 'key_predictors',
                        'features': [f['feature'] for f in top_features],
                        'message': f"Key predictors of failure: {', '.join([f['feature'] for f in top_features])}"
                    })

            # Usage insights
            if 'harsh_driving_events' in usage_analysis:
                harsh_events = usage_analysis['harsh_driving_events']
                total_harsh = sum(harsh_events.values())

                if total_harsh > 1000:  # Threshold for concern
                    insights['usage_insights'].append({
                        'type': 'harsh_driving',
                        'total_events': total_harsh,
                        'message': f"High harsh driving events detected: {total_harsh} total events"
                    })

            # Generate recommendations
            insights['recommendations'] = self._generate_recommendations(insights)

            return insights

        except Exception as e:
            logger.error(f"Error generating insights: {e}")
            return {}

    def _generate_recommendations(self, insights: Dict) -> List[str]:
        """Generate specific recommendations based on insights"""
        recommendations = []

        # Maintenance recommendations
        maint_insights = insights.get('maintenance_insights', [])
        for insight in maint_insights:
            if insight['type'] == 'high_failure_rate':
                recommendations.append(
                    f"Schedule more frequent inspections for: {', '.join(insight['components'])}"
                )
                recommendations.append(
                    "Consider upgrading or replacing high-failure components"
                )

        # Modeling recommendations
        model_insights = insights.get('modeling_insights', [])
        for insight in model_insights:
            if insight['type'] == 'key_predictors':
                recommendations.append(
                    f"Monitor these key failure indicators closely: {', '.join(insight['features'])}"
                )

        # Usage recommendations
        usage_insights = insights.get('usage_insights', [])
        for insight in usage_insights:
            if insight['type'] == 'harsh_driving':
                recommendations.append(
                    "Implement driver training programs to reduce harsh driving events"
                )
                recommendations.append(
                    "Consider installing dash cams for monitoring driving behavior"
                )

        # General recommendations
        if not recommendations:
            recommendations = [
                "Continue regular maintenance schedules",
                "Monitor vehicle usage patterns",
                "Keep detailed maintenance records",
                "Consider predictive maintenance implementation"
            ]

        return recommendations

    def calculate_kpis(self, maintenance_df: pd.DataFrame,
                      usage_df: Optional[pd.DataFrame] = None) -> Dict:
        """Calculate key performance indicators"""
        try:
            kpis = {}

            # Maintenance KPIs
            total_maintenance = len(maintenance_df)
            failure_maintenance = maintenance_df['failure_indicated'].sum()

            kpis['mean_time_between_failures'] = None
            if failure_maintenance > 1:
                failure_dates = maintenance_df[maintenance_df['failure_indicated']]['date'].sort_values()
                mtbf = (failure_dates.max() - failure_dates.min()).days / (failure_maintenance - 1)
                kpis['mean_time_between_failures'] = mtbf

            kpis['preventive_maintenance_ratio'] = (total_maintenance - failure_maintenance) / total_maintenance if total_maintenance > 0 else 0
            kpis['failure_rate'] = failure_maintenance / total_maintenance if total_maintenance > 0 else 0

            # Cost KPIs
            if 'cost' in maintenance_df.columns:
                total_cost = maintenance_df['cost'].sum()
                avg_cost_per_event = total_cost / total_maintenance if total_maintenance > 0 else 0
                cost_per_mileage = total_cost / maintenance_df['mileage'].sum() if maintenance_df['mileage'].sum() > 0 else 0

                kpis['total_maintenance_cost'] = total_cost
                kpis['average_cost_per_event'] = avg_cost_per_event
                kpis['cost_per_mileage'] = cost_per_mileage

            # Usage KPIs
            if usage_df is not None:
                total_mileage = usage_df['mileage_driven'].sum()
                avg_daily_mileage = usage_df.groupby(usage_df['date'].dt.date)['mileage_driven'].sum().mean()

                kpis['total_fleet_mileage'] = total_mileage
                kpis['average_daily_mileage'] = avg_daily_mileage

                if 'fuel_consumption' in usage_df.columns:
                    total_fuel = usage_df['fuel_consumption'].sum()
                    fuel_efficiency = total_mileage / total_fuel if total_fuel > 0 else 0
                    kpis['fleet_fuel_efficiency'] = fuel_efficiency

            return kpis

        except Exception as e:
            logger.error(f"Error calculating KPIs: {e}")
            return {}