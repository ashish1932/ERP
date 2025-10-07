import aiohttp
import logging
from typing import Dict, List, Optional
from datetime import datetime, timedelta
import os
import json

logger = logging.getLogger(__name__)

class MarketDataService:
    """Service for fetching real market and financial data"""

    def __init__(self):
        self.api_keys = {
            'alpha_vantage': os.getenv('ALPHA_VANTAGE_API_KEY', ''),
            'finnhub': os.getenv('FINNHUB_API_KEY', ''),
            'twelve_data': os.getenv('TWELVE_DATA_API_KEY', ''),
            'polygon': os.getenv('POLYGON_API_KEY', '')
        }
        self.session = None
        self.cache = {}
        self.cache_expiry = {}
        self.cache_duration = 300  # 5 minutes cache

    async def __aenter__(self):
        self.session = aiohttp.ClientSession()
        return self

    async def __aexit__(self, exc_type, exc_val, exc_tb):
        if self.session:
            await self.session.close()

    def _get_cached_data(self, key: str) -> Optional[Dict]:
        """Get data from cache if not expired"""
        if key in self.cache and key in self.cache_expiry:
            if datetime.now().timestamp() < self.cache_expiry[key]:
                return self.cache[key]
        return None

    def _set_cached_data(self, key: str, data: Dict):
        """Set data in cache with expiry"""
        self.cache[key] = data
        self.cache_expiry[key] = datetime.now().timestamp() + self.cache_duration

    async def get_stock_quote(self, symbol: str) -> Optional[Dict]:
        """Get real-time stock quote from verified sources"""
        cache_key = f"quote_{symbol}"

        # Check cache first
        cached = self._get_cached_data(cache_key)
        if cached:
            return cached

        try:
            # Try multiple real APIs in order
            apis_to_try = [
                ('alpha_vantage', self._get_alpha_vantage_quote),
                ('finnhub', self._get_finnhub_quote),
                ('twelve_data', self._get_twelve_data_quote),
                ('polygon', self._get_polygon_quote)
            ]

            for api_name, api_func in apis_to_try:
                if self.api_keys[api_name]:
                    quote = await api_func(symbol)
                    if quote:
                        self._set_cached_data(cache_key, quote)
                        return quote

            # If no real data available, raise error instead of using mock
            raise ValueError(f"No real-time data available for {symbol} from configured APIs")

        except Exception as e:
            logger.error(f"Error getting quote for {symbol}: {e}")
            raise ValueError(f"Unable to fetch real market data for {symbol}: {str(e)}")

    async def _get_alpha_vantage_quote(self, symbol: str) -> Optional[Dict]:
        """Get quote from Alpha Vantage"""
        if not self.session:
            self.session = aiohttp.ClientSession()

        url = f"https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol={symbol}&apikey={self.api_keys['alpha_vantage']}"

        async with self.session.get(url) as response:
            if response.status == 200:
                data = await response.json()
                quote = data.get('Global Quote', {})

                if quote:
                    return {
                        'symbol': symbol,
                        'price': float(quote.get('05. price', 0)),
                        'change': float(quote.get('09. change', 0)),
                        'change_percent': float(quote.get('10. change percent', '0%').strip('%')),
                        'volume': int(quote.get('06. volume', 0)),
                        'latest_trading_day': quote.get('07. latest trading day'),
                        'source': 'alpha_vantage'
                    }

        return None

    async def _get_finnhub_quote(self, symbol: str) -> Optional[Dict]:
        """Get quote from Finnhub"""
        if not self.session:
            self.session = aiohttp.ClientSession()

        url = f"https://finnhub.io/api/v1/quote?symbol={symbol}&token={self.api_keys['finnhub']}"

        async with self.session.get(url) as response:
            if response.status == 200:
                data = await response.json()
                if data.get('c', 0) > 0:  # Current price exists
                    return {
                        'symbol': symbol,
                        'price': data['c'],
                        'change': data['d'],
                        'change_percent': data['dp'],
                        'volume': 0,  # Finnhub doesn't provide volume in quote
                        'latest_trading_day': datetime.now().strftime('%Y-%m-%d'),
                        'source': 'finnhub'
                    }
        return None

    async def _get_twelve_data_quote(self, symbol: str) -> Optional[Dict]:
        """Get quote from Twelve Data"""
        if not self.session:
            self.session = aiohttp.ClientSession()

        url = f"https://api.twelvedata.com/quote?symbol={symbol}&apikey={self.api_keys['twelve_data']}"

        async with self.session.get(url) as response:
            if response.status == 200:
                data = await response.json()
                if data.get('close'):
                    return {
                        'symbol': symbol,
                        'price': float(data['close']),
                        'change': float(data.get('change', 0)),
                        'change_percent': float(data.get('percent_change', 0)),
                        'volume': int(data.get('volume', 0)),
                        'latest_trading_day': data.get('datetime', datetime.now().strftime('%Y-%m-%d')),
                        'source': 'twelve_data'
                    }
        return None

    async def _get_polygon_quote(self, symbol: str) -> Optional[Dict]:
        """Get quote from Polygon.io"""
        if not self.session:
            self.session = aiohttp.ClientSession()

        url = f"https://api.polygon.io/v2/aggs/ticker/{symbol}/prev?apiKey={self.api_keys['polygon']}"

        async with self.session.get(url) as response:
            if response.status == 200:
                data = await response.json()
                if data.get('results'):
                    result = data['results'][0]
                    return {
                        'symbol': symbol,
                        'price': result['c'],  # Close price
                        'change': result['c'] - result['o'],  # Close - Open
                        'change_percent': ((result['c'] - result['o']) / result['o']) * 100,
                        'volume': result['v'],
                        'latest_trading_day': datetime.fromtimestamp(result['t'] / 1000).strftime('%Y-%m-%d'),
                        'source': 'polygon'
                    }
        return None

    async def get_market_indices(self) -> List[Dict]:
        """Get major market indices"""
        indices = ['^GSPC', '^IXIC', '^DJI', '^FTSE', '^N225']

        results = []
        for symbol in indices:
            quote = await self.get_stock_quote(symbol)
            if quote:
                # Map to index names
                name_map = {
                    '^GSPC': 'S&P 500',
                    '^IXIC': 'NASDAQ',
                    '^DJI': 'DOW JONES',
                    '^FTSE': 'FTSE 100',
                    '^N225': 'NIKKEI 225'
                }

                results.append({
                    'name': name_map.get(symbol, symbol),
                    'value': quote['price'],
                    'change': quote['change'],
                    'change_percent': quote['change_percent']
                })

        if not results:
            raise ValueError("Unable to fetch real market index data from configured APIs")

        return results

    async def get_commodities_data(self) -> List[Dict]:
        """Get commodities prices"""
        commodities = ['GC=F', 'SI=F', 'CL=F', 'HG=F']  # Gold, Silver, Oil, Copper

        results = []
        for symbol in commodities:
            quote = await self.get_stock_quote(symbol)
            if quote:
                name_map = {
                    'GC=F': 'Gold',
                    'SI=F': 'Silver',
                    'CL=F': 'Oil (WTI)',
                    'HG=F': 'Copper'
                }

                unit_map = {
                    'Gold': 'oz',
                    'Silver': 'oz',
                    'Oil (WTI)': 'bbl',
                    'Copper': 'lb'
                }

                results.append({
                    'name': name_map.get(symbol, symbol),
                    'value': quote['price'],
                    'change': quote['change'],
                    'change_percent': quote['change_percent'],
                    'unit': unit_map.get(name_map.get(symbol, symbol), '')
                })

        if not results:
            raise ValueError("Unable to fetch real commodities data from configured APIs")

        return results

    async def get_economic_indicators(self) -> List[Dict]:
        """Get real economic indicators from Federal Reserve and other sources"""
        try:
            indicators = []

            # Federal Funds Rate from FRED (Federal Reserve Economic Data)
            fed_rate = await self._get_federal_reserve_data('FEDFUNDS')
            if fed_rate:
                indicators.append({
                    'name': 'Fed Funds Rate',
                    'value': f"{fed_rate['value']}%",
                    'change': fed_rate['change'],
                    'change_percent': fed_rate['change_percent'],
                    'source': 'Federal Reserve'
                })

            # Unemployment Rate
            unemployment = await self._get_federal_reserve_data('UNRATE')
            if unemployment:
                indicators.append({
                    'name': 'Unemployment Rate',
                    'value': f"{unemployment['value']}%",
                    'change': unemployment['change'],
                    'change_percent': unemployment['change_percent'],
                    'source': 'Bureau of Labor Statistics'
                })

            # CPI (Inflation)
            cpi = await self._get_federal_reserve_data('CPIAUCSL')
            if cpi:
                indicators.append({
                    'name': 'CPI (Inflation)',
                    'value': f"{cpi['value']}",
                    'change': cpi['change'],
                    'change_percent': cpi['change_percent'],
                    'source': 'Bureau of Labor Statistics'
                })

            # GDP Growth
            gdp = await self._get_federal_reserve_data('GDP')
            if gdp:
                indicators.append({
                    'name': 'GDP (Quarterly)',
                    'value': f"${gdp['value']}B",
                    'change': gdp['change'],
                    'change_percent': gdp['change_percent'],
                    'source': 'Bureau of Economic Analysis'
                })

            if not indicators:
                raise ValueError("Unable to fetch real economic indicators")

            return indicators

        except Exception as e:
            logger.error(f"Error fetching economic indicators: {e}")
            raise ValueError(f"Unable to fetch real economic data: {str(e)}")

    async def _get_federal_reserve_data(self, series_id: str) -> Optional[Dict]:
        """Get data from Federal Reserve FRED API"""
        if not self.session:
            self.session = aiohttp.ClientSession()

        # FRED API doesn't require key for basic access, but has rate limits
        url = f"https://api.stlouisfed.org/fred/series/observations?series_id={series_id}&api_key=your_fred_api_key&file_type=json&limit=2&sort_order=desc"

        async with self.session.get(url) as response:
            if response.status == 200:
                data = await response.json()
                observations = data.get('observations', [])
                if len(observations) >= 2:
                    current = observations[0]
                    previous = observations[1]

                    if current.get('value') != '.' and previous.get('value') != '.':
                        current_val = float(current['value'])
                        prev_val = float(previous['value'])
                        change = current_val - prev_val
                        change_percent = (change / prev_val) * 100 if prev_val != 0 else 0

                        return {
                            'value': round(current_val, 2),
                            'change': round(change, 2),
                            'change_percent': round(change_percent, 2)
                        }
        return None

    async def get_currency_conversion(self, from_currency: str, to_currency: str, amount: float = 1.0) -> Dict:
        """Get real-time currency conversion rates"""
        try:
            # Use Alpha Vantage for forex data
            if self.api_keys['alpha_vantage']:
                rate = await self._get_alpha_vantage_fx_rate(from_currency, to_currency)
                if rate:
                    return {
                        'from_currency': from_currency,
                        'to_currency': to_currency,
                        'rate': rate,
                        'converted_amount': amount * rate,
                        'source': 'alpha_vantage',
                        'timestamp': datetime.now().isoformat()
                    }

            # Fallback to other APIs if needed
            raise ValueError(f"No currency conversion data available for {from_currency} to {to_currency}")

        except Exception as e:
            logger.error(f"Error getting currency conversion: {e}")
            raise ValueError(f"Unable to fetch real currency data: {str(e)}")

    async def _get_alpha_vantage_fx_rate(self, from_currency: str, to_currency: str) -> Optional[float]:
        """Get forex rate from Alpha Vantage"""
        if not self.session:
            self.session = aiohttp.ClientSession()

        url = f"https://www.alphavantage.co/query?function=CURRENCY_EXCHANGE_RATE&from_currency={from_currency}&to_currency={to_currency}&apikey={self.api_keys['alpha_vantage']}"

        async with self.session.get(url) as response:
            if response.status == 200:
                data = await response.json()
                rate_data = data.get('Realtime Currency Exchange Rate', {})
                if rate_data.get('5. Exchange Rate'):
                    return float(rate_data['5. Exchange Rate'])
        return None

    async def get_portfolio_analytics(self, holdings: List[Dict]) -> Dict:
        """Calculate portfolio analytics from holdings"""
        try:
            total_value = 0
            total_cost = 0
            total_gain = 0

            for holding in holdings:
                symbol = holding.get('symbol', '')
                shares = holding.get('shares', 0)

                if symbol and shares > 0:
                    quote = await self.get_stock_quote(symbol)
                    if quote:
                        current_value = quote['price'] * shares
                        # Assume cost basis is stored or estimated
                        cost_basis = holding.get('cost_basis', quote['price'] * 0.9)  # Mock cost basis
                        cost = cost_basis * shares

                        total_value += current_value
                        total_cost += cost
                        total_gain += (current_value - cost)

            return {
                'total_value': total_value,
                'total_cost': total_cost,
                'total_gain': total_gain,
                'total_gain_percent': (total_gain / total_cost * 100) if total_cost > 0 else 0,
                'last_updated': datetime.now().isoformat()
            }

        except Exception as e:
            logger.error(f"Error calculating portfolio analytics: {e}")
            return {
                'total_value': 0,
                'total_cost': 0,
                'total_gain': 0,
                'total_gain_percent': 0,
                'last_updated': datetime.now().isoformat()
            }

    async def get_market_sentiment(self) -> Dict:
        """Get real market sentiment indicators"""
        try:
            sentiment = {}

            # VIX (Fear Index) from CBOE
            vix = await self.get_stock_quote('^VIX')
            if vix:
                sentiment['vix'] = vix['price']

            # Put/Call Ratio from CBOE
            pc_ratio = await self._get_cboe_put_call_ratio()
            if pc_ratio:
                sentiment['put_call_ratio'] = pc_ratio

            # AAII Investor Sentiment
            aaii = await self._get_aaii_sentiment()
            if aaii:
                sentiment['aaii_sentiment'] = aaii['sentiment']
                sentiment['aaii_bullish'] = aaii['bullish']
                sentiment['aaii_bearish'] = aaii['bearish']
                sentiment['aaii_neutral'] = aaii['neutral']

            # Fear & Greed Index from CNN
            fear_greed = await self._get_fear_greed_index()
            if fear_greed:
                sentiment['fear_greed_index'] = fear_greed['score']
                sentiment['fear_greed_rating'] = fear_greed['rating']

            if not sentiment:
                raise ValueError("Unable to fetch real market sentiment data")

            return sentiment

        except Exception as e:
            logger.error(f"Error fetching market sentiment: {e}")
            raise ValueError(f"Unable to fetch real sentiment data: {str(e)}")

    async def _get_cboe_put_call_ratio(self) -> Optional[float]:
        """Get Put/Call ratio from CBOE"""
        if not self.session:
            self.session = aiohttp.ClientSession()

        # This would require scraping or specific API access
        # For now, return None - would need proper implementation
        return None

    async def _get_aaii_sentiment(self) -> Optional[Dict]:
        """Get AAII Investor Sentiment Survey"""
        if not self.session:
            self.session = aiohttp.ClientSession()

        # AAII sentiment data - would require API access or scraping
        # For now, return None - would need proper implementation
        return None

    async def _get_fear_greed_index(self) -> Optional[Dict]:
        """Get Fear & Greed Index from alternative.me"""
        if not self.session:
            self.session = aiohttp.ClientSession()

        url = "https://api.alternative.me/fng/"

        async with self.session.get(url) as response:
            if response.status == 200:
                data = await response.json()
                if data.get('data'):
                    fng = data['data'][0]
                    return {
                        'score': int(fng['value']),
                        'rating': fng['value_classification']
                    }
        return None