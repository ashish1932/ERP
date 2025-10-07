import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  TrendingUp,
  TrendingDown,
  BarChart3,
  PieChart,
  LineChart,
  Calculator,
  Target,
  AlertTriangle,
  CheckCircle,
  DollarSign,
  Percent,
  Calendar,
  Download,
  Upload,
  FileText,
  Activity
} from 'lucide-react';
import {
  LineChart as RechartsLineChart,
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
  ScatterChart,
  Scatter,
  Area,
  AreaChart
} from 'recharts';

const FinancialAnalyticsDashboard = () => {
  const [activeTab, setActiveTab] = useState('portfolio-analysis');
  const [analyticsData, setAnalyticsData] = useState(null);
  const [marketData, setMarketData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploadedFile, setUploadedFile] = useState(null);

  // Sample financial analytics data
  const sampleAnalyticsData = {
    portfolio: {
      totalValue: 12500000,
      totalReturn: 1850000,
      annualizedReturn: 14.8,
      volatility: 12.4,
      sharpeRatio: 1.85,
      maxDrawdown: -8.3,
      beta: 0.92,
      alpha: 2.1,
      performance: [
        { month: 'Jan', value: 11500000, benchmark: 11000000 },
        { month: 'Feb', value: 11800000, benchmark: 11200000 },
        { month: 'Mar', value: 12200000, benchmark: 11400000 },
        { month: 'Apr', value: 11900000, benchmark: 11600000 },
        { month: 'May', value: 12400000, benchmark: 11800000 },
        { month: 'Jun', value: 12500000, benchmark: 12000000 }
      ],
      assetAllocation: [
        { name: 'Stocks', value: 6500000, percentage: 52, color: '#10B981' },
        { name: 'Bonds', value: 2500000, percentage: 20, color: '#3B82F6' },
        { name: 'Real Estate', value: 2000000, percentage: 16, color: '#8B5CF6' },
        { name: 'Cash', value: 1000000, percentage: 8, color: '#F59E0B' },
        { name: 'Alternatives', value: 500000, percentage: 4, color: '#EF4444' }
      ],
      riskMetrics: {
        valueAtRisk: -185000,
        expectedShortfall: -245000,
        stressTestLoss: -320000
      }
    },
    correlations: {
      stockBond: -0.35,
      stockRealEstate: 0.72,
      stockGold: -0.15,
      bondGold: 0.28
    },
    statisticalTests: {
      normalityTest: { statistic: 2.45, pValue: 0.12, normal: true },
      stationarityTest: { adfStatistic: -2.85, pValue: 0.05, stationary: true }
    },
    forecasting: {
      predictedValue: 13200000,
      confidenceInterval: { lower: 12800000, upper: 13600000 },
      forecastHorizon: '6 months'
    }
  };

  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  const fetchAnalyticsData = async () => {
    try {
      // Fetch market data
      const marketResponse = await axios.get('http://localhost:8000/api/market-data/market-overview');
      if (marketResponse.data) {
        setMarketData(marketResponse.data);
      }

      // Use sample analytics data for now
      setAnalyticsData(sampleAnalyticsData);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching analytics data:', error);
      setAnalyticsData(sampleAnalyticsData);
      setLoading(false);
    }
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    setUploadedFile(file);
  };

  const performStatisticalAnalysis = async () => {
    if (!uploadedFile) return;

    try {
      const formData = new FormData();
      formData.append('file', uploadedFile);

      const response = await axios.post('http://localhost:8000/api/statistical-analysis/correlation-analysis', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      console.log('Statistical analysis result:', response.data);
      // Handle the analysis result
    } catch (error) {
      console.error('Error performing statistical analysis:', error);
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6 bg-gray-50 min-h-full flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading financial analytics...</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'portfolio-analysis', label: 'Portfolio Analysis', icon: BarChart3 },
    { id: 'risk-analytics', label: 'Risk Analytics', icon: AlertTriangle },
    { id: 'performance-forecasting', label: 'Performance Forecasting', icon: TrendingUp },
    { id: 'statistical-testing', label: 'Statistical Testing', icon: Calculator },
    { id: 'correlation-analysis', label: 'Correlation Analysis', icon: Activity }
  ];

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-full">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Financial Analytics Dashboard</h1>
            <p className="text-gray-600 mt-1">Advanced statistical analysis and risk assessment</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm text-gray-600">Portfolio Value</p>
              <p className="text-2xl font-bold text-gray-900">
                ${(analyticsData?.portfolio?.totalValue || 0).toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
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

      {/* Tab Content */}
      {activeTab === 'portfolio-analysis' && analyticsData && (
        <div className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Return</p>
                  <p className="text-3xl font-bold text-green-600">
                    +${analyticsData.portfolio.totalReturn.toLocaleString()}
                  </p>
                  <p className="text-sm text-gray-500">+{analyticsData.portfolio.annualizedReturn}% annualized</p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-600" />
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Volatility</p>
                  <p className="text-3xl font-bold text-orange-600">
                    {analyticsData.portfolio.volatility}%
                  </p>
                  <p className="text-sm text-gray-500">Annualized standard deviation</p>
                </div>
                <Activity className="w-8 h-8 text-orange-600" />
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Sharpe Ratio</p>
                  <p className="text-3xl font-bold text-blue-600">
                    {analyticsData.portfolio.sharpeRatio}
                  </p>
                  <p className="text-sm text-gray-500">Risk-adjusted return</p>
                </div>
                <Target className="w-8 h-8 text-blue-600" />
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Max Drawdown</p>
                  <p className="text-3xl font-bold text-red-600">
                    {analyticsData.portfolio.maxDrawdown}%
                  </p>
                  <p className="text-sm text-gray-500">Worst peak-to-trough decline</p>
                </div>
                <TrendingDown className="w-8 h-8 text-red-600" />
              </div>
            </div>
          </div>

          {/* Performance Chart */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Portfolio Performance vs Benchmark</h3>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={analyticsData.portfolio.performance}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis tickFormatter={(value) => `$${(value / 1000000).toFixed(1)}M`} />
                <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, '']} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#10B981"
                  strokeWidth={2}
                  name="Portfolio Value"
                />
                <Line
                  type="monotone"
                  dataKey="benchmark"
                  stroke="#6B7280"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  name="Benchmark"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Asset Allocation */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Asset Allocation</h3>
              <ResponsiveContainer width="100%" height={300}>
                <RechartsPieChart>
                  <Pie
                    data={analyticsData.portfolio.assetAllocation}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {analyticsData.portfolio.assetAllocation.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
                  <Legend />
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Allocation Breakdown</h3>
              <div className="space-y-4">
                {analyticsData.portfolio.assetAllocation.map((asset, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: asset.color }}
                      />
                      <span className="text-sm font-medium text-gray-900">{asset.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-semibold text-gray-900">
                        ${asset.value.toLocaleString()}
                      </span>
                      <span className="text-sm text-gray-500 ml-2">
                        ({asset.percentage}%)
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'risk-analytics' && analyticsData && (
        <div className="space-y-6">
          {/* Risk Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Value at Risk (95%)</p>
                  <p className="text-3xl font-bold text-red-600">
                    ${Math.abs(analyticsData.portfolio.riskMetrics.valueAtRisk).toLocaleString()}
                  </p>
                  <p className="text-sm text-gray-500">Maximum expected loss</p>
                </div>
                <AlertTriangle className="w-8 h-8 text-red-600" />
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Expected Shortfall</p>
                  <p className="text-3xl font-bold text-orange-600">
                    ${Math.abs(analyticsData.portfolio.riskMetrics.expectedShortfall).toLocaleString()}
                  </p>
                  <p className="text-sm text-gray-500">Average loss in worst cases</p>
                </div>
                <TrendingDown className="w-8 h-8 text-orange-600" />
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Stress Test Loss</p>
                  <p className="text-3xl font-bold text-red-700">
                    ${Math.abs(analyticsData.portfolio.riskMetrics.stressTestLoss).toLocaleString()}
                  </p>
                  <p className="text-sm text-gray-500">Loss under extreme conditions</p>
                </div>
                <AlertTriangle className="w-8 h-8 text-red-700" />
              </div>
            </div>
          </div>

          {/* Risk Factor Analysis */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Risk Factor Correlations</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {Object.entries(analyticsData.correlations).map(([key, value]) => (
                <div key={key} className="text-center">
                  <p className="text-sm text-gray-600 capitalize">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </p>
                  <p className={`text-2xl font-bold ${value > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {value > 0 ? '+' : ''}{(value * 100).toFixed(0)}%
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'correlation-analysis' && (
        <div className="space-y-6">
          {/* File Upload */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Upload Dataset for Analysis</h3>
            <div className="space-y-4">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
                <div className="text-center">
                  <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <div className="space-y-2">
                    <label htmlFor="file-upload" className="cursor-pointer">
                      <span className="text-sm font-medium text-blue-600 hover:text-blue-500">
                        Upload a file
                      </span>
                      <input
                        id="file-upload"
                        name="file-upload"
                        type="file"
                        className="sr-only"
                        accept=".csv,.xlsx"
                        onChange={handleFileUpload}
                      />
                    </label>
                    <p className="text-xs text-gray-500">CSV or Excel files up to 10MB</p>
                  </div>
                </div>
              </div>

              {uploadedFile && (
                <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <FileText className="w-5 h-5 text-blue-600" />
                    <span className="text-sm font-medium text-gray-900">{uploadedFile.name}</span>
                  </div>
                  <button
                    onClick={performStatisticalAnalysis}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                  >
                    Analyze
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Sample Correlation Matrix */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Sample Correlation Analysis</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Asset Pair
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Correlation
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Strength
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {Object.entries(analyticsData?.correlations || {}).map(([key, value]) => (
                    <tr key={key}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 capitalize">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {(value * 100).toFixed(1)}%
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          Math.abs(value) > 0.7 ? 'bg-red-100 text-red-800' :
                          Math.abs(value) > 0.5 ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {Math.abs(value) > 0.7 ? 'Strong' : Math.abs(value) > 0.5 ? 'Moderate' : 'Weak'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'performance-forecasting' && analyticsData && (
        <div className="space-y-6">
          {/* Forecast Overview */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Performance Forecast</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <p className="text-sm text-gray-600">Predicted Value</p>
                <p className="text-3xl font-bold text-blue-600">
                  ${analyticsData.forecasting.predictedValue.toLocaleString()}
                </p>
                <p className="text-sm text-gray-500">in {analyticsData.forecasting.forecastHorizon}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">Confidence Interval</p>
                <p className="text-lg font-semibold text-gray-900">
                  ${analyticsData.forecasting.confidenceInterval.lower.toLocaleString()} - ${analyticsData.forecasting.confidenceInterval.upper.toLocaleString()}
                </p>
                <p className="text-sm text-gray-500">95% confidence</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">Expected Return</p>
                <p className="text-3xl font-bold text-green-600">
                  +{((analyticsData.forecasting.predictedValue - analyticsData.portfolio.totalValue) / analyticsData.portfolio.totalValue * 100).toFixed(1)}%
                </p>
                <p className="text-sm text-gray-500">Projected growth</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'statistical-testing' && analyticsData && (
        <div className="space-y-6">
          {/* Statistical Tests */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Normality Test</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Test Statistic:</span>
                  <span className="text-sm font-medium">{analyticsData.statisticalTests.normalityTest.statistic.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">P-Value:</span>
                  <span className="text-sm font-medium">{analyticsData.statisticalTests.normalityTest.pValue.toFixed(3)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Result:</span>
                  <span className={`text-sm font-medium ${analyticsData.statisticalTests.normalityTest.normal ? 'text-green-600' : 'text-red-600'}`}>
                    {analyticsData.statisticalTests.normalityTest.normal ? 'Normal Distribution' : 'Non-Normal Distribution'}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Stationarity Test</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">ADF Statistic:</span>
                  <span className="text-sm font-medium">{analyticsData.statisticalTests.stationarityTest.adfStatistic.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">P-Value:</span>
                  <span className="text-sm font-medium">{analyticsData.statisticalTests.stationarityTest.pValue.toFixed(3)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Result:</span>
                  <span className={`text-sm font-medium ${analyticsData.statisticalTests.stationarityTest.stationary ? 'text-green-600' : 'text-red-600'}`}>
                    {analyticsData.statisticalTests.stationarityTest.stationary ? 'Stationary' : 'Non-Stationary'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FinancialAnalyticsDashboard;
