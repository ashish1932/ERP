from fastapi import APIRouter, HTTPException
from typing import List, Dict
import logging

from services.market_data_service import MarketDataService

logger = logging.getLogger(__name__)

router = APIRouter()

@router.get("/stock/{symbol}")
async def get_stock_quote(symbol: str):
    """Get real-time stock quote"""
    try:
        async with MarketDataService() as service:
            quote = await service.get_stock_quote(symbol.upper())
            if not quote:
                raise HTTPException(status_code=404, detail=f"Stock symbol {symbol} not found")
            return quote
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting stock quote for {symbol}: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch stock data")

@router.get("/indices")
async def get_market_indices():
    """Get major market indices"""
    try:
        async with MarketDataService() as service:
            indices = await service.get_market_indices()
            return {"indices": indices}
    except Exception as e:
        logger.error(f"Error getting market indices: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch market indices")

@router.get("/commodities")
async def get_commodities():
    """Get commodities prices"""
    try:
        async with MarketDataService() as service:
            commodities = await service.get_commodities_data()
            return {"commodities": commodities}
    except Exception as e:
        logger.error(f"Error getting commodities data: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch commodities data")

@router.get("/economic-indicators")
async def get_economic_indicators():
    """Get economic indicators"""
    try:
        async with MarketDataService() as service:
            indicators = await service.get_economic_indicators()
            return {"indicators": indicators}
    except Exception as e:
        logger.error(f"Error getting economic indicators: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch economic indicators")

@router.get("/sentiment")
async def get_market_sentiment():
    """Get market sentiment indicators"""
    try:
        async with MarketDataService() as service:
            sentiment = await service.get_market_sentiment()
            return sentiment
    except Exception as e:
        logger.error(f"Error getting market sentiment: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch market sentiment")

@router.post("/portfolio-analytics")
async def get_portfolio_analytics(holdings: List[Dict]):
    """Calculate portfolio analytics"""
    try:
        async with MarketDataService() as service:
            analytics = await service.get_portfolio_analytics(holdings)
            return analytics
    except Exception as e:
        logger.error(f"Error calculating portfolio analytics: {e}")
        raise HTTPException(status_code=500, detail="Failed to calculate portfolio analytics")

@router.get("/market-overview")
async def get_market_overview():
    """Get comprehensive market overview"""
    try:
        async with MarketDataService() as service:
            indices = await service.get_market_indices()
            commodities = await service.get_commodities_data()
            sentiment = await service.get_market_sentiment()
            indicators = await service.get_economic_indicators()

            return {
                "indices": indices,
                "commodities": commodities,
                "sentiment": sentiment,
                "economic_indicators": indicators,
                "last_updated": service._get_current_time_iso()
            }
    except Exception as e:
        logger.error(f"Error getting market overview: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch market overview")