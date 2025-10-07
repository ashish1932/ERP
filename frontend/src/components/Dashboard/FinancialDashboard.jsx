import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  CreditCard,
  Building2,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  Filter,
  Download,
  Eye,
  PieChart,
  BarChart3,
  LineChart,
  Target,
  Shield,
  Calculator,
  FileText,
  AlertTriangle,
  CheckCircle,
  Clock,
  Users,
  Globe,
  Briefcase,
  TrendingDown as LossIcon,
  Activity,
  Zap,
  Settings,
  Search,
  Calendar,
  Percent,
  Award,
  BookOpen,
  Lightbulb,
  Scale,
  PiggyBank,
  Wallet,
  Landmark,
  Receipt,
  ChevronDown,
  ChevronRight,
  X,
  Info
} from 'lucide-react';

const FinancialDashboard = ({ activeDashboard }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedTimeframe, setSelectedTimeframe] = useState('1Y');
  const [marketData, setMarketData] = useState(null);

  // Comprehensive mock data for financial advisor
  const mockFinancialData = {
    portfolio: {
      totalValue: 12500000,
      totalGain: 1850000,
      totalGainPercent: 17.3,
      dailyChange: 45000,
      dailyChangePercent: 0.36,
      assets: [
        { name: 'Stocks', value: 6500000, allocation: 52, gain: 850000, gainPercent: 15.0, color: '#10B981' },
        { name: 'Bonds', value: 2500000, allocation: 20, gain: 150000, gainPercent: 6.4, color: '#3B82F6' },
        { name: 'Real Estate', value: 2000000, allocation: 16, gain: 400000, gainPercent: 25.0, color: '#8B5CF6' },
        { name: 'Cash', value: 1000000, allocation: 8, gain: 25000, gainPercent: 2.6, color: '#F59E0B' },
        { name: 'Alternatives', value: 500000, allocation: 4, gain: 350000, gainPercent: 233.3, color: '#EF4444' }
      ],
      performance: {
        '1D': { value: 45000, percent: 0.36 },
        '1W': { value: 125000, percent: 1.01 },
        '1M': { value: 485000, percent: 4.03 },
        '3M': { value: 1250000, percent: 11.2 },
        '6M': { value: 1650000, percent: 15.2 },
        '1Y': { value: 1850000, percent: 17.3 },
        '3Y': { value: 4250000, percent: 51.5 },
        '5Y': { value: 6850000, percent: 121.4 }
      }
    },
    goals: [
      { id: 1, name: 'Retirement Fund', target: 5000000, current: 3200000, deadline: '2045-12-31', priority: 'high' },
      { id: 2, name: 'Children Education', target: 2000000, current: 850000, deadline: '2035-08-15', priority: 'medium' },
      { id: 3, name: 'Vacation Home', target: 1500000, current: 450000, deadline: '2028-06-01', priority: 'low' },
      { id: 4, name: 'Emergency Fund', target: 1000000, current: 750000, deadline: '2025-12-31', priority: 'high' }
    ],
    investments: [
      { symbol: 'AAPL', name: 'Apple Inc.', shares: 500, price: 175.50, change: 2.25, changePercent: 1.30, value: 87750, sector: 'Technology' },
      { symbol: 'MSFT', name: 'Microsoft Corp.', shares: 300, price: 335.20, change: -1.80, changePercent: -0.53, value: 100560, sector: 'Technology' },
      { symbol: 'GOOGL', name: 'Alphabet Inc.', shares: 150, price: 142.80, change: 3.45, changePercent: 2.47, value: 21420, sector: 'Technology' },
      { symbol: 'AMZN', name: 'Amazon.com Inc.', shares: 200, price: 155.30, change: 4.20, changePercent: 2.78, value: 31060, sector: 'Consumer' },
      { symbol: 'TSLA', name: 'Tesla Inc.', shares: 100, price: 248.90, change: -8.75, changePercent: -3.39, value: 24890, sector: 'Automotive' },
      { symbol: 'NVDA', name: 'NVIDIA Corp.', shares: 80, price: 875.40, change: 15.60, changePercent: 1.81, value: 70032, sector: 'Technology' }
    ],
    marketData: {
      indices: [
        { name: 'S&P 500', value: 4250.50, change: 15.25, changePercent: 0.36 },
        { name: 'NASDAQ', value: 13250.80, change: 45.60, changePercent: 0.35 },
        { name: 'DOW JONES', value: 33500.25, change: -25.40, changePercent: -0.08 },
        { name: 'FTSE 100', value: 7450.30, change: 12.85, changePercent: 0.17 }
      ],
      commodities: [
        { name: 'Gold', value: 1950.25, change: 8.50, changePercent: 0.44, unit: 'oz' },
        { name: 'Silver', value: 23.85, change: -0.15, changePercent: -0.63, unit: 'oz' },
        { name: 'Oil (WTI)', value: 78.90, change: 1.25, changePercent: 1.61, unit: 'bbl' },
        { name: 'Copper', value: 3.85, change: 0.08, changePercent: 2.12, unit: 'lb' }
      ]
    },
    riskProfile: {
      score: 7.2,
      level: 'Moderate-Aggressive',
      recommendations: [
        'Consider increasing bond allocation for stability',
        'Diversify into emerging markets',
        'Review portfolio annually',
        'Maintain emergency fund at 6-12 months expenses'
      ]
    },
    taxOptimization: {
      currentTaxRate: 28.5,
      potentialSavings: 125000,
      strategies: [
        { name: 'Tax-Loss Harvesting', potentialSavings: 45000, description: 'Offset gains with losses' },
        { name: 'Qualified Dividends', potentialSavings: 35000, description: 'Tax-advantaged income' },
        { name: 'Capital Gains Planning', potentialSavings: 45000, description: 'Strategic asset sales' }
      ]
    }
  };

  // Fetch dashboard data on component mount
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch real market data
        const marketResponse = await fetch('http://localhost:8000/api/market-data/market-overview');

        if (marketResponse.ok) {
          const marketDataResult = await marketResponse.json();
          setMarketData({
            indices: marketDataResult.indices,
            commodities: marketDataResult.commodities
          });
        }

        // Use mock portfolio data for now, but could be enhanced with real portfolio API
        setDashboardData(mockFinancialData);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching financial dashboard data:', error);
        // Fallback to mock data
        setDashboardData(mockFinancialData);
        setMarketData(mockFinancialData.marketData);
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Set activeTab based on activeDashboard
  useEffect(() => {
    if (activeDashboard === 'payments') {
      setActiveTab('payments');
    } else if (activeDashboard === 'treasury') {
      setActiveTab('treasury');
    } else if (activeDashboard === 'banking') {
      setActiveTab('banking');
    } else {
      setActiveTab('payments');
    }
  }, [activeDashboard]);

  if (loading) {
    return (
      <div className="p-6 space-y-6 bg-gray-50 min-h-full flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading financial dashboard...</p>
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="p-6 space-y-6 bg-gray-50 min-h-full flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Failed to load dashboard data</p>
        </div>
      </div>
    );
  }

  // Mock data for payments and banking sections
  const mockTransactions = [
    { id: 1, date: '2024-12-15', description: 'Apple Inc. Dividend', amount: 2500, account: 'Investment Account', status: 'completed' },
    { id: 2, date: '2024-12-14', description: 'Rent Payment', amount: 3500, account: 'Checking Account', status: 'completed' },
    { id: 3, date: '2024-12-13', description: 'Grocery Shopping', amount: 285, account: 'Credit Card', status: 'pending' },
    { id: 4, date: '2024-12-12', description: 'Salary Deposit', amount: 8500, account: 'Checking Account', status: 'completed' }
  ];

  const mockBankAccounts = [
    { name: 'Primary Checking', bank: 'Chase Bank', type: 'Checking', balance: 25000, currency: 'USD' },
    { name: 'Investment Account', bank: 'Fidelity', type: 'Investment', balance: 125000, currency: 'USD' },
    { name: 'Savings Account', bank: 'Bank of America', type: 'Savings', balance: 75000, currency: 'USD' }
  ];

  const tabs = [
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'treasury', label: 'Treasury', icon: Landmark },
    { id: 'banking', label: 'Banking', icon: Building2 }
  ];

  // Helper functions
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatPercent = (percent) => {
    return `${percent >= 0 ? '+' : ''}${percent.toFixed(2)}%`;
  };

  const getRiskColor = (score) => {
    if (score >= 8) return 'text-red-600 bg-red-100';
    if (score >= 6) return 'text-orange-600 bg-orange-100';
    if (score >= 4) return 'text-yellow-600 bg-yellow-100';
    return 'text-green-600 bg-green-100';
  };

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-full">
      {/* Enhanced Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-1">
        <nav className="flex flex-wrap gap-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-3 px-4 rounded-lg font-medium text-sm transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white shadow-lg transform scale-105'
                    : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* ================== TAB CONTENT ================== */}

      {/* Portfolio Overview */}
      {activeTab === 'overview' && dashboardData && (
        <>
          {/* Portfolio Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Portfolio Value</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">
                    {formatCurrency(dashboardData.portfolio.totalValue)}
                  </p>
                  <div className="flex items-center space-x-1 mt-2">
                    <ArrowUpRight className="w-4 h-4 text-green-600" />
                    <p className="text-sm font-medium text-green-600">
                      {formatCurrency(dashboardData.portfolio.dailyChange)} ({formatPercent(dashboardData.portfolio.dailyChangePercent)})
                    </p>
                  </div>
                </div>
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Gain/Loss</p>
                  <p className="text-3xl font-bold text-green-600 mt-1">
                    {formatCurrency(dashboardData.portfolio.totalGain)}
                  </p>
                  <div className="flex items-center space-x-1 mt-2">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    <p className="text-sm font-medium text-green-600">
                      {formatPercent(dashboardData.portfolio.totalGainPercent)}
                    </p>
                  </div>
                </div>
                <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Risk Score</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">
                    {dashboardData.riskProfile.score}/10
                  </p>
                  <div className="flex items-center space-x-1 mt-2">
                    <Shield className="w-4 h-4 text-blue-600" />
                    <p className="text-sm font-medium text-blue-600">
                      {dashboardData.riskProfile.level}
                    </p>
                  </div>
                </div>
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${getRiskColor(dashboardData.riskProfile.score)}`}>
                  <Shield className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Tax Savings Potential</p>
                  <p className="text-3xl font-bold text-purple-600 mt-1">
                    {formatCurrency(dashboardData.taxOptimization.potentialSavings)}
                  </p>
                  <div className="flex items-center space-x-1 mt-2">
                    <Calculator className="w-4 h-4 text-purple-600" />
                    <p className="text-sm font-medium text-purple-600">
                      {formatPercent((dashboardData.taxOptimization.potentialSavings / dashboardData.portfolio.totalValue) * 100)}
                    </p>
                  </div>
                </div>
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <Calculator className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          </div>

          {/* Asset Allocation Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Asset Allocation</h3>
                <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  Rebalance
                </button>
              </div>
              <div className="space-y-4">
                {dashboardData.portfolio.assets.map((asset, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: asset.color }}
                      />
                      <div>
                        <p className="text-sm font-medium text-gray-900">{asset.name}</p>
                        <p className="text-xs text-gray-500">{asset.allocation}% allocation</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-gray-900">{formatCurrency(asset.value)}</p>
                      <p className={`text-xs ${asset.gain >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatPercent(asset.gainPercent)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Performance Chart */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Performance</h3>
                <select
                  value={selectedTimeframe}
                  onChange={(e) => setSelectedTimeframe(e.target.value)}
                  className="text-sm border border-gray-300 rounded-lg px-3 py-1"
                >
                  <option value="1D">1 Day</option>
                  <option value="1W">1 Week</option>
                  <option value="1M">1 Month</option>
                  <option value="3M">3 Months</option>
                  <option value="6M">6 Months</option>
                  <option value="1Y">1 Year</option>
                  <option value="3Y">3 Years</option>
                  <option value="5Y">5 Years</option>
                </select>
              </div>
              <div className="space-y-3">
                {Object.entries(dashboardData.portfolio.performance).map(([period, data]) => (
                  <div key={period} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                    <span className="text-sm font-medium text-gray-600">{period}</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-semibold text-gray-900">{formatCurrency(data.value)}</span>
                      <span className={`text-sm ${data.percent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatPercent(data.percent)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Goals Progress */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Financial Goals</h3>
              <button
                onClick={() => setShowGoalModal(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                Add Goal
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {dashboardData.goals.map((goal) => (
                <div key={goal.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-gray-900">{goal.name}</h4>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      goal.priority === 'high' ? 'bg-red-100 text-red-800' :
                      goal.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {goal.priority}
                    </span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Progress</span>
                      <span className="font-medium">{formatPercent((goal.current / goal.target) * 100)}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${Math.min((goal.current / goal.target) * 100, 100)}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>{formatCurrency(goal.current)}</span>
                      <span>{formatCurrency(goal.target)}</span>
                    </div>
                    <p className="text-xs text-gray-500">Target: {new Date(goal.deadline).toLocaleDateString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Investments */}
      {activeTab === 'investments' && dashboardData && (
        <>
          {/* Investment Holdings */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Investment Holdings</h3>
              <button
                onClick={() => setShowInvestmentModal(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                Add Investment
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Symbol</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Shares</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Change</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Value</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sector</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {dashboardData.investments.map((investment) => (
                    <tr key={investment.symbol} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {investment.symbol}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {investment.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {investment.shares.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        ${investment.price.toFixed(2)}
                      </td>
                      <td className={`px-6 py-4 whitespace-nowrap text-sm ${
                        investment.change >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {investment.change >= 0 ? '+' : ''}${investment.change.toFixed(2)} ({formatPercent(investment.changePercent)})
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        ${investment.value.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {investment.sector}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Sector Allocation */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Sector Allocation</h3>
              <div className="space-y-4">
                {['Technology', 'Consumer', 'Automotive'].map((sector) => {
                  const sectorInvestments = dashboardData.investments.filter(inv => inv.sector === sector);
                  const sectorValue = sectorInvestments.reduce((sum, inv) => sum + inv.value, 0);
                  const totalValue = dashboardData.investments.reduce((sum, inv) => sum + inv.value, 0);
                  const percentage = (sectorValue / totalValue) * 100;

                  return (
                    <div key={sector} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-3 h-3 rounded-full bg-blue-500" />
                        <span className="text-sm font-medium text-gray-900">{sector}</span>
                      </div>
                      <div className="flex items-center space-x-4">
                        <span className="text-sm text-gray-600">{formatPercent(percentage)}</span>
                        <span className="text-sm font-semibold text-gray-900">${sectorValue.toLocaleString()}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Performance Metrics */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Performance Metrics</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Total Return (1Y)</span>
                  <span className="text-sm font-semibold text-green-600">+15.2%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Sharpe Ratio</span>
                  <span className="text-sm font-semibold text-gray-900">1.85</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Beta</span>
                  <span className="text-sm font-semibold text-gray-900">0.92</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Max Drawdown</span>
                  <span className="text-sm font-semibold text-red-600">-8.3%</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Financial Planning */}
      {activeTab === 'planning' && dashboardData && (
        <>
          {/* Financial Goals Overview */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Financial Goals</h3>
              <button
                onClick={() => setShowGoalModal(true)}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
              >
                Set New Goal
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {dashboardData.goals.map((goal) => (
                <div key={goal.id} className="border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-lg font-semibold text-gray-900">{goal.name}</h4>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      goal.priority === 'high' ? 'bg-red-100 text-red-800' :
                      goal.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {goal.priority} priority
                    </span>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-gray-600">Progress</span>
                        <span className="font-medium">{formatPercent((goal.current / goal.target) * 100)}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className="bg-green-600 h-3 rounded-full transition-all duration-300"
                          style={{ width: `${Math.min((goal.current / goal.target) * 100, 100)}%` }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Current</p>
                        <p className="font-semibold text-gray-900">{formatCurrency(goal.current)}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Target</p>
                        <p className="font-semibold text-gray-900">{formatCurrency(goal.target)}</p>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-gray-200">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Deadline</span>
                        <span className="font-medium">{new Date(goal.deadline).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm mt-2">
                        <span className="text-gray-600">Monthly Needed</span>
                        <span className="font-medium text-blue-600">
                          {formatCurrency((goal.target - goal.current) / 12)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Retirement Planning */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Retirement Planning</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Current Age</span>
                  <span className="text-sm font-semibold">45</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Retirement Age</span>
                  <span className="text-sm font-semibold">65</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Years to Retirement</span>
                  <span className="text-sm font-semibold">20</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Projected Savings</span>
                  <span className="text-sm font-semibold text-green-600">$3.2M</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Monthly Contribution</span>
                  <span className="text-sm font-semibold text-blue-600">$2,500</span>
                </div>
              </div>
            </div>

            {/* Cash Flow Planning */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Cash Flow Analysis</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Monthly Income</span>
                  <span className="text-sm font-semibold text-green-600">$15,000</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Monthly Expenses</span>
                  <span className="text-sm font-semibold text-red-600">$8,500</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Net Cash Flow</span>
                  <span className="text-sm font-semibold text-blue-600">$6,500</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Savings Rate</span>
                  <span className="text-sm font-semibold">43.3%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Emergency Fund</span>
                  <span className="text-sm font-semibold text-green-600">8 months</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Risk Management */}
      {activeTab === 'risk' && dashboardData && (
        <>
          {/* Risk Assessment */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Risk Assessment</h3>
              <div className={`px-4 py-2 rounded-lg text-sm font-medium ${getRiskColor(dashboardData.riskProfile.score)}`}>
                {dashboardData.riskProfile.level} Risk
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="text-center">
                <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                  <span className="text-2xl font-bold text-gray-900">{dashboardData.riskProfile.score}/10</span>
                </div>
                <p className="text-sm text-gray-600">Risk Score</p>
              </div>

              <div className="text-center">
                <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-blue-100 flex items-center justify-center">
                  <Shield className="w-8 h-8 text-blue-600" />
                </div>
                <p className="text-sm text-gray-600">Portfolio Protection</p>
              </div>

              <div className="text-center">
                <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
                  <TrendingUp className="w-8 h-8 text-green-600" />
                </div>
                <p className="text-sm text-gray-600">Growth Potential</p>
              </div>
            </div>

            <div className="border-t pt-6">
              <h4 className="text-md font-semibold text-gray-900 mb-4">Risk Management Recommendations</h4>
              <div className="space-y-3">
                {dashboardData.riskProfile.recommendations.map((rec, index) => (
                  <div key={index} className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg">
                    <Lightbulb className="w-5 h-5 text-blue-600 mt-0.5" />
                    <p className="text-sm text-gray-700">{rec}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Risk Metrics */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Portfolio Risk Metrics</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Volatility (Standard Deviation)</span>
                  <span className="text-sm font-semibold">12.4%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Value at Risk (95%)</span>
                  <span className="text-sm font-semibold text-red-600">-$185,000</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Maximum Drawdown</span>
                  <span className="text-sm font-semibold text-red-600">-15.2%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Sharpe Ratio</span>
                  <span className="text-sm font-semibold text-green-600">1.85</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Sortino Ratio</span>
                  <span className="text-sm font-semibold text-green-600">2.12</span>
                </div>
              </div>
            </div>

            {/* Diversification Analysis */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Diversification Analysis</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Asset Classes</span>
                  <span className="text-sm font-semibold">5</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Sectors</span>
                  <span className="text-sm font-semibold">8</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Geographic Regions</span>
                  <span className="text-sm font-semibold">12</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Largest Holding %</span>
                  <span className="text-sm font-semibold">8.5%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Concentration Risk</span>
                  <span className="text-sm font-semibold text-green-600">Low</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Tax Optimization */}
      {activeTab === 'tax' && dashboardData && (
        <>
          {/* Tax Overview */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Tax Optimization</h3>
              <div className="text-right">
                <p className="text-2xl font-bold text-purple-600">{formatCurrency(dashboardData.taxOptimization.potentialSavings)}</p>
                <p className="text-sm text-gray-600">Potential Annual Savings</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <p className="text-lg font-semibold text-blue-600">{dashboardData.taxOptimization.currentTaxRate}%</p>
                <p className="text-sm text-gray-600">Current Tax Rate</p>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <p className="text-lg font-semibold text-green-600">{formatCurrency(dashboardData.taxOptimization.potentialSavings)}</p>
                <p className="text-sm text-gray-600">Potential Savings</p>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <p className="text-lg font-semibold text-purple-600">{formatPercent((dashboardData.taxOptimization.potentialSavings / dashboardData.portfolio.totalValue) * 100)}</p>
                <p className="text-sm text-gray-600">Savings Percentage</p>
              </div>
            </div>

            <div className="border-t pt-6">
              <h4 className="text-md font-semibold text-gray-900 mb-4">Tax Optimization Strategies</h4>
              <div className="space-y-4">
                {dashboardData.taxOptimization.strategies.map((strategy, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                        <Calculator className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <h5 className="font-medium text-gray-900">{strategy.name}</h5>
                        <p className="text-sm text-gray-600">{strategy.description}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-green-600">{formatCurrency(strategy.potentialSavings)}</p>
                      <p className="text-sm text-gray-500">potential savings</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Tax Planning Tools */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Capital Gains Planning</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Short-term Gains (Taxed)</span>
                  <span className="text-sm font-semibold text-red-600">$45,000</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Long-term Gains (Taxed)</span>
                  <span className="text-sm font-semibold text-orange-600">$125,000</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Tax-loss Harvesting</span>
                  <span className="text-sm font-semibold text-green-600">$35,000</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Net Tax Liability</span>
                  <span className="text-sm font-semibold text-blue-600">$89,250</span>
                </div>
              </div>
            </div>

            {/* Tax-Advantaged Accounts */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Tax-Advantaged Accounts</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">401(k) Balance</span>
                  <span className="text-sm font-semibold">$750,000</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">IRA Balance</span>
                  <span className="text-sm font-semibold">$250,000</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Roth IRA Balance</span>
                  <span className="text-sm font-semibold">$180,000</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Total Tax-Advantaged</span>
                  <span className="text-sm font-semibold text-green-600">$1,180,000</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Market Analysis */}
      {activeTab === 'market' && marketData && (
        <>
          {/* Market Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {marketData.indices.map((index) => (
              <div key={index.name} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{index.name}</p>
                    <p className="text-2xl font-bold text-gray-900">{index.value.toLocaleString()}</p>
                  </div>
                  <div className={`flex items-center space-x-1 ${index.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {index.change >= 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                    <span className="text-sm font-medium">{formatPercent(index.changePercent)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Commodities */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Commodities</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {marketData.commodities.map((commodity) => (
                <div key={commodity.name} className="text-center">
                  <div className="w-16 h-16 mx-auto mb-3 bg-gray-100 rounded-full flex items-center justify-center">
                    <span className="text-2xl">🏆</span>
                  </div>
                  <h4 className="font-semibold text-gray-900">{commodity.name}</h4>
                  <p className="text-lg font-bold text-gray-900">${commodity.value.toFixed(2)}</p>
                  <p className={`text-sm ${commodity.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {commodity.change >= 0 ? '+' : ''}${commodity.change.toFixed(2)} ({formatPercent(commodity.changePercent)})
                  </p>
                  <p className="text-xs text-gray-500">per {commodity.unit}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Market Insights */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Market Sentiment</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">VIX (Fear Index)</span>
                  <span className="text-sm font-semibold">18.5</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Put/Call Ratio</span>
                  <span className="text-sm font-semibold">0.85</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">AAII Investor Sentiment</span>
                  <span className="text-sm font-semibold text-yellow-600">Neutral</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Market Breadth</span>
                  <span className="text-sm font-semibold text-green-600">Bullish</span>
                </div>
              </div>
            </div>

            {/* Economic Indicators */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Economic Indicators</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">GDP Growth (YoY)</span>
                  <span className="text-sm font-semibold text-green-600">+2.8%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Inflation Rate</span>
                  <span className="text-sm font-semibold">3.2%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Unemployment Rate</span>
                  <span className="text-sm font-semibold text-green-600">4.1%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Fed Funds Rate</span>
                  <span className="text-sm font-semibold">5.25%</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Reports */}
      {activeTab === 'reports' && dashboardData && (
        <>
          {/* Report Generation */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Generate Financial Reports</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <FileText className="w-6 h-6 text-blue-600" />
                </div>
                <h4 className="font-semibold text-gray-900 mb-2">Portfolio Performance</h4>
                <p className="text-sm text-gray-600 mb-4">Comprehensive portfolio analysis and performance metrics</p>
                <button className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
                  Generate Report
                </button>
              </div>

              <div className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                  <Calculator className="w-6 h-6 text-green-600" />
                </div>
                <h4 className="font-semibold text-gray-900 mb-2">Tax Optimization</h4>
                <p className="text-sm text-gray-600 mb-4">Tax planning strategies and potential savings analysis</p>
                <button className="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium">
                  Generate Report
                </button>
              </div>

              <div className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                  <Target className="w-6 h-6 text-purple-600" />
                </div>
                <h4 className="font-semibold text-gray-900 mb-2">Financial Planning</h4>
                <p className="text-sm text-gray-600 mb-4">Goal progress and financial planning recommendations</p>
                <button className="w-full bg-purple-600 text-white py-2 px-4 rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium">
                  Generate Report
                </button>
              </div>

              <div className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer">
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                  <Shield className="w-6 h-6 text-orange-600" />
                </div>
                <h4 className="font-semibold text-gray-900 mb-2">Risk Assessment</h4>
                <p className="text-sm text-gray-600 mb-4">Portfolio risk analysis and management recommendations</p>
                <button className="w-full bg-orange-600 text-white py-2 px-4 rounded-lg hover:bg-orange-700 transition-colors text-sm font-medium">
                  Generate Report
                </button>
              </div>

              <div className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer">
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-4">
                  <BarChart3 className="w-6 h-6 text-red-600" />
                </div>
                <h4 className="font-semibold text-gray-900 mb-2">Market Analysis</h4>
                <p className="text-sm text-gray-600 mb-4">Market trends and investment opportunities</p>
                <button className="w-full bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition-colors text-sm font-medium">
                  Generate Report
                </button>
              </div>

              <div className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer">
                <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                  <Award className="w-6 h-6 text-indigo-600" />
                </div>
                <h4 className="font-semibold text-gray-900 mb-2">Compliance Report</h4>
                <p className="text-sm text-gray-600 mb-4">Regulatory compliance and audit trail</p>
                <button className="w-full bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium">
                  Generate Report
                </button>
              </div>
            </div>
          </div>

          {/* Recent Reports */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Recent Reports</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Q4 2024 Portfolio Performance</h4>
                    <p className="text-sm text-gray-600">Generated on Dec 31, 2024</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">Download</button>
                  <button className="text-gray-600 hover:text-gray-700 text-sm font-medium">View</button>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <Calculator className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">2024 Tax Optimization Report</h4>
                    <p className="text-sm text-gray-600">Generated on Dec 15, 2024</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">Download</button>
                  <button className="text-gray-600 hover:text-gray-700 text-sm font-medium">View</button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Payments */}
{activeTab === 'payments' && (
  <div className="bg-white p-6 rounded-xl shadow-sm border space-y-6">
    <h2 className="text-xl font-semibold">Payments</h2>
    <p className="text-gray-600">Manage outgoing and incoming payments, track status, and generate reports.</p>

    {/* Payment Form */}
    <div className="border p-4 rounded-lg space-y-4">
      <h3 className="font-medium text-gray-800">Process New Payment</h3>
      <form className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Payee / Vendor</label>
          <input type="text" placeholder="Enter payee name" className="mt-1 block w-full border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Amount</label>
          <input type="number" placeholder="Enter amount" className="mt-1 block w-full border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Select Bank Account</label>
          <select className="mt-1 block w-full border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500">
            {mockBankAccounts.map((account, index) => (
              <option key={index} value={account.name}>{account.name} (${account.balance.toLocaleString()})</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Payment Date</label>
          <input type="date" className="mt-1 block w-full border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700">Description</label>
          <textarea placeholder="Payment details" className="mt-1 block w-full border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"></textarea>
        </div>
        <div className="md:col-span-2 flex justify-end">
          <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            Process Payment
          </button>
        </div>
      </form>
    </div>

    {/* Recent Payments Table */}
    <div className="border p-4 rounded-lg">
      <h3 className="font-medium text-gray-800 mb-2">Recent Payments</h3>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Date</th>
              <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Payee</th>
              <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Amount</th>
              <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Account</th>
              <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Status</th>
              <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {mockTransactions.map((transaction) => (
              <tr key={transaction.id}>
                <td className="px-4 py-2 text-sm text-gray-700">{transaction.date}</td>
                <td className="px-4 py-2 text-sm text-gray-700">{transaction.description}</td>
                <td className="px-4 py-2 text-sm text-gray-700">${transaction.amount.toLocaleString()}</td>
                <td className="px-4 py-2 text-sm text-gray-700">{transaction.account}</td>
                <td className="px-4 py-2">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                    transaction.status === 'completed' ? 'bg-green-100 text-green-800' :
                    transaction.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {transaction.status}
                  </span>
                </td>
                <td className="px-4 py-2 text-sm space-x-2">
                  <button className="text-blue-600 hover:underline">Edit</button>
                  <button className="text-red-600 hover:underline">Cancel</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>

    {/* Quick Financial Summary */}
    <div className="border p-4 rounded-lg grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="bg-green-50 p-4 rounded-lg">
        <p className="text-sm text-gray-600">Total Payments Processed</p>
        <p className="text-xl font-bold text-gray-900">$190,700</p>
      </div>
      <div className="bg-yellow-50 p-4 rounded-lg">
        <p className="text-sm text-gray-600">Pending Payments</p>
        <p className="text-xl font-bold text-gray-900">$12,500</p>
      </div>
      <div className="bg-blue-50 p-4 rounded-lg">
        <p className="text-sm text-gray-600">Failed / Canceled Payments</p>
        <p className="text-xl font-bold text-gray-900">$0</p>
      </div>
    </div>
  </div>
)}

     {/* Treasury */}
{activeTab === 'treasury' && (
  <div className="bg-white p-6 rounded-xl shadow-sm border space-y-6">
    <h2 className="text-xl font-semibold">Treasury Management</h2>
    <p className="text-gray-600">Monitor liquidity, cash flow, and investments.</p>

    {/* Cash Flow Overview */}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="bg-green-50 p-4 rounded-lg">
        <p className="text-sm text-gray-600">Total Cash Available</p>
        <p className="text-xl font-bold text-gray-900">$1,850,000</p>
      </div>
      <div className="bg-blue-50 p-4 rounded-lg">
        <p className="text-sm text-gray-600">Investments Value</p>
        <p className="text-xl font-bold text-gray-900">$650,000</p>
      </div>
      <div className="bg-yellow-50 p-4 rounded-lg">
        <p className="text-sm text-gray-600">Cash Flow (Monthly)</p>
        <p className="text-xl font-bold text-gray-900">+$125,000</p>
      </div>
    </div>

    {/* Treasury Reports */}
    <div className="border p-4 rounded-lg">
      <h3 className="font-medium text-gray-800 mb-2">Treasury Reports</h3>
      <div className="space-y-2">
        <button className="w-full p-2 text-left bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
          Daily Cash Position Report
        </button>
        <button className="w-full p-2 text-left bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
          Monthly Liquidity Report
        </button>
        <button className="w-full p-2 text-left bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
          Investment Allocation Report
        </button>
      </div>
    </div>

    {/* Quick Actions */}
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <button className="p-4 rounded-lg border hover:bg-slate-50 transition-colors text-center">
        <TrendingUp className="w-6 h-6 text-green-600 mx-auto mb-2" />
        <p className="text-sm font-medium">Add Investment</p>
      </button>
      <button className="p-4 rounded-lg border hover:bg-slate-50 transition-colors text-center">
        <TrendingDown className="w-6 h-6 text-red-600 mx-auto mb-2" />
        <p className="text-sm font-medium">Cash Withdrawal</p>
      </button>
      <button className="p-4 rounded-lg border hover:bg-slate-50 transition-colors text-center">
        <DollarSign className="w-6 h-6 text-blue-600 mx-auto mb-2" />
        <p className="text-sm font-medium">Liquidity Forecast</p>
      </button>
      <button className="p-4 rounded-lg border hover:bg-slate-50 transition-colors text-center">
        <CreditCard className="w-6 h-6 text-purple-600 mx-auto mb-2" />
        <p className="text-sm font-medium">Treasury Report</p>
      </button>
    </div>
  </div>
)}

{/* Banking */}
{activeTab === 'banking' && (
  <div className="bg-white p-6 rounded-xl shadow-sm border space-y-6">
    <h2 className="text-xl font-semibold">Banking Operations</h2>
    <p className="text-gray-600">Manage accounts, transactions, and liaise with banks.</p>

    {/* Bank Accounts Overview */}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {mockBankAccounts.map((account, index) => (
        <div key={index} className="border p-4 rounded-lg hover:bg-slate-50 transition-colors">
          <p className="text-sm font-medium text-gray-600">{account.name}</p>
          <p className="text-xs text-gray-500">{account.bank} • {account.type}</p>
          <div className="mt-2 flex justify-between items-center">
            <p className="text-lg font-bold">${account.balance.toLocaleString()}</p>
            <p className="text-xs text-gray-500">{account.currency}</p>
          </div>
        </div>
      ))}
    </div>

    {/* Recent Bank Transactions */}
    <div className="border p-4 rounded-lg">
      <h3 className="font-medium text-gray-800 mb-2">Recent Bank Transactions</h3>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Date</th>
              <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Account</th>
              <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Transaction</th>
              <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Amount</th>
              <th className="px-4 py-2 text-left text-sm font-semibold text-gray-700">Status</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {mockTransactions.map((transaction) => (
              <tr key={transaction.id}>
                <td className="px-4 py-2 text-sm text-gray-700">{transaction.date}</td>
                <td className="px-4 py-2 text-sm text-gray-700">{transaction.account}</td>
                <td className="px-4 py-2 text-sm text-gray-700">{transaction.description}</td>
                <td className="px-4 py-2 text-sm text-gray-700">${transaction.amount.toLocaleString()}</td>
                <td className="px-4 py-2">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                    transaction.status === 'completed' ? 'bg-green-100 text-green-800' :
                    transaction.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {transaction.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>

    {/* Quick Actions */}
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <button className="p-4 rounded-lg border hover:bg-slate-50 transition-colors text-center">
        <Building2 className="w-6 h-6 text-purple-600 mx-auto mb-2" />
        <p className="text-sm font-medium">Add Bank Account</p>
      </button>
      <button className="p-4 rounded-lg border hover:bg-slate-50 transition-colors text-center">
        <ArrowUpRight className="w-6 h-6 text-blue-600 mx-auto mb-2" />
        <p className="text-sm font-medium">Deposit Funds</p>
      </button>
      <button className="p-4 rounded-lg border hover:bg-slate-50 transition-colors text-center">
        <ArrowDownRight className="w-6 h-6 text-red-600 mx-auto mb-2" />
        <p className="text-sm font-medium">Withdraw Funds</p>
      </button>
      <button className="p-4 rounded-lg border hover:bg-slate-50 transition-colors text-center">
        <DollarSign className="w-6 h-6 text-green-600 mx-auto mb-2" />
        <p className="text-sm font-medium">Bank Reconciliation</p>
      </button>
    </div>
  </div>
)}


    </div>
  );
};

export default FinancialDashboard;
