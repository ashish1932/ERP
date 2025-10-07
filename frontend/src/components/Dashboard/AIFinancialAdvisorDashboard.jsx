import React, { useState, useEffect } from 'react';
import {
  Brain,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Target,
  Shield,
  BarChart3,
  PieChart,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Clock,
  Zap,
  Eye,
  Settings,
  FileText,
  Lightbulb,
  Award,
  Activity
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Area,
  AreaChart,
  ComposedChart,
  Scatter,
  ScatterChart,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';

const AIFinancialAdvisorDashboard = ({ onNavigate }) => {
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [activeTab, setActiveTab] = useState('overview');

  // AI Advisor Data
  const [portfolioRecommendations, setPortfolioRecommendations] = useState(null);
  const [investmentOpportunities, setInvestmentOpportunities] = useState(null);
  const [financialHealthScore, setFinancialHealthScore] = useState(null);
  const [marketAnalysis, setMarketAnalysis] = useState(null);

  // User profile for demo
  const userProfile = {
    age: 35,
    annual_income: 85000,
    risk_tolerance: 'moderate',
    investment_experience_years: 8,
    income_stability: 'stable'
  };

  // Sample portfolio holdings
  const sampleHoldings = [
    { symbol: 'AAPL', shares: 50, cost_basis: 150.00 },
    { symbol: 'MSFT', shares: 30, cost_basis: 280.00 },
    { symbol: 'GOOGL', shares: 20, cost_basis: 120.00 },
    { symbol: 'VTI', shares: 100, cost_basis: 180.00 }
  ];

  // Fetch AI advisor data
  const fetchAdvisorData = async () => {
    try {
      setLoading(true);

      // Fetch market analysis
      const marketRes = await fetch('http://localhost:8000/api/ai-advisor/market-analysis');
      if (marketRes.ok) {
        const marketData = await marketRes.json();
        setMarketAnalysis(marketData);
      }

      // Get portfolio recommendations
      const portfolioRes = await fetch('http://localhost:8000/api/ai-advisor/portfolio-recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_profile: userProfile,
          current_holdings: sampleHoldings
        })
      });
      if (portfolioRes.ok) {
        const portfolioData = await portfolioRes.json();
        setPortfolioRecommendations(portfolioData);
      }

      // Get investment opportunities
      const opportunitiesRes = await fetch('http://localhost:8000/api/ai-advisor/investment-opportunities?risk_tolerance=moderate&investment_amount=10000');
      if (opportunitiesRes.ok) {
        const opportunitiesData = await opportunitiesRes.json();
        setInvestmentOpportunities(opportunitiesData);
      }

      // Get financial health score
      const healthRes = await fetch('http://localhost:8000/api/ai-advisor/financial-health-score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          monthly_cash_flow: 5500,
          debt_to_income_ratio: 0.25,
          savings_rate: 0.15,
          emergency_fund_months: 4,
          credit_score: 750
        })
      });
      if (healthRes.ok) {
        const healthData = await healthRes.json();
        setFinancialHealthScore(healthData);
      }

      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error fetching AI advisor data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdvisorData();
    const interval = setInterval(fetchAdvisorData, 300000); // Update every 5 minutes
    return () => clearInterval(interval);
  }, []);

  const refreshData = () => {
    fetchAdvisorData();
  };

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

  // Safe data access
  const safePortfolio = portfolioRecommendations || {};
  const safeOpportunities = investmentOpportunities || {};
  const safeHealth = financialHealthScore || {};
  const safeMarket = marketAnalysis || {};

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'portfolio', label: 'Portfolio AI', icon: Brain },
    { id: 'opportunities', label: 'Opportunities', icon: Target },
    { id: 'health', label: 'Financial Health', icon: Shield },
    { id: 'market', label: 'Market Analysis', icon: Activity }
  ];

  return (
    <div className="p-6 space-y-6 bg-gradient-to-br from-blue-50 to-indigo-50 min-h-full">
      {/* Enhanced Header */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Brain className="w-8 h-8 text-blue-600" />
              </div>
              AI Financial Advisor
            </h1>
            <p className="text-gray-600 mt-1">AI-powered financial insights and personalized recommendations</p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              AI Analysis Active
            </div>
            <span className="text-sm text-gray-500 hidden sm:block">
              Updated: {lastUpdated.toLocaleTimeString()}
            </span>
            <button
              onClick={refreshData}
              disabled={loading}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-200 disabled:opacity-50 shadow-sm"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh AI Analysis
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="mt-6 border-b border-gray-200">
          <nav className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Key AI Insights */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl shadow-sm border border-blue-200">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-blue-200 rounded-lg">
                  <Brain className="w-6 h-6 text-blue-700" />
                </div>
                <div className="flex items-center gap-1">
                  <CheckCircle className="w-4 h-4 text-blue-600" />
                  <span className="text-xs font-medium text-blue-700">AI Active</span>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Portfolio Risk Score</p>
                <p className="text-3xl font-bold text-blue-700">
                  {safePortfolio.risk_assessment?.risk_score || 'N/A'}
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Shield className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-medium text-blue-600">
                      {safePortfolio.risk_assessment?.risk_category || 'Analyzing...'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl shadow-sm border border-green-200">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-green-200 rounded-lg">
                  <Award className="w-6 h-6 text-green-700" />
                </div>
                <div className="flex items-center gap-1">
                  <TrendingUp className="w-4 h-4 text-green-600" />
                  <span className="text-xs font-medium text-green-700">Excellent</span>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Financial Health Score</p>
                <p className="text-3xl font-bold text-green-700">
                  {safeHealth.overall_score || 'N/A'}
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <span className="text-sm font-medium text-green-600">Grade: {safeHealth.grade || 'N/A'}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-xl shadow-sm border border-purple-200">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-purple-200 rounded-lg">
                  <Target className="w-6 h-6 text-purple-700" />
                </div>
                <div className="flex items-center gap-1">
                  <Lightbulb className="w-4 h-4 text-purple-600" />
                  <span className="text-xs font-medium text-purple-700">Opportunities</span>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Investment Opportunities</p>
                <p className="text-3xl font-bold text-purple-700">
                  {safeOpportunities.investment_opportunities?.length || 0}
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <span className="text-sm font-medium text-purple-600">
                      ${safeOpportunities.recommended_allocation ? '10k' : 'Analyzing...'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-xl shadow-sm border border-orange-200">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-orange-200 rounded-lg">
                  <Activity className="w-6 h-6 text-orange-700" />
                </div>
                <div className="flex items-center gap-1">
                  <Zap className="w-4 h-4 text-orange-600" />
                  <span className="text-xs font-medium text-orange-700">Live Data</span>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Market Indicators</p>
                <p className="text-3xl font-bold text-orange-700">
                  {safeMarket.market_indices?.length || 0}
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <span className="text-sm font-medium text-orange-600">
                      {safeMarket.market_sentiment?.fear_greed_index || 'N/A'} F&G
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* AI Recommendations Summary */}
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Lightbulb className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">AI Recommendations Summary</h3>
                <p className="text-sm text-gray-600">Key insights from your financial analysis</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Portfolio Recommendations</h4>
                {safePortfolio.recommendations?.slice(0, 3).map((rec, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                    <div>
                      <p className="font-medium text-gray-900">{rec.title}</p>
                      <p className="text-sm text-gray-600">{rec.description}</p>
                    </div>
                  </div>
                )) || <p className="text-gray-500">Analyzing portfolio...</p>}
              </div>

              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Financial Health Insights</h4>
                {safeHealth.recommendations?.slice(0, 3).map((rec, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                    <div>
                      <p className="font-medium text-gray-900">{rec}</p>
                    </div>
                  </div>
                )) || <p className="text-gray-500">Calculating health score...</p>}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'portfolio' && (
        <div className="space-y-6">
          {/* Portfolio Analysis */}
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Brain className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">AI Portfolio Analysis</h3>
                <p className="text-sm text-gray-600">Intelligent portfolio recommendations based on real market data</p>
              </div>
            </div>

            {safePortfolio.portfolio_analysis && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-gray-900">
                    ${safePortfolio.portfolio_analysis.total_value?.toLocaleString() || '0'}
                  </p>
                  <p className="text-sm text-gray-600">Total Value</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-gray-900">
                    ${safePortfolio.portfolio_analysis.total_gain?.toLocaleString() || '0'}
                  </p>
                  <p className="text-sm text-gray-600">Total Gain/Loss</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-gray-900">
                    {safePortfolio.portfolio_analysis.total_gain_percent?.toFixed(1) || '0'}%
                  </p>
                  <p className="text-sm text-gray-600">Return</p>
                </div>
              </div>
            )}

            {/* AI Recommendations */}
            <div className="space-y-4">
              <h4 className="font-medium text-gray-900">AI-Generated Recommendations</h4>
              {safePortfolio.recommendations?.map((rec, index) => (
                <div key={index} className="flex items-start gap-4 p-4 border border-gray-200 rounded-lg">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Lightbulb className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <h5 className="font-medium text-gray-900">{rec.title}</h5>
                    <p className="text-sm text-gray-600 mt-1">{rec.description}</p>
                    <div className="mt-2 flex items-center gap-4 text-xs text-gray-500">
                      <span>Based on real market data</span>
                      <span>•</span>
                      <span>Risk-adjusted analysis</span>
                    </div>
                  </div>
                </div>
              )) || <p className="text-gray-500">AI analysis in progress...</p>}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'opportunities' && (
        <div className="space-y-6">
          {/* Investment Opportunities */}
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Target className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">AI Investment Opportunities</h3>
                <p className="text-sm text-gray-600">Personalized investment suggestions based on market analysis</p>
              </div>
            </div>

            {safeOpportunities.investment_opportunities?.map((opportunity, index) => (
              <div key={index} className="mb-6 p-6 border border-gray-200 rounded-lg">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900">{opportunity.asset_class}</h4>
                    <p className="text-sm text-gray-600">{opportunity.rationale}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-gray-900">{opportunity.expected_return}</p>
                    <p className="text-sm text-gray-600">Expected Return</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Allocation</p>
                    <p className="font-medium">{opportunity.allocation_percent}%</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Risk Level</p>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      opportunity.risk_level === 'Low' ? 'bg-green-100 text-green-800' :
                      opportunity.risk_level === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {opportunity.risk_level}
                    </span>
                  </div>
                </div>
              </div>
            )) || <p className="text-gray-500">Analyzing market opportunities...</p>}
          </div>
        </div>
      )}

      {activeTab === 'health' && (
        <div className="space-y-6">
          {/* Financial Health Score */}
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-green-100 rounded-lg">
                <Shield className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Financial Health Assessment</h3>
                <p className="text-sm text-gray-600">Comprehensive analysis of your financial wellness</p>
              </div>
            </div>

            {safeHealth.overall_score && (
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-32 h-32 rounded-full bg-gradient-to-r from-green-400 to-blue-500 mb-4">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-white">{safeHealth.overall_score}</p>
                    <p className="text-sm text-white">Score</p>
                  </div>
                </div>
                <p className="text-xl font-semibold text-gray-900">Grade: {safeHealth.grade}</p>
              </div>
            )}

            {/* Component Scores */}
            {safeHealth.component_scores && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                {Object.entries(safeHealth.component_scores).map(([key, value]) => (
                  <div key={key} className="text-center p-4 bg-gray-50 rounded-lg">
                    <p className="text-2xl font-bold text-gray-900">{value}</p>
                    <p className="text-sm text-gray-600 capitalize">{key.replace('_', ' ')}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Recommendations */}
            <div className="space-y-4">
              <h4 className="font-medium text-gray-900">AI Health Recommendations</h4>
              {safeHealth.recommendations?.map((rec, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                  <p className="text-sm text-gray-900">{rec}</p>
                </div>
              )) || <p className="text-gray-500">Analyzing financial health...</p>}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'market' && (
        <div className="space-y-6">
          {/* Market Analysis */}
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Activity className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Real-Time Market Analysis</h3>
                <p className="text-sm text-gray-600">Live market data and sentiment analysis</p>
              </div>
            </div>

            {/* Market Indices */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {safeMarket.market_indices?.map((index, idx) => (
                <div key={idx} className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h5 className="font-medium text-gray-900">{index.name}</h5>
                    <div className={`flex items-center gap-1 ${
                      index.change_percent > 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {index.change_percent > 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                      <span className="text-sm font-medium">{index.change_percent}%</span>
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{index.value?.toLocaleString()}</p>
                  <p className="text-sm text-gray-600">
                    Change: {index.change > 0 ? '+' : ''}{index.change?.toFixed(2)}
                  </p>
                </div>
              )) || <p className="text-gray-500">Loading market data...</p>}
            </div>

            {/* Market Sentiment */}
            {safeMarket.market_sentiment && (
              <div className="p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-4">Market Sentiment</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900">{safeMarket.market_sentiment.vix || 'N/A'}</p>
                    <p className="text-sm text-gray-600">VIX (Fear Index)</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900">{safeMarket.market_sentiment.fear_greed_index || 'N/A'}</p>
                    <p className="text-sm text-gray-600">Fear & Greed</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900">{safeMarket.market_sentiment.fear_greed_rating || 'N/A'}</p>
                    <p className="text-sm text-gray-600">Market Mood</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900">Real-time</p>
                    <p className="text-sm text-gray-600">Data Source</p>
                  </div>
                </div>
              </div>
            )}

            {/* Data Sources */}
            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <h4 className="font-medium text-blue-900 mb-2">Data Sources</h4>
              <div className="flex flex-wrap gap-2">
                {safeMarket.data_sources?.map((source, idx) => (
                  <span key={idx} className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                    {source}
                  </span>
                )) || <span className="text-blue-600">Loading sources...</span>}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="bg-white p-6 rounded-xl shadow-sm border">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-slate-100 rounded-lg">
            <Settings className="w-5 h-5 text-slate-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Quick Actions</h3>
            <p className="text-sm text-gray-600">Access additional financial tools and features</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            onClick={() => onNavigate('payments')}
            className="group flex items-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all duration-200"
          >
            <div className="text-center w-full">
              <div className="p-3 bg-blue-100 rounded-lg mx-auto mb-3 group-hover:bg-blue-200 transition-colors">
                <DollarSign className="w-6 h-6 text-blue-600" />
              </div>
              <p className="text-sm font-medium text-gray-900 group-hover:text-blue-700">Make Payment</p>
              <p className="text-xs text-gray-500 mt-1">Process transactions</p>
            </div>
          </button>

          <button
            onClick={() => onNavigate('financial-reports')}
            className="group flex items-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-500 hover:bg-green-50 transition-all duration-200"
          >
            <div className="text-center w-full">
              <div className="p-3 bg-green-100 rounded-lg mx-auto mb-3 group-hover:bg-green-200 transition-colors">
                <FileText className="w-6 h-6 text-green-600" />
              </div>
              <p className="text-sm font-medium text-gray-900 group-hover:text-green-700">Financial Reports</p>
              <p className="text-xs text-gray-500 mt-1">View detailed reports</p>
            </div>
          </button>

          <button
            onClick={() => onNavigate('banking')}
            className="group flex items-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-all duration-200"
          >
            <div className="text-center w-full">
              <div className="p-3 bg-purple-100 rounded-lg mx-auto mb-3 group-hover:bg-purple-200 transition-colors">
                <Target className="w-6 h-6 text-purple-600" />
              </div>
              <p className="text-sm font-medium text-gray-900 group-hover:text-purple-700">Banking</p>
              <p className="text-xs text-gray-500 mt-1">Account management</p>
            </div>
          </button>

          <button
            onClick={refreshData}
            disabled={loading}
            className="group flex items-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-indigo-500 hover:bg-indigo-50 transition-all duration-200 disabled:opacity-50"
          >
            <div className="text-center w-full">
              <div className="p-3 bg-indigo-100 rounded-lg mx-auto mb-3 group-hover:bg-indigo-200 transition-colors">
                <RefreshCw className={`w-6 h-6 text-indigo-600 ${loading ? 'animate-spin' : ''}`} />
              </div>
              <p className="text-sm font-medium text-gray-900 group-hover:text-indigo-700">Refresh Analysis</p>
              <p className="text-xs text-gray-500 mt-1">Update AI insights</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIFinancialAdvisorDashboard;
