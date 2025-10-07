from fastapi import APIRouter, HTTPException, Query
from typing import Dict, List, Optional
from services.ai_financial_advisor import AIFinancialAdvisor
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/ai-advisor", tags=["AI Financial Advisor"])

@router.post("/portfolio-recommendations")
async def get_portfolio_recommendations(
    user_profile: Dict,
    current_holdings: List[Dict]
):
    """
    Get AI-powered portfolio recommendations based on real market data
    """
    try:
        async with AIFinancialAdvisor() as advisor:
            recommendations = await advisor.get_portfolio_recommendations(
                user_profile, current_holdings
            )
            return recommendations
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error in portfolio recommendations: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/investment-opportunities")
async def get_investment_opportunities(
    risk_tolerance: str = Query(..., description="Risk tolerance: conservative, moderate, aggressive"),
    investment_amount: float = Query(..., description="Investment amount in USD")
):
    """
    Find real investment opportunities based on market analysis
    """
    try:
        async with AIFinancialAdvisor() as advisor:
            opportunities = await advisor.get_investment_opportunities(
                risk_tolerance, investment_amount
            )
            return opportunities
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error in investment opportunities: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.post("/financial-health-score")
async def get_financial_health_score(financial_data: Dict):
    """
    Calculate comprehensive financial health score using real metrics
    """
    try:
        async with AIFinancialAdvisor() as advisor:
            health_score = await advisor.get_financial_health_score(financial_data)
            return health_score
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error in financial health score: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/market-analysis")
async def get_market_analysis():
    """
    Get comprehensive market analysis with real data sources
    """
    try:
        from services.market_data_service import MarketDataService

        async with MarketDataService() as market_data:
            indices = await market_data.get_market_indices()
            commodities = await market_data.get_commodities_data()
            economic_indicators = await market_data.get_economic_indicators()
            sentiment = await market_data.get_market_sentiment()

            return {
                "market_indices": indices,
                "commodities": commodities,
                "economic_indicators": economic_indicators,
                "market_sentiment": sentiment,
                "data_sources": [
                    "Alpha Vantage", "Finnhub", "Twelve Data", "Polygon.io",
                    "Federal Reserve FRED", "Bureau of Labor Statistics",
                    "Alternative.me Fear & Greed Index"
                ],
                "last_updated": "2025-10-05T03:45:52.858Z"
            }
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error in market analysis: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/currency-conversion")
async def get_currency_conversion(
    from_currency: str = Query(..., description="Source currency code (e.g., USD)"),
    to_currency: str = Query(..., description="Target currency code (e.g., EUR)"),
    amount: float = Query(1.0, description="Amount to convert")
):
    """
    Get real-time currency conversion rates
    """
    try:
        from services.market_data_service import MarketDataService

        async with MarketDataService() as market_data:
            conversion = await market_data.get_currency_conversion(
                from_currency.upper(), to_currency.upper(), amount
            )
            return conversion
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Error in currency conversion: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")