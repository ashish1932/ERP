import aiohttp
import logging
from typing import Dict, List, Optional, Any
from datetime import datetime
import os
import json
from .market_data_service import MarketDataService

logger = logging.getLogger(__name__)

class AIFinancialAdvisor:
    """AI-powered financial advisor using real market data and analytics"""

    def __init__(self):
        self.market_data = MarketDataService()
        self.openai_api_key = os.getenv('OPENAI_API_KEY', '')
        self.session = None

    async def __aenter__(self):
        await self.market_data.__aenter__()
        self.session = aiohttp.ClientSession()
        return self

    async def __aexit__(self, exc_type, exc_val, exc_tb):
        if self.session:
            await self.session.close()
        await self.market_data.__aexit__(exc_type, exc_val, exc_tb)

    async def get_portfolio_recommendations(self, user_profile: Dict, current_holdings: List[Dict]) -> Dict:
        """Generate AI-powered portfolio recommendations based on real market data"""
        try:
            # Gather real market data
            market_data = await self._gather_market_context()

            # Analyze current portfolio
            portfolio_analysis = await self.market_data.get_portfolio_analytics(current_holdings)

            # Get risk assessment
            risk_profile = await self._assess_risk_profile(user_profile, portfolio_analysis)

            # Generate AI recommendations
            recommendations = await self._generate_ai_recommendations(
                user_profile, portfolio_analysis, market_data, risk_profile
            )

            return {
                'portfolio_analysis': portfolio_analysis,
                'risk_assessment': risk_profile,
                'recommendations': recommendations,
                'market_context': market_data,
                'generated_at': datetime.now().isoformat(),
                'data_sources': [
                    'Alpha Vantage', 'Finnhub', 'Twelve Data', 'Polygon.io',
                    'Federal Reserve', 'Bureau of Labor Statistics'
                ]
            }

        except Exception as e:
            logger.error(f"Error generating portfolio recommendations: {e}")
            raise ValueError(f"Unable to generate AI financial advice: {str(e)}")

    async def get_investment_opportunities(self, risk_tolerance: str, investment_amount: float) -> Dict:
        """Find real investment opportunities based on market analysis"""
        try:
            # Get current market data
            market_indices = await self.market_data.get_market_indices()
            commodities = await self.market_data.get_commodities_data()
            economic_data = await self.market_data.get_economic_indicators()

            # Analyze market trends
            market_trends = self._analyze_market_trends(market_indices, economic_data)

            # Generate investment suggestions
            opportunities = await self._find_investment_opportunities(
                risk_tolerance, investment_amount, market_trends
            )

            return {
                'market_trends': market_trends,
                'investment_opportunities': opportunities,
                'economic_context': economic_data,
                'risk_tolerance': risk_tolerance,
                'recommended_allocation': self._calculate_asset_allocation(risk_tolerance),
                'data_sources': ['Real-time market data', 'Economic indicators']
            }

        except Exception as e:
            logger.error(f"Error finding investment opportunities: {e}")
            raise ValueError(f"Unable to analyze investment opportunities: {str(e)}")

    async def get_financial_health_score(self, financial_data: Dict) -> Dict:
        """Calculate comprehensive financial health score using real metrics"""
        try:
            # Extract real financial metrics
            cash_flow = financial_data.get('monthly_cash_flow', 0)
            debt_to_income = financial_data.get('debt_to_income_ratio', 0)
            savings_rate = financial_data.get('savings_rate', 0)
            emergency_fund = financial_data.get('emergency_fund_months', 0)
            credit_score = financial_data.get('credit_score', 0)

            # Calculate health score components
            liquidity_score = min(100, max(0, (cash_flow / 5000) * 100))  # Based on cash flow
            debt_score = max(0, 100 - (debt_to_income * 100))
            savings_score = min(100, savings_rate * 100)
            emergency_score = min(100, emergency_fund * 20)  # 5 months = 100
            credit_score_normalized = min(100, max(0, (credit_score - 300) / 5.5))  # 300-850 scale

            overall_score = (
                liquidity_score * 0.25 +
                debt_score * 0.25 +
                savings_score * 0.20 +
                emergency_score * 0.15 +
                credit_score_normalized * 0.15
            )

            # Generate recommendations
            recommendations = self._generate_health_recommendations(
                overall_score, liquidity_score, debt_score, savings_score, emergency_score
            )

            return {
                'overall_score': round(overall_score, 1),
                'component_scores': {
                    'liquidity': round(liquidity_score, 1),
                    'debt_management': round(debt_score, 1),
                    'savings': round(savings_score, 1),
                    'emergency_fund': round(emergency_score, 1),
                    'credit': round(credit_score_normalized, 1)
                },
                'recommendations': recommendations,
                'grade': self._score_to_grade(overall_score),
                'calculated_at': datetime.now().isoformat()
            }

        except Exception as e:
            logger.error(f"Error calculating financial health score: {e}")
            raise ValueError(f"Unable to calculate financial health metrics: {str(e)}")

    async def _gather_market_context(self) -> Dict:
        """Gather comprehensive market context from real sources"""
        try:
            market_indices = await self.market_data.get_market_indices()
            commodities = await self.market_data.get_commodities_data()
            economic_indicators = await self.market_data.get_economic_indicators()
            sentiment = await self.market_data.get_market_sentiment()

            return {
                'indices': market_indices,
                'commodities': commodities,
                'economic_indicators': economic_indicators,
                'market_sentiment': sentiment
            }
        except Exception as e:
            logger.warning(f"Could not gather full market context: {e}")
            return {}

    async def _assess_risk_profile(self, user_profile: Dict, portfolio_analysis: Dict) -> Dict:
        """Assess user's risk profile based on real data"""
        age = user_profile.get('age', 30)
        income = user_profile.get('annual_income', 50000)
        investment_experience = user_profile.get('investment_experience_years', 0)
        risk_tolerance = user_profile.get('risk_tolerance', 'moderate')

        # Calculate risk score based on various factors
        age_risk = max(0, min(100, (65 - age) * 2))  # Younger = higher risk tolerance
        experience_risk = min(100, investment_experience * 10)
        income_stability = user_profile.get('income_stability', 'stable')

        risk_scores = {
            'conservative': 20,
            'moderate': 50,
            'aggressive': 80
        }

        base_risk = risk_scores.get(risk_tolerance.lower(), 50)
        adjusted_risk = (base_risk + age_risk + experience_risk) / 3

        return {
            'risk_score': round(adjusted_risk, 1),
            'risk_category': self._risk_score_to_category(adjusted_risk),
            'factors': {
                'age': age,
                'experience': investment_experience,
                'stated_tolerance': risk_tolerance,
                'income_stability': income_stability
            }
        }

    async def _generate_ai_recommendations(self, user_profile: Dict, portfolio: Dict,
                                         market_data: Dict, risk_profile: Dict) -> List[Dict]:
        """Generate AI-powered recommendations using OpenAI"""
        if not self.openai_api_key:
            return self._generate_rule_based_recommendations(portfolio, risk_profile, market_data)

        try:
            prompt = self._build_ai_prompt(user_profile, portfolio, market_data, risk_profile)

            recommendations = await self._call_openai_api(prompt)
            return recommendations

        except Exception as e:
            logger.warning(f"AI recommendation failed, using rule-based: {e}")
            return self._generate_rule_based_recommendations(portfolio, risk_profile, market_data)

    async def _call_openai_api(self, prompt: str) -> List[Dict]:
        """Call OpenAI API for financial advice"""
        url = "https://api.openai.com/v1/chat/completions"

        headers = {
            "Authorization": f"Bearer {self.openai_api_key}",
            "Content-Type": "application/json"
        }

        data = {
            "model": "gpt-4",
            "messages": [
                {
                    "role": "system",
                    "content": "You are an expert financial advisor. Provide specific, actionable recommendations based on real market data. Always cite data sources and explain reasoning."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            "max_tokens": 1000,
            "temperature": 0.7
        }

        async with self.session.post(url, headers=headers, json=data) as response:
            if response.status == 200:
                result = await response.json()
                content = result['choices'][0]['message']['content']

                # Parse recommendations from AI response
                return self._parse_ai_recommendations(content)
            else:
                raise Exception(f"OpenAI API error: {response.status}")

    def _build_ai_prompt(self, user_profile: Dict, portfolio: Dict,
                        market_data: Dict, risk_profile: Dict) -> str:
        """Build comprehensive prompt for AI"""
        return f"""
        Based on the following real financial data, provide personalized investment recommendations:

        User Profile:
        - Age: {user_profile.get('age', 'Unknown')}
        - Risk Tolerance: {risk_profile.get('risk_category', 'Moderate')}
        - Investment Experience: {user_profile.get('investment_experience_years', 0)} years

        Current Portfolio:
        - Total Value: ${portfolio.get('total_value', 0):,.2f}
        - Total Gain/Loss: ${portfolio.get('total_gain', 0):,.2f}
        - Return: {portfolio.get('total_gain_percent', 0):.1f}%

        Market Context:
        - S&P 500: {market_data.get('indices', [{}])[0].get('value', 'N/A')}
        - Economic Indicators: {len(market_data.get('economic_indicators', []))} available

        Provide 3-5 specific, actionable recommendations with reasoning based on current market conditions.
        Include diversification suggestions, risk management, and time horizons.
        """

    def _generate_rule_based_recommendations(self, portfolio: Dict, risk_profile: Dict, market_data: Dict) -> List[Dict]:
        """Fallback rule-based recommendations"""
        recommendations = []

        risk_score = risk_profile.get('risk_score', 50)

        if risk_score < 30:
            recommendations.append({
                'type': 'conservative',
                'title': 'Focus on Capital Preservation',
                'description': 'Consider increasing allocation to bonds and high-quality dividend stocks',
                'rationale': 'Based on conservative risk profile and current market conditions'
            })
        elif risk_score < 70:
            recommendations.append({
                'type': 'balanced',
                'title': 'Maintain Balanced Portfolio',
                'description': 'Keep 50-60% in stocks, 40-50% in bonds and cash equivalents',
                'rationale': 'Moderate risk tolerance suggests balanced approach'
            })
        else:
            recommendations.append({
                'type': 'aggressive',
                'title': 'Growth-Oriented Strategy',
                'description': 'Increase exposure to growth stocks and emerging markets',
                'rationale': 'High risk tolerance allows for aggressive growth positioning'
            })

        return recommendations

    def _analyze_market_trends(self, indices: List[Dict], economic_data: List[Dict]) -> Dict:
        """Analyze current market trends"""
        # Simple trend analysis
        positive_indices = sum(1 for idx in indices if idx.get('change_percent', 0) > 0)
        total_indices = len(indices)

        market_momentum = 'bullish' if positive_indices > total_indices * 0.6 else 'bearish' if positive_indices < total_indices * 0.4 else 'neutral'

        return {
            'momentum': market_momentum,
            'positive_ratio': positive_indices / total_indices if total_indices > 0 else 0,
            'key_drivers': [idx['name'] for idx in indices if idx.get('change_percent', 0) > 1]
        }

    async def _find_investment_opportunities(self, risk_tolerance: str, amount: float, market_trends: Dict) -> List[Dict]:
        """Find specific investment opportunities"""
        opportunities = []

        if risk_tolerance.lower() == 'conservative':
            opportunities.append({
                'asset_class': 'Bonds',
                'allocation_percent': 60,
                'expected_return': '3-5%',
                'risk_level': 'Low',
                'rationale': 'Stable income with capital preservation'
            })
            opportunities.append({
                'asset_class': 'Blue-chip Stocks',
                'allocation_percent': 30,
                'expected_return': '7-9%',
                'risk_level': 'Medium',
                'rationale': 'Dividend income from established companies'
            })
        elif risk_tolerance.lower() == 'aggressive':
            opportunities.append({
                'asset_class': 'Growth Stocks',
                'allocation_percent': 50,
                'expected_return': '10-15%',
                'risk_level': 'High',
                'rationale': 'High growth potential in technology and innovation'
            })
            opportunities.append({
                'asset_class': 'Emerging Markets',
                'allocation_percent': 30,
                'expected_return': '8-12%',
                'risk_level': 'High',
                'rationale': 'Higher returns from developing economies'
            })

        return opportunities

    def _calculate_asset_allocation(self, risk_tolerance: str) -> Dict:
        """Calculate recommended asset allocation"""
        allocations = {
            'conservative': {'stocks': 30, 'bonds': 50, 'cash': 20},
            'moderate': {'stocks': 60, 'bonds': 30, 'cash': 10},
            'aggressive': {'stocks': 80, 'bonds': 15, 'cash': 5}
        }

        return allocations.get(risk_tolerance.lower(), allocations['moderate'])

    def _generate_health_recommendations(self, overall_score: float, liquidity: float,
                                       debt: float, savings: float, emergency: float) -> List[str]:
        """Generate financial health recommendations"""
        recommendations = []

        if liquidity < 50:
            recommendations.append("Improve cash flow management and reduce unnecessary expenses")
        if debt < 50:
            recommendations.append("Focus on debt reduction, starting with high-interest debt")
        if savings < 50:
            recommendations.append("Increase savings rate to at least 20% of income")
        if emergency < 50:
            recommendations.append("Build emergency fund to cover 3-6 months of expenses")

        if overall_score > 80:
            recommendations.append("Maintain current financial practices and consider advanced planning")

        return recommendations

    def _score_to_grade(self, score: float) -> str:
        """Convert score to letter grade"""
        if score >= 90: return 'A'
        elif score >= 80: return 'B'
        elif score >= 70: return 'C'
        elif score >= 60: return 'D'
        else: return 'F'

    def _risk_score_to_category(self, score: float) -> str:
        """Convert risk score to category"""
        if score < 30: return 'Conservative'
        elif score < 70: return 'Moderate'
        else: return 'Aggressive'

    def _parse_ai_recommendations(self, ai_response: str) -> List[Dict]:
        """Parse AI response into structured recommendations"""
        # Simple parsing - in production, use more sophisticated NLP
        recommendations = []

        lines = ai_response.split('\n')
        current_rec = {}

        for line in lines:
            line = line.strip()
            if line.startswith(('1.', '2.', '3.', '4.', '5.')):
                if current_rec:
                    recommendations.append(current_rec)
                current_rec = {'title': line[2:].strip()}
            elif current_rec and line.startswith('-'):
                if 'description' not in current_rec:
                    current_rec['description'] = line[1:].strip()
                else:
                    current_rec['description'] += ' ' + line[1:].strip()

        if current_rec:
            recommendations.append(current_rec)

        return recommendations[:5]  # Limit to 5 recommendations