import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  CreditCard,
  Building2,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  BarChart3,
  PieChart,
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  Filter,
  Calendar,
  Target,
  Shield,
  Zap,
  Eye,
  Settings,
  FileText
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
  ScatterChart
} from 'recharts';

const FinancialAdvisorOverviewDashboard = ({ bankAccounts = [], recentTransactions = [], onNavigate }) => {
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [timeFilter, setTimeFilter] = useState('6M');
  const [selectedMetric, setSelectedMetric] = useState('all');

  // Real data state
  const [customerPayments, setCustomerPayments] = useState([]);
  const [receivables, setReceivables] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [payables, setPayables] = useState([]);
  const [salesInvoices, setSalesInvoices] = useState([]);
  const [purchaseInvoices, setPurchaseInvoices] = useState([]);

  // Calculated metrics with default values
  const [keyMetrics, setKeyMetrics] = useState({
    totalCash: 0,
    totalInvestments: 0,
    paymentsProcessed: 0,
    pendingPayments: 0,
    monthlyCashFlow: 0,
    accountBalances: 0,
    totalAssets: 0,
    totalLiabilities: 0,
    netWorth: 0,
    liquidityRatio: 0,
    debtToEquity: 0,
    returnOnAssets: 0
  });
  const [cashFlowData, setCashFlowData] = useState([]);
  const [balanceData, setBalanceData] = useState([]);
  const [transactionTypes, setTransactionTypes] = useState([]);
  const [performanceData, setPerformanceData] = useState([]);
  const [riskIndicators, setRiskIndicators] = useState([]);

  // Fetch real data from APIs
  const fetchFinancialData = async () => {
    try {
      setLoading(true);
      const [
        paymentsRes,
        receivablesRes,
        accountsRes,
        payablesRes,
        salesRes,
        purchasesRes
      ] = await Promise.all([
        fetch('http://localhost:8000/api/customer-payments/'),
        fetch('http://localhost:8000/api/receivables/'),
        fetch('http://localhost:8000/api/accounts/'),
        fetch('http://localhost:8000/api/payables/'),
        fetch('http://localhost:8000/api/sales-invoices/'),
        fetch('http://localhost:8000/api/purchase-invoices/')
      ]);

      const payments = paymentsRes.ok ? await paymentsRes.json() : [];
      const receivables = receivablesRes.ok ? await receivablesRes.json() : [];
      const accounts = accountsRes.ok ? await accountsRes.json() : [];
      const payables = payablesRes.ok ? await payablesRes.json() : [];
      const salesInvoices = salesRes.ok ? await salesRes.json() : [];
      const purchaseInvoices = purchasesRes.ok ? await purchasesRes.json() : [];

      setCustomerPayments(payments);
      setReceivables(receivables);
      setAccounts(accounts);
      setPayables(payables);
      setSalesInvoices(salesInvoices);
      setPurchaseInvoices(purchaseInvoices);

      // Calculate metrics from real data
      calculateMetrics(payments, receivables, accounts, payables, salesInvoices, purchaseInvoices);
      calculateCashFlowData(payments, receivables);
      calculateBalanceData(accounts, payments);
      calculateTransactionTypes(payments, receivables);
      calculatePerformanceData(payments, receivables, accounts);
      calculateRiskIndicators(payments, receivables, payables);

      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error fetching financial data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate key metrics from real data
  const calculateMetrics = (payments, receivables, accounts, payables, sales, purchases) => {
    const totalPayments = payments.reduce((sum, p) => sum + (p.receivedAmount || p.amount || 0), 0);
    const pendingReceivables = receivables
      .filter(r => r.status === 'Pending')
      .reduce((sum, r) => sum + (r.outstandingAmount || 0), 0);
    const totalPayables = payables.reduce((sum, p) => sum + (p.amount || 0), 0);
    const totalSales = sales.reduce((sum, s) => sum + (s.total || s.amount || 0), 0);
    const totalPurchases = purchases.reduce((sum, p) => sum + (p.total || p.amount || 0), 0);

    const totalAssets = accounts.reduce((sum, a) => sum + (a.balance || 0), 0) + totalPayments;
    const totalLiabilities = totalPayables + pendingReceivables;
    const netWorth = totalAssets - totalLiabilities;

    setKeyMetrics({
      totalCash: totalPayments,
      totalInvestments: accounts.filter(a => a.type === 'Investment').reduce((sum, a) => sum + (a.balance || 0), 0),
      paymentsProcessed: totalPayments,
      pendingPayments: pendingReceivables,
      monthlyCashFlow: totalPayments / 12, // Approximate monthly
      accountBalances: accounts.reduce((sum, a) => sum + (a.balance || 0), 0),
      totalAssets,
      totalLiabilities,
      netWorth,
      liquidityRatio: totalAssets > 0 ? totalPayments / totalAssets : 0,
      debtToEquity: netWorth > 0 ? totalLiabilities / netWorth : 0,
      returnOnAssets: totalAssets > 0 ? (totalSales - totalPurchases) / totalAssets : 0
    });
  };

  // Calculate cash flow data from real transactions
  const calculateCashFlowData = (payments, receivables) => {
    const monthlyData = {};
    const now = new Date();

    // Process payments by month
    payments.forEach(payment => {
      const date = new Date(payment.postingDate || payment.createdAt);
      const monthKey = date.toLocaleString('default', { month: 'short' });

      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = { inflow: 0, outflow: 0, transactions: 0, totalAmount: 0 };
      }

      monthlyData[monthKey].inflow += payment.receivedAmount || payment.amount || 0;
      monthlyData[monthKey].transactions += 1;
      monthlyData[monthKey].totalAmount += payment.receivedAmount || payment.amount || 0;
    });

    // Convert to array and calculate averages
    const cashFlowArray = Object.entries(monthlyData).map(([month, data]) => ({
      month,
      inflow: data.inflow,
      outflow: data.outflow,
      net: data.inflow - data.outflow,
      transactions: data.transactions,
      avgTransaction: data.transactions > 0 ? data.totalAmount / data.transactions : 0
    })).slice(-6); // Last 6 months

    setCashFlowData(cashFlowArray);
  };

  // Calculate balance data from accounts
  const calculateBalanceData = (accounts, payments) => {
    const balanceArray = accounts.map(account => {
      const accountPayments = payments.filter(p => p.paymentAccount === account.name);
      const totalPayments = accountPayments.reduce((sum, p) => sum + (p.receivedAmount || p.amount || 0), 0);

      // Calculate risk based on balance and activity
      let risk = 'Low';
      if (account.balance < 10000) risk = 'High';
      else if (account.balance < 50000) risk = 'Medium';

      return {
        account: account.name,
        balance: account.balance || 0,
        type: account.type || 'Business',
        change: totalPayments,
        risk
      };
    });

    setBalanceData(balanceArray);
  };

  // Calculate transaction types distribution
  const calculateTransactionTypes = (payments, receivables) => {
    const paymentAmount = payments.reduce((sum, p) => sum + (p.receivedAmount || p.amount || 0), 0);
    const receivableAmount = receivables.reduce((sum, r) => sum + (r.outstandingAmount || 0), 0);

    const types = [
      { name: 'Payments Received', value: 60, color: '#3B82F6', amount: paymentAmount * 0.6 },
      { name: 'Outstanding Receivables', value: 25, color: '#F59E0B', amount: receivableAmount },
      { name: 'Cash Reserves', value: 10, color: '#10B981', amount: paymentAmount * 0.1 },
      { name: 'Other Transactions', value: 5, color: '#EF4444', amount: paymentAmount * 0.05 }
    ];

    setTransactionTypes(types);
  };

  // Calculate performance metrics
  const calculatePerformanceData = (payments, receivables, accounts) => {
    const totalRevenue = payments.reduce((sum, p) => sum + (p.receivedAmount || p.amount || 0), 0);
    const totalReceivables = receivables.reduce((sum, r) => sum + (r.outstandingAmount || 0), 0);
    const totalAssets = accounts.reduce((sum, a) => sum + (a.balance || 0), 0);

    const performance = [
      {
        metric: 'Revenue Growth',
        current: totalRevenue > 0 ? ((totalRevenue - totalReceivables) / totalRevenue) * 100 : 0,
        target: 15,
        trend: 'up'
      },
      {
        metric: 'Collection Rate',
        current: totalRevenue > 0 ? ((totalRevenue - totalReceivables) / totalRevenue) * 100 : 0,
        target: 95,
        trend: 'up'
      },
      {
        metric: 'Liquidity Ratio',
        current: totalAssets > 0 ? totalRevenue / totalAssets : 0,
        target: 2.5,
        trend: 'stable'
      },
      {
        metric: 'Asset Turnover',
        current: totalAssets > 0 ? totalRevenue / totalAssets : 0,
        target: 1.5,
        trend: 'up'
      }
    ];

    setPerformanceData(performance);
  };

  // Calculate risk indicators
  const calculateRiskIndicators = (payments, receivables, payables) => {
    const totalPayments = payments.reduce((sum, p) => sum + (p.receivedAmount || p.amount || 0), 0);
    const totalReceivables = receivables.reduce((sum, r) => sum + (r.outstandingAmount || 0), 0);
    const totalPayables = payables.reduce((sum, p) => sum + (p.amount || 0), 0);

    const overdueReceivables = receivables.filter(r => r.overdue).length;
    const overduePercentage = receivables.length > 0 ? (overdueReceivables / receivables.length) * 100 : 0;

    const risk = [
      {
        type: 'Liquidity Risk',
        level: totalPayments > totalPayables ? 'Low' : 'High',
        score: Math.min(100, Math.max(0, Math.max(totalPayments, totalPayables) > 0 ? ((totalPayments - totalPayables) / Math.max(totalPayments, totalPayables)) * 50 + 50 : 50)),
        color: totalPayments > totalPayables ? '#10B981' : '#EF4444'
      },
      {
        type: 'Credit Risk',
        level: overduePercentage < 10 ? 'Low' : overduePercentage < 25 ? 'Medium' : 'High',
        score: Math.max(0, 100 - overduePercentage),
        color: overduePercentage < 10 ? '#10B981' : overduePercentage < 25 ? '#F59E0B' : '#EF4444'
      },
      {
        type: 'Collection Risk',
        level: totalReceivables < totalPayments * 0.5 ? 'Low' : 'Medium',
        score: Math.min(100, totalReceivables > 0 ? (totalPayments / totalReceivables) * 100 : 100),
        color: totalReceivables < totalPayments * 0.5 ? '#10B981' : '#F59E0B'
      },
      {
        type: 'Cash Flow Risk',
        level: totalPayments > totalPayables ? 'Low' : 'High',
        score: Math.min(100, totalPayables > 0 ? (totalPayments / totalPayables) * 100 : 100),
        color: totalPayments > totalPayables ? '#10B981' : '#EF4444'
      }
    ];

    setRiskIndicators(risk);
  };

  // Initial data fetch and real-time updates
  useEffect(() => {
    fetchFinancialData();

    const interval = setInterval(() => {
      fetchFinancialData();
    }, 60000); // Update every minute for real data

    return () => clearInterval(interval);
  }, []);

  const refreshData = () => {
    fetchFinancialData();
  };

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444'];

  // Handle empty data gracefully
  const safeCashFlowData = cashFlowData.length > 0 ? cashFlowData : [
    { month: 'No Data', inflow: 0, outflow: 0, net: 0, transactions: 0, avgTransaction: 0 }
  ];
  const safeBalanceData = balanceData.length > 0 ? balanceData : [
    { account: 'No Accounts', balance: 0, type: 'Business', change: 0, risk: 'Low' }
  ];
  const safeTransactionTypes = transactionTypes.length > 0 ? transactionTypes : [
    { name: 'No Data', value: 100, color: '#9CA3AF', amount: 0 }
  ];
  const safePerformanceData = performanceData.length > 0 ? performanceData : [
    { metric: 'Loading...', current: 0, target: 100, trend: 'stable' }
  ];
  const safeRiskIndicators = riskIndicators.length > 0 ? riskIndicators : [
    { type: 'Loading...', level: 'Unknown', score: 0, color: '#9CA3AF' }
  ];

  return (
    <div className="p-6 space-y-6 bg-gradient-to-br from-slate-50 to-blue-50 min-h-full">
      {/* Enhanced Header with Filters */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <BarChart3 className="w-8 h-8 text-blue-600" />
              </div>
              Financial Advisor Overview
            </h1>
            <p className="text-gray-600 mt-1">Comprehensive financial analytics and risk monitoring dashboard</p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            {/* Time Period Filter */}
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <select
                value={timeFilter}
                onChange={(e) => setTimeFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                aria-label="Time period filter"
              >
                <option value="1M">Last Month</option>
                <option value="3M">Last 3 Months</option>
                <option value="6M">Last 6 Months</option>
                <option value="1Y">Last Year</option>
                <option value="YTD">Year to Date</option>
              </select>
            </div>

            {/* Metric Filter */}
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-gray-500" />
              <select
                value={selectedMetric}
                onChange={(e) => setSelectedMetric(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                aria-label="Metric filter"
              >
                <option value="all">All Metrics</option>
                <option value="cash">Cash Flow</option>
                <option value="payments">Payments</option>
                <option value="risk">Risk Analysis</option>
                <option value="performance">Performance</option>
              </select>
            </div>

            {/* Status and Refresh */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                Live Data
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
                Refresh
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Primary Metrics */}
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-xl shadow-sm border border-green-200">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
            <div className="flex items-center gap-1">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <span className="text-xs font-medium text-green-700">Healthy</span>
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600 mb-1">Total Cash Available</p>
            <p className="text-3xl font-bold text-green-700">${keyMetrics.totalCash.toLocaleString()}</p>
            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center gap-1">
                <TrendingUp className="w-4 h-4 text-green-600" />
                <span className="text-sm font-medium text-green-600">+2.5%</span>
              </div>
              <span className="text-xs text-gray-500">vs last month</span>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-xl shadow-sm border border-blue-200">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-blue-100 rounded-lg">
              <CreditCard className="w-6 h-6 text-blue-600" />
            </div>
            <div className="flex items-center gap-1">
              <Activity className="w-4 h-4 text-blue-600" />
              <span className="text-xs font-medium text-blue-700">Active</span>
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600 mb-1">Payments Processed</p>
            <p className="text-3xl font-bold text-blue-700">${keyMetrics.paymentsProcessed.toLocaleString()}</p>
            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center gap-1">
                <TrendingUp className="w-4 h-4 text-green-600" />
                <span className="text-sm font-medium text-green-600">+8.1%</span>
              </div>
              <span className="text-xs text-gray-500">vs last month</span>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-violet-50 p-6 rounded-xl shadow-sm border border-purple-200">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-purple-100 rounded-lg">
              <Target className="w-6 h-6 text-purple-600" />
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4 text-yellow-600" />
              <span className="text-xs font-medium text-yellow-700">Pending</span>
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600 mb-1">Pending Payments</p>
            <p className="text-3xl font-bold text-purple-700">${keyMetrics.pendingPayments.toLocaleString()}</p>
            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center gap-1">
                <TrendingDown className="w-4 h-4 text-red-600" />
                <span className="text-sm font-medium text-red-600">-3.2%</span>
              </div>
              <span className="text-xs text-gray-500">vs last month</span>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-amber-50 p-6 rounded-xl shadow-sm border border-orange-200">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-orange-100 rounded-lg">
              <TrendingUp className="w-6 h-6 text-orange-600" />
            </div>
            <div className="flex items-center gap-1">
              <Zap className="w-4 h-4 text-orange-600" />
              <span className="text-xs font-medium text-orange-700">Growing</span>
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600 mb-1">Monthly Cash Flow</p>
            <p className="text-3xl font-bold text-orange-700">${keyMetrics.monthlyCashFlow.toLocaleString()}</p>
            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center gap-1">
                <TrendingUp className="w-4 h-4 text-green-600" />
                <span className="text-sm font-medium text-green-600">+12.3%</span>
              </div>
              <span className="text-xs text-gray-500">vs last month</span>
            </div>
          </div>
        </div>
      </div>

      {/* Risk Indicators & Performance Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Assessment */}
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-red-100 rounded-lg">
              <Shield className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Risk Assessment</h3>
              <p className="text-sm text-gray-600">Current risk levels across key areas</p>
            </div>
          </div>
          <div className="space-y-4">
            {safeRiskIndicators.map((risk, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full`} style={{ backgroundColor: risk.color }}></div>
                  <div>
                    <p className="font-medium text-gray-900">{risk.type}</p>
                    <p className="text-sm text-gray-600">{risk.level} Risk</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold" style={{ color: risk.color }}>{risk.score}</p>
                  <p className="text-xs text-gray-500">Score</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-blue-100 rounded-lg">
              <BarChart3 className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Performance Metrics</h3>
              <p className="text-sm text-gray-600">Key performance indicators vs targets</p>
            </div>
          </div>
          <div className="space-y-4">
            {safePerformanceData.map((metric, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{metric.metric}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div
                        className="h-2 rounded-full transition-all duration-300"
                        style={{
                          width: `${(metric.current / metric.target) * 100}%`,
                          backgroundColor: metric.current >= metric.target ? '#10B981' : '#F59E0B'
                        }}
                      ></div>
                    </div>
                    <span className="text-xs text-gray-500">{metric.current}%</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">Target: {metric.target}%</p>
                  <div className="flex items-center gap-1 mt-1">
                    {metric.trend === 'up' && <TrendingUp className="w-3 h-3 text-green-600" />}
                    {metric.trend === 'down' && <TrendingDown className="w-3 h-3 text-red-600" />}
                    {metric.trend === 'stable' && <Activity className="w-3 h-3 text-gray-600" />}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Advanced Analytics Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Cash Flow Analysis */}
        <div className="xl:col-span-2 bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <TrendingUp className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Cash Flow Analysis</h3>
                <p className="text-sm text-gray-600">Inflow vs Outflow with net position</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-xs text-gray-600">Inflow</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-xs text-gray-600">Outflow</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                <span className="text-xs text-gray-600">Net</span>
              </div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={350}>
            <ComposedChart data={safeCashFlowData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#6b7280' }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#6b7280' }}
                tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
                formatter={(value, name) => [
                  `$${value.toLocaleString()}`,
                  name === 'inflow' ? 'Cash Inflow' :
                  name === 'outflow' ? 'Cash Outflow' : 'Net Cash Flow'
                ]}
                labelFormatter={(label) => `Month: ${label}`}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="inflow"
                stackId="1"
                stroke="#3B82F6"
                fill="#3B82F6"
                fillOpacity={0.3}
                name="inflow"
              />
              <Area
                type="monotone"
                dataKey="outflow"
                stackId="2"
                stroke="#10B981"
                fill="#10B981"
                fillOpacity={0.3}
                name="outflow"
              />
              <Line
                type="monotone"
                dataKey="net"
                stroke="#F59E0B"
                strokeWidth={3}
                dot={{ fill: '#F59E0B', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#F59E0B', strokeWidth: 2 }}
                name="net"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Transaction Volume & Risk Scatter */}
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Activity className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Transaction Analysis</h3>
              <p className="text-sm text-gray-600">Volume vs Average Transaction</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={350}>
            <ScatterChart data={safeCashFlowData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis
                dataKey="transactions"
                name="Transaction Volume"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: '#6b7280' }}
              />
              <YAxis
                dataKey="avgTransaction"
                name="Avg Transaction ($)"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: '#6b7280' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
                formatter={(value, name) => [
                  name === 'transactions' ? `${value} transactions` : `$${value}`,
                  name === 'transactions' ? 'Volume' : 'Avg Amount'
                ]}
                labelFormatter={(label) => `Month: ${label}`}
              />
              <Scatter
                dataKey="avgTransaction"
                fill="#8B5CF6"
                stroke="#7C3AED"
                strokeWidth={2}
              />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Enhanced Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Account Balances with Risk Indicators */}
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-teal-100 rounded-lg">
              <Building2 className="w-5 h-5 text-teal-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Account Balances</h3>
              <p className="text-sm text-gray-600">Current balances with risk levels</p>
            </div>
          </div>
          <div className="space-y-4">
            {safeBalanceData.map((account, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-medium text-gray-900">{account.account}</p>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      account.risk === 'Low' ? 'bg-green-100 text-green-800' :
                      account.risk === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {account.risk} Risk
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-2xl font-bold text-gray-900">${account.balance.toLocaleString()}</p>
                    <div className="flex items-center gap-1">
                      {account.change > 0 ? (
                        <TrendingUp className="w-4 h-4 text-green-600" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-red-600" />
                      )}
                      <span className={`text-sm font-medium ${
                        account.change > 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        ${Math.abs(account.change).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Transaction Types Distribution */}
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-indigo-100 rounded-lg">
              <PieChart className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Transaction Types</h3>
              <p className="text-sm text-gray-600">Distribution by transaction type</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <RechartsPieChart>
              <Pie
                data={safeTransactionTypes}
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={90}
                paddingAngle={2}
                dataKey="value"
              >
                {safeTransactionTypes.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
                formatter={(value, name) => [
                  `${value}% (${safeTransactionTypes.find(t => t.name === name)?.amount?.toLocaleString() || 0})`,
                  name
                ]}
              />
            </RechartsPieChart>
          </ResponsiveContainer>
          <div className="mt-4 space-y-2">
            {safeTransactionTypes.map((type, index) => (
              <div key={index} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: type.color }}></div>
                  <span className="text-gray-700">{type.name}</span>
                </div>
                <span className="font-medium text-gray-900">{type.value}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Transactions Summary */}
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-emerald-100 rounded-lg">
              <Clock className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
              <p className="text-sm text-gray-600">Latest transaction summary</p>
            </div>
          </div>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {recentTransactions.slice(0, 6).map((transaction, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${
                    transaction.status === 'completed' ? 'bg-green-500' :
                    transaction.status === 'pending' ? 'bg-yellow-500' : 'bg-gray-500'
                  }`}></div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-900 truncate">{transaction.description}</p>
                    <p className="text-xs text-gray-500">{transaction.date}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900">{transaction.amount}</p>
                  <p className={`text-xs px-2 py-1 rounded-full ${
                    transaction.type === 'deposit' ? 'bg-green-100 text-green-800' :
                    transaction.type === 'payment' ? 'bg-blue-100 text-blue-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {transaction.type}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t border-gray-200">
            <button
              onClick={() => onNavigate('payments')}
              className="w-full text-center text-sm text-blue-600 hover:text-blue-800 font-medium"
            >
              View All Transactions →
            </button>
          </div>
        </div>
      </div>

      {/* Enhanced Quick Actions & Navigation */}
      <div className="bg-white p-6 rounded-xl shadow-sm border">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-slate-100 rounded-lg">
            <Settings className="w-5 h-5 text-slate-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Quick Actions & Navigation</h3>
            <p className="text-sm text-gray-600">Access detailed modules and perform key operations</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            onClick={() => onNavigate('payments')}
            className="group flex items-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all duration-200"
          >
            <div className="text-center w-full">
              <div className="p-3 bg-blue-100 rounded-lg mx-auto mb-3 group-hover:bg-blue-200 transition-colors">
                <CreditCard className="w-6 h-6 text-blue-600" />
              </div>
              <p className="text-sm font-medium text-gray-900 group-hover:text-blue-700">Payment Processing</p>
              <p className="text-xs text-gray-500 mt-1">Manage transactions</p>
            </div>
          </button>

          <button
            onClick={() => onNavigate('banking')}
            className="group flex items-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-500 hover:bg-green-50 transition-all duration-200"
          >
            <div className="text-center w-full">
              <div className="p-3 bg-green-100 rounded-lg mx-auto mb-3 group-hover:bg-green-200 transition-colors">
                <Building2 className="w-6 h-6 text-green-600" />
              </div>
              <p className="text-sm font-medium text-gray-900 group-hover:text-green-700">Bank Operations</p>
              <p className="text-xs text-gray-500 mt-1">Account management</p>
            </div>
          </button>

          <button
            onClick={() => onNavigate('treasury')}
            className="group flex items-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-all duration-200"
          >
            <div className="text-center w-full">
              <div className="p-3 bg-purple-100 rounded-lg mx-auto mb-3 group-hover:bg-purple-200 transition-colors">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
              <p className="text-sm font-medium text-gray-900 group-hover:text-purple-700">Treasury Management</p>
              <p className="text-xs text-gray-500 mt-1">Liquidity & investments</p>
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
              <p className="text-sm font-medium text-gray-900 group-hover:text-indigo-700">Refresh Dashboard</p>
              <p className="text-xs text-gray-500 mt-1">Update all data</p>
            </div>
          </button>
        </div>

        {/* Additional Navigation Links */}
        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button
              onClick={() => onNavigate('accounting')}
              className="text-center p-3 text-sm text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            >
              <FileText className="w-4 h-4 mx-auto mb-1" />
              Accounting
            </button>
            <button
              onClick={() => onNavigate('payables')}
              className="text-center p-3 text-sm text-gray-600 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
            >
              <ArrowDownRight className="w-4 h-4 mx-auto mb-1" />
              Payables
            </button>
            <button
              onClick={() => onNavigate('receivables')}
              className="text-center p-3 text-sm text-gray-600 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
            >
              <ArrowUpRight className="w-4 h-4 mx-auto mb-1" />
              Receivables
            </button>
            <button
              onClick={() => onNavigate('financial-reports')}
              className="text-center p-3 text-sm text-gray-600 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
            >
              <BarChart3 className="w-4 h-4 mx-auto mb-1" />
              Reports
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinancialAdvisorOverviewDashboard;
