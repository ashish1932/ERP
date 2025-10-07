from fastapi import APIRouter, HTTPException, UploadFile, File
from typing import List, Dict, Optional
import pandas as pd
import io
import logging

from services.statistical_analysis_service import StatisticalAnalysisService
from services.data_preprocessing import MaintenanceDataPreprocessor

logger = logging.getLogger(__name__)

router = APIRouter()
stats_service = StatisticalAnalysisService()
data_processor = MaintenanceDataPreprocessor()

@router.post("/maintenance-analysis")
async def analyze_maintenance_data(file: Optional[UploadFile] = File(None), data: Optional[List[Dict]] = None):
    """Analyze maintenance data and return statistical insights"""
    try:
        df = None

        if file:
            # Process uploaded file
            content = await file.read()
            if file.filename.endswith('.csv'):
                df = pd.read_csv(io.StringIO(content.decode('utf-8')))
            elif file.filename.endswith('.xlsx'):
                df = pd.read_excel(io.BytesIO(content))
            else:
                raise HTTPException(status_code=400, detail="Unsupported file format. Use CSV or XLSX.")
        elif data:
            # Process JSON data
            df = pd.DataFrame(data)
        else:
            raise HTTPException(status_code=400, detail="Either file or data parameter is required")

        # Process and analyze data
        if not df.empty:
            # Standardize columns
            df = data_processor.load_maintenance_data_from_csv.__wrapped__(data_processor, io.StringIO(df.to_csv(index=False)))

            # Perform analysis
            analysis = stats_service.analyze_maintenance_patterns(df)

            return {
                "analysis": analysis,
                "data_summary": {
                    "rows": len(df),
                    "columns": list(df.columns),
                    "date_range": {
                        "start": df['date'].min().isoformat() if 'date' in df.columns else None,
                        "end": df['date'].max().isoformat() if 'date' in df.columns else None
                    }
                }
            }

    except Exception as e:
        logger.error(f"Error in maintenance analysis: {e}")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

@router.post("/predictive-modeling-analysis")
async def analyze_predictive_modeling(file: UploadFile = File(...)):
    """Analyze data for predictive modeling insights"""
    try:
        content = await file.read()

        if file.filename.endswith('.csv'):
            df = pd.read_csv(io.StringIO(content.decode('utf-8')))
        elif file.filename.endswith('.xlsx'):
            df = pd.read_excel(io.BytesIO(content))
        else:
            raise HTTPException(status_code=400, detail="Unsupported file format. Use CSV or XLSX.")

        # Assume last column is target
        if len(df.columns) < 2:
            raise HTTPException(status_code=400, detail="Data must have at least 2 columns")

        features = df.iloc[:, :-1]
        target = df.iloc[:, -1]

        # Perform analysis
        analysis = stats_service.perform_predictive_modeling_analysis(features, target)

        return {
            "analysis": analysis,
            "feature_summary": {
                "num_features": len(features.columns),
                "feature_names": list(features.columns),
                "target_name": df.columns[-1],
                "samples": len(df)
            }
        }

    except Exception as e:
        logger.error(f"Error in predictive modeling analysis: {e}")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

@router.post("/usage-patterns-analysis")
async def analyze_usage_patterns(file: UploadFile = File(...)):
    """Analyze vehicle usage patterns"""
    try:
        content = await file.read()

        if file.filename.endswith('.csv'):
            df = pd.read_csv(io.StringIO(content.decode('utf-8')))
        elif file.filename.endswith('.xlsx'):
            df = pd.read_excel(io.BytesIO(content))
        else:
            raise HTTPException(status_code=400, detail="Unsupported file format. Use CSV or XLSX.")

        # Process usage data
        df = data_processor.load_usage_data_from_csv.__wrapped__(data_processor, io.StringIO(df.to_csv(index=False)))

        # Perform analysis
        analysis = stats_service.analyze_vehicle_usage_patterns(df)

        return {
            "analysis": analysis,
            "data_summary": {
                "rows": len(df),
                "columns": list(df.columns),
                "vehicles": df['vehicle_id'].nunique() if 'vehicle_id' in df.columns else 0
            }
        }

    except Exception as e:
        logger.error(f"Error in usage patterns analysis: {e}")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

@router.post("/generate-insights")
async def generate_predictive_insights(
    maintenance_file: Optional[UploadFile] = File(None),
    usage_file: Optional[UploadFile] = File(None),
    modeling_file: Optional[UploadFile] = File(None)
):
    """Generate comprehensive predictive maintenance insights"""
    try:
        maintenance_analysis = {}
        usage_analysis = {}
        modeling_analysis = {}

        # Analyze maintenance data
        if maintenance_file:
            content = await maintenance_file.read()
            if maintenance_file.filename.endswith('.csv'):
                maint_df = pd.read_csv(io.StringIO(content.decode('utf-8')))
                maint_df = data_processor.load_maintenance_data_from_csv.__wrapped__(
                    data_processor, io.StringIO(maint_df.to_csv(index=False))
                )
                maintenance_analysis = stats_service.analyze_maintenance_patterns(maint_df)

        # Analyze usage data
        if usage_file:
            content = await usage_file.read()
            if usage_file.filename.endswith('.csv'):
                usage_df = pd.read_csv(io.StringIO(content.decode('utf-8')))
                usage_df = data_processor.load_usage_data_from_csv.__wrapped__(
                    data_processor, io.StringIO(usage_df.to_csv(index=False))
                )
                usage_analysis = stats_service.analyze_vehicle_usage_patterns(usage_df)

        # Analyze modeling data
        if modeling_file:
            content = await modeling_file.read()
            if modeling_file.filename.endswith('.csv'):
                model_df = pd.read_csv(io.StringIO(content.decode('utf-8')))
                if len(model_df.columns) >= 2:
                    features = model_df.iloc[:, :-1]
                    target = model_df.iloc[:, -1]
                    modeling_analysis = stats_service.perform_predictive_modeling_analysis(features, target)

        # Generate insights
        insights = stats_service.generate_predictive_insights(
            maintenance_analysis, modeling_analysis, usage_analysis
        )

        # Calculate KPIs
        kpis = {}
        if maintenance_analysis and 'total_maintenance_events' in maintenance_analysis:
            # Create sample dataframes for KPI calculation
            maint_df = pd.DataFrame()  # Would need actual data
            usage_df = pd.DataFrame() if usage_analysis else None
            kpis = stats_service.calculate_kpis(maint_df, usage_df)

        return {
            "insights": insights,
            "kpis": kpis,
            "analysis_summary": {
                "maintenance_analyzed": bool(maintenance_analysis),
                "usage_analyzed": bool(usage_analysis),
                "modeling_analyzed": bool(modeling_analysis)
            }
        }

    except Exception as e:
        logger.error(f"Error generating insights: {e}")
        raise HTTPException(status_code=500, detail=f"Insights generation failed: {str(e)}")

@router.get("/kpi-dashboard")
async def get_kpi_dashboard():
    """Get KPI dashboard data"""
    try:
        # This would typically fetch from database
        # For now, return sample KPIs
        sample_kpis = {
            "mean_time_between_failures": 245.5,
            "preventive_maintenance_ratio": 0.78,
            "failure_rate": 0.22,
            "total_maintenance_cost": 125000,
            "average_cost_per_event": 850,
            "cost_per_mileage": 0.15,
            "total_fleet_mileage": 850000,
            "average_daily_mileage": 45.2,
            "fleet_fuel_efficiency": 8.5
        }

        return {
            "kpis": sample_kpis,
            "last_updated": pd.Timestamp.now().isoformat(),
            "period": "Last 30 days"
        }

    except Exception as e:
        logger.error(f"Error getting KPI dashboard: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve KPI data")

@router.post("/correlation-analysis")
async def perform_correlation_analysis(file: UploadFile = File(...)):
    """Perform correlation analysis on dataset"""
    try:
        content = await file.read()

        if file.filename.endswith('.csv'):
            df = pd.read_csv(io.StringIO(content.decode('utf-8')))
        elif file.filename.endswith('.xlsx'):
            df = pd.read_excel(io.BytesIO(content))
        else:
            raise HTTPException(status_code=400, detail="Unsupported file format. Use CSV or XLSX.")

        # Calculate correlations
        numeric_df = df.select_dtypes(include=[np.number])
        correlation_matrix = numeric_df.corr()

        # Find highly correlated pairs
        high_corr_pairs = []
        for i in range(len(correlation_matrix.columns)):
            for j in range(i+1, len(correlation_matrix.columns)):
                corr_value = correlation_matrix.iloc[i, j]
                if abs(corr_value) > 0.7:  # High correlation threshold
                    high_corr_pairs.append({
                        'variable1': correlation_matrix.columns[i],
                        'variable2': correlation_matrix.columns[j],
                        'correlation': corr_value
                    })

        return {
            "correlation_matrix": correlation_matrix.to_dict(),
            "high_correlations": high_corr_pairs,
            "summary": {
                "variables_analyzed": len(numeric_df.columns),
                "total_pairs": len(correlation_matrix.columns) * (len(correlation_matrix.columns) - 1) // 2,
                "high_correlation_pairs": len(high_corr_pairs)
            }
        }

    except Exception as e:
        logger.error(f"Error in correlation analysis: {e}")
        raise HTTPException(status_code=500, detail=f"Correlation analysis failed: {str(e)}")