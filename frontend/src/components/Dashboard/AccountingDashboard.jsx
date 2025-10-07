import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Calculator,
  FileText,
  CreditCard,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Receipt,
  Building2,
  Users,
  Calendar,
  Plus,
  Eye,
  Edit,
  Trash2,
  Download,
  Upload,
  Search,
  Filter,
  CheckCircle,
  AlertCircle,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  PieChart,
  BarChart3,
  Info,
  X,
  Play,
  MoreHorizontal,
  ChevronDown,
  ChevronRight,
  Folder,
  File,
  BookOpen,
  LayoutGrid,
  List,
  Hash,
  Type,
  Tag,
  Coins,
  Link,
  FileText as FileTextIcon
} from 'lucide-react';

// Custom CSS animations
const chartAnimations = `
  @keyframes fade-in-up {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes fade-in-scale {
    from {
      opacity: 0;
      transform: scale(0.8);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }

  @keyframes fade-in {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  @keyframes slide-in-left {
    from {
      opacity: 0;
      transform: translateX(-20px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }

  @keyframes bounce-in {
    0% {
      opacity: 0;
      transform: scale(0.3);
    }
    50% {
      opacity: 1;
      transform: scale(1.05);
    }
    70% {
      transform: scale(0.9);
    }
    100% {
      opacity: 1;
      transform: scale(1);
    }
  }

  .animate-fade-in-up {
    animation: fade-in-up 0.6s ease-out forwards;
  }

  .animate-fade-in-scale {
    animation: fade-in-scale 0.8s ease-out forwards;
  }

  .animate-fade-in {
    animation: fade-in 0.4s ease-out forwards;
  }

  .animate-slide-in-left {
    animation: slide-in-left 0.5s ease-out forwards;
  }

  .animate-bounce-in {
    animation: bounce-in 0.6s ease-out forwards;
  }
`;

// Inject animations into document head
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.textContent = chartAnimations;
  document.head.appendChild(styleSheet);
}


const AccountingDashboard = ({ activeDashboard, onNavigate }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [expandedSections, setExpandedSections] = useState({
    chartOfAccounts: true,
    payables: false,
    receivables: false,
    financialReports: false
  });
  const [dashboardData, setDashboardData] = useState({
    stats: {
      totalRevenue: 0,
      totalExpenses: 0,
      netProfit: 0,
      outstandingInvoices: 0
    },
    charts: {
      monthlySales: [],
      monthlyPurchases: [],
      receivableAging: [],
      payableAging: []
    },
    summary: {
      accounts: { total: 0, active: 0 },
      payables: { total: 0, outstanding: 0, overdue: 0 },
      receivables: { total: 0, outstanding: 0, overdue: 0 },
      reports: { available: 3 }
    }
  });
  const [loading, setLoading] = useState(true);
  const [accounts, setAccounts] = useState([]);
  const [accountsLoading, setAccountsLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [payables, setPayables] = useState([]);
  const [payablesLoading, setPayablesLoading] = useState(false);
  const [showAddPayableModal, setShowAddPayableModal] = useState(false);
  const [editingPayable, setEditingPayable] = useState(null);
  const [receivables, setReceivables] = useState([]);
  const [receivablesLoading, setReceivablesLoading] = useState(false);
  const [showAddReceivableModal, setShowAddReceivableModal] = useState(false);
  const [editingReceivable, setEditingReceivable] = useState(null);
  const [reportData, setReportData] = useState(null);
  const [reportType, setReportType] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [viewingAccount, setViewingAccount] = useState(null);
  const [viewingPayable, setViewingPayable] = useState(null);
  const [selectedChartData, setSelectedChartData] = useState(null);
  const [animatedValues, setAnimatedValues] = useState({
    totalRevenue: 0,
    totalExpenses: 0,
    netProfit: 0,
    outstandingInvoices: 0
  });
  const [chartExpanded, setChartExpanded] = useState({
    purchases: false,
    sales: false,
    receivableAging: false,
    payableAging: false
  });
  const [chartType, setChartType] = useState({
    purchases: 'bar',
    sales: 'bar',
    receivableAging: 'donut',
    payableAging: 'donut'
  });

  // Fetch dashboard data on component mount
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        console.log('Fetching accounting dashboard data...');
        const response = await axios.get('http://localhost:8000/api/dashboard/accounting');
        const apiData = response.data;
        console.log('Received dashboard data:', apiData);

        // Merge API data with existing summary data
        setDashboardData(prev => ({
          ...prev,
          stats: apiData.stats || prev.stats,
          charts: apiData.charts || prev.charts
        }));
        console.log('Updated dashboardData:', {
          stats: apiData.stats || prev.stats,
          charts: apiData.charts || prev.charts
        });

        // Animate the stats values
        const targetValues = apiData.stats || prev.stats;
        console.log('Animating values:', targetValues);
        animateValues(targetValues);

        // Fetch summary data for overview cards
        await fetchSummaryData();
      } catch (error) {
        console.error('Error fetching accounting dashboard data:', error);
        // Set default data if API fails
        setDashboardData(prev => ({
          ...prev,
          stats: {
            totalRevenue: 0,
            totalExpenses: 0,
            netProfit: 0,
            outstandingInvoices: 0
          },
          charts: {
            monthlySales: [],
            monthlyPurchases: [],
            receivableAging: [],
            payableAging: []
          }
        }));
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const fetchSummaryData = async () => {
    try {
      console.log('Fetching summary data...');

      // Fetch accounts summary
      const accountsResponse = await axios.get('http://localhost:8000/api/accounts/');
      const accounts = accountsResponse.data;
      console.log('Accounts data:', accounts);
      const activeAccounts = accounts.filter(account => account.isActive).length;

      // Fetch payables summary
      const payablesResponse = await axios.get('http://localhost:8000/api/payables/');
      const payables = payablesResponse.data;
      console.log('Payables data:', payables);
      const totalPayables = payables.reduce((sum, p) => sum + p.outstandingAmount, 0);
      const overduePayables = payables.filter(p => p.status === 'Overdue').reduce((sum, p) => sum + p.outstandingAmount, 0);

      // Fetch receivables summary
      const receivablesResponse = await axios.get('http://localhost:8000/api/receivables/');
      const receivables = receivablesResponse.data;
      console.log('Receivables data:', receivables);
      const totalReceivables = receivables.reduce((sum, r) => sum + r.outstandingAmount, 0);
      const overdueReceivables = receivables.filter(r => r.status === 'Overdue').reduce((sum, r) => sum + r.outstandingAmount, 0);

      // Fetch sales invoices for monthly sales data
      const salesResponse = await axios.get('http://localhost:8000/api/sales-invoices/');
      const salesInvoices = salesResponse.data;
      console.log('Sales invoices data:', salesInvoices);

      // Fetch purchase invoices for monthly purchases data
      const purchasesResponse = await axios.get('http://localhost:8000/api/purchase-invoices/');
      const purchaseInvoices = purchasesResponse.data;
      console.log('Purchase invoices data:', purchaseInvoices);

      // Calculate aging data for charts
      const calculateAgingData = (data, type) => {
        const ageGroups = {};
        data.forEach(item => {
          const age = item.age || 'Current';
          if (!ageGroups[age]) {
            ageGroups[age] = 0;
          }
          ageGroups[age] += item.outstandingAmount || 0;
        });

        return Object.entries(ageGroups).map(([age, total]) => ({
          _id: age,
          total: total
        }));
      };

      // Calculate monthly data
      const calculateMonthlyData = (invoices) => {
        const monthlyGroups = {};
        invoices.forEach(invoice => {
          if (invoice.date) {
            const date = new Date(invoice.date);
            const monthYear = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            if (!monthlyGroups[monthYear]) {
              monthlyGroups[monthYear] = 0;
            }
            monthlyGroups[monthYear] += invoice.grandTotal || invoice.totalAmount || invoice.amount || 0;
          }
        });

        return Object.entries(monthlyGroups).map(([month, total]) => ({
          _id: month,
          total: total
        })).sort((a, b) => a._id.localeCompare(b._id));
      };

      const receivableAging = calculateAgingData(receivables, 'receivable');
      const payableAging = calculateAgingData(payables, 'payable');
      const monthlySales = calculateMonthlyData(salesInvoices);
      const monthlyPurchases = calculateMonthlyData(purchaseInvoices);

      console.log('Calculated receivable aging:', receivableAging);
      console.log('Calculated payable aging:', payableAging);
      console.log('Calculated monthly sales:', monthlySales);
      console.log('Calculated monthly purchases:', monthlyPurchases);

      const summaryData = {
        accounts: { total: accounts.length, active: activeAccounts },
        payables: { total: payables.length, outstanding: totalPayables, overdue: overduePayables },
        receivables: { total: receivables.length, outstanding: totalReceivables, overdue: overdueReceivables },
        reports: { available: 3 }
      };
      console.log('Setting summary data:', summaryData);

      setDashboardData(prev => ({
        ...prev,
        summary: summaryData,
        charts: {
          ...prev.charts,
          receivableAging: receivableAging,
          payableAging: payableAging,
          monthlySales: monthlySales,
          monthlyPurchases: monthlyPurchases
        }
      }));
    } catch (error) {
      console.error('Error fetching summary data:', error);
    }
  };

  // Function to animate stat values
  const animateValues = (targetValues) => {
    const duration = 1500; // 1.5 seconds
    const steps = 60;
    const increment = duration / steps;

    let currentStep = 0;
    const timer = setInterval(() => {
      currentStep++;
      const progress = currentStep / steps;

      // Easing function for smooth animation
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);

      setAnimatedValues({
        totalRevenue: Math.floor(targetValues.totalRevenue * easeOutQuart),
        totalExpenses: Math.floor(targetValues.totalExpenses * easeOutQuart),
        netProfit: Math.floor(targetValues.netProfit * easeOutQuart),
        outstandingInvoices: Math.floor(targetValues.outstandingInvoices * easeOutQuart)
      });

      if (currentStep >= steps) {
        clearInterval(timer);
        // Set final values
        setAnimatedValues(targetValues);
      }
    }, increment);
  };

  // Set activeTab based on activeDashboard
  useEffect(() => {
    if (activeDashboard === 'chart-of-accounts') {
      setActiveTab('chart-of-accounts');
    } else if (activeDashboard === 'payables') {
      setActiveTab('payables');
    } else if (activeDashboard === 'receivables') {
      setActiveTab('receivables');
    } else if (activeDashboard === 'financial-reports') {
      setActiveTab('financial-reports');
    } else {
      setActiveTab('overview');
    }
  }, [activeDashboard]);

  // Fetch chart of accounts data
  useEffect(() => {
    if (activeTab === 'chart-of-accounts') {
      fetchAccounts();
    }
  }, [activeTab]);

  // Fetch payables data
  useEffect(() => {
    if (activeTab === 'payables') {
      fetchPayables();
    }
  }, [activeTab]);

  // Fetch receivables data
  useEffect(() => {
    if (activeTab === 'receivables') {
      fetchReceivables();
    }
  }, [activeTab]);

  // Debug modal states
  useEffect(() => {
    console.log('Modal states updated - showAddModal:', showAddModal, 'showAddPayableModal:', showAddPayableModal);
  }, [showAddModal, showAddPayableModal]);



  const fetchAccounts = async () => {
    setAccountsLoading(true);
    try {
      const response = await axios.get('http://localhost:8000/api/accounts/');
      setAccounts(response.data);
    } catch (error) {
      console.error('Error fetching accounts:', error);
    } finally {
      setAccountsLoading(false);
    }
  };

  const fetchPayables = async () => {
    setPayablesLoading(true);
    try {
      const response = await axios.get('http://localhost:8000/api/payables/');
      setPayables(response.data);
    } catch (error) {
      console.error('Error fetching payables:', error);
    } finally {
      setPayablesLoading(false);
    }
  };

  const fetchReceivables = async () => {
    setReceivablesLoading(true);
    try {
      const response = await axios.get('http://localhost:8000/api/receivables/');
      setReceivables(response.data);
    } catch (error) {
      console.error('Error fetching receivables:', error);
    } finally {
      setReceivablesLoading(false);
    }
  };

  // Helper function to render enhanced bar charts
  const renderBarChart = (data, maxValue, chartType = 'default') => {
    if (!data || data.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center h-64 text-gray-500 bg-gradient-to-br from-gray-50 via-white to-gray-50 rounded-2xl border border-gray-100">
          <div className="text-center p-6">
            <div className="w-16 h-16 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-inner">
              <BarChart3 className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-700 mb-2">No Data Available</h3>
            <p className="text-sm text-gray-500">Chart data will appear here once transactions are recorded</p>
          </div>
        </div>
      );
    }

    // Enhanced color schemes based on chart type
    const getColorScheme = (type, index) => {
      const schemes = {
        purchases: [
          'from-red-400 via-red-500 to-red-600',
          'from-orange-400 via-orange-500 to-orange-600',
          'from-amber-400 via-amber-500 to-amber-600',
          'from-yellow-400 via-yellow-500 to-yellow-600',
          'from-lime-400 via-lime-500 to-lime-600',
          'from-emerald-400 via-emerald-500 to-emerald-600'
        ],
        sales: [
          'from-green-400 via-green-500 to-green-600',
          'from-teal-400 via-teal-500 to-teal-600',
          'from-cyan-400 via-cyan-500 to-cyan-600',
          'from-blue-400 via-blue-500 to-blue-600',
          'from-indigo-400 via-indigo-500 to-indigo-600',
          'from-purple-400 via-purple-500 to-purple-600'
        ],
        default: [
          'from-blue-400 via-blue-500 to-blue-600',
          'from-purple-400 via-purple-500 to-purple-600',
          'from-pink-400 via-pink-500 to-pink-600',
          'from-indigo-400 via-indigo-500 to-indigo-600',
          'from-cyan-400 via-cyan-500 to-cyan-600',
          'from-teal-400 via-teal-500 to-teal-600'
        ]
      };
      return schemes[type]?.[index % schemes[type].length] || schemes.default[index % schemes.default.length];
    };

    return (
      <div className="relative bg-gradient-to-br from-white via-gray-50 to-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        {/* Enhanced background grid */}
        <div className="absolute inset-0 opacity-10 rounded-2xl">
          <div className="h-full flex flex-col justify-between p-6">
            {[0, 1, 2, 3, 4, 5].map((line, lineIndex) => (
              <div
                key={line}
                className="border-t border-gray-300 w-full animate-pulse"
                style={{
                  animationDelay: `${lineIndex * 150}ms`,
                  animationDuration: '3s'
                }}
              />
            ))}
          </div>
        </div>

        {/* Enhanced Y-axis labels */}
        <div className="absolute left-6 top-6 h-full flex flex-col justify-between text-xs text-gray-500 pr-4 font-medium">
          {[100, 80, 60, 40, 20, 0].map((percentage, index) => (
            <span key={index} className="leading-none">
              ${(maxValue * percentage / 100).toLocaleString()}
            </span>
          ))}
        </div>

        <div className="relative flex items-end justify-center h-48 md:h-64 space-x-4 md:space-x-8 p-4 md:p-6 pl-12 md:pl-16">
          {data.map((item, index) => {
            const height = Math.max((item.total / maxValue) * 160, 16);
            const percentage = ((item.total / maxValue) * 100).toFixed(1);
            const colorScheme = getColorScheme(chartType, index);

            return (
              <div
                key={index}
                className="flex flex-col items-center min-w-20 max-w-24 group cursor-pointer transform transition-all duration-300 hover:scale-105"
                style={{ animationDelay: `${index * 200}ms` }}
                onClick={() => setSelectedChartData({
                  type: 'chart',
                  title: `${item._id} - ${percentage}%`,
                  value: item.total,
                  description: `This represents ${percentage}% of the total with a value of $${item.total?.toLocaleString() || 0}.`
                })}
              >
                <div className="relative">
                  {/* Enhanced bar with multiple gradients and effects */}
                  <div
                    className={`w-16 bg-gradient-to-t ${colorScheme} rounded-t-xl shadow-xl transform transition-all duration-500 group-hover:scale-110 group-hover:shadow-2xl min-h-4 animate-fade-in-up border-2 border-white border-opacity-30 relative overflow-hidden`}
                    style={{
                      height: `${height}px`,
                      animationDelay: `${index * 250}ms`,
                      animationFillMode: 'both'
                    }}
                  >
                    {/* Multiple shine effects */}
                    <div className="absolute inset-0 bg-gradient-to-t from-transparent via-white to-transparent opacity-0 group-hover:opacity-40 transition-opacity duration-500 rounded-t-xl" />
                    <div className="absolute top-0 left-0 right-0 h-8 bg-gradient-to-b from-white to-transparent opacity-20 rounded-t-xl" />

                    {/* Animated particles effect */}
                    <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 animate-bounce"
                         style={{ animationDelay: `${index * 300}ms` }} />
                  </div>

                  {/* Premium tooltip */}
                  <div className="absolute -top-20 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs px-4 py-3 rounded-xl opacity-0 group-hover:opacity-100 transition-all duration-300 whitespace-nowrap z-30 shadow-2xl border border-gray-700 min-w-32">
                    <div className="text-center">
                      <div className="font-bold text-base mb-1">${item.total?.toLocaleString() || 0}</div>
                      <div className="text-gray-300 font-medium">{percentage}% of total</div>
                      <div className="text-gray-400 text-xs mt-1">{item._id}</div>
                    </div>
                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                  </div>

                  {/* Enhanced data label */}
                  <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 text-sm font-bold text-gray-800 opacity-0 group-hover:opacity-100 transition-all duration-300 bg-white px-2 py-1 rounded-lg shadow-lg border border-gray-200">
                    {percentage}%
                  </div>
                </div>

                <div className="mt-6 text-center">
                  <span className="text-sm text-gray-700 font-bold block leading-tight hover:text-gray-900 transition-colors mb-1">
                    {item._id}
                  </span>
                  <span className="text-sm text-gray-600 font-semibold bg-gray-100 px-3 py-1 rounded-full">
                    ${item.total?.toLocaleString() || 0}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Enhanced chart footer */}
        <div className="mt-8 pt-6 border-t border-gray-200 bg-gradient-to-r from-gray-50 to-white rounded-b-2xl -m-6 px-6 pb-6">
          <div className="flex justify-between items-center">
            <div className="text-center flex-1">
              <div className="text-sm font-semibold text-gray-600 mb-1">Total Value</div>
              <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                ${data.reduce((sum, item) => sum + item.total, 0).toLocaleString()}
              </div>
            </div>
            <div className="text-center flex-1">
              <div className="text-sm font-semibold text-gray-600 mb-1">Average</div>
              <div className="text-xl font-bold text-gray-800">
                ${(data.reduce((sum, item) => sum + item.total, 0) / Math.max(data.length, 1)).toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Helper function to render enhanced donut charts
  const renderDonutChart = (data, chartType = 'aging') => {
    if (!data || data.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center w-full max-w-96 h-96 text-gray-500 bg-gradient-to-br from-gray-50 via-white to-gray-50 rounded-3xl border border-gray-100 shadow-lg">
          <div className="text-center p-8">
            <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-inner">
              <PieChart className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-3">No Aging Data</h3>
            <p className="text-sm text-gray-500 leading-relaxed">Aging data will appear here once transactions are recorded and aged</p>
          </div>
        </div>
      );
    }

    const total = data.reduce((sum, item) => sum + item.total, 0);
    const centerX = 50;
    const centerY = 50;
    const radius = 42;
    const innerRadius = 26;
    let cumulativePercentage = 0;

    // Enhanced color schemes for aging charts with better gradients
    const getAgingColors = (index) => {
      const agingSchemes = {
        receivable: [
          'from-emerald-400 via-emerald-500 to-emerald-600',  // Current - Green
          'from-amber-400 via-amber-500 to-amber-600',       // 30-60 days - Yellow
          'from-orange-400 via-orange-500 to-orange-600',    // 60-90 days - Orange
          'from-red-400 via-red-500 to-red-600',             // 90+ days - Red
          'from-gray-400 via-gray-500 to-gray-600'            // Other - Gray
        ],
        payable: [
          'from-blue-400 via-blue-500 to-blue-600',         // Current - Blue
          'from-indigo-400 via-indigo-500 to-indigo-600',     // 30-60 days - Indigo
          'from-purple-400 via-purple-500 to-purple-600',     // 60-90 days - Purple
          'from-pink-400 via-pink-500 to-pink-600',           // 90+ days - Pink
          'from-gray-400 via-gray-500 to-gray-600'            // Other - Gray
        ]
      };
      return agingSchemes[chartType]?.[index] || agingSchemes.receivable[index % agingSchemes.receivable.length];
    };

    // Sort data by amount descending for better visualization
    const sortedData = [...data].sort((a, b) => b.total - a.total);

    return (
      <div className="relative w-full max-w-96 mx-auto">
        <div className="flex flex-col items-center">
          {/* Enhanced chart container with better styling */}
          <div className="relative p-10 bg-gradient-to-br from-white via-gray-50 to-white rounded-3xl shadow-2xl border border-gray-200">
            {/* Multiple glow effects for depth */}
            <div className="absolute inset-0 bg-gradient-to-r from-blue-50 via-purple-50 to-pink-50 rounded-3xl blur-3xl opacity-20 -z-10"></div>
            <div className="absolute inset-0 bg-gradient-to-r from-white to-gray-100 rounded-3xl blur-2xl opacity-40 -z-10"></div>

            <svg viewBox="0 0 100 100" className="w-80 h-80 drop-shadow-2xl">
              {/* Enhanced background circles with better styling */}
              <circle
                cx={centerX}
                cy={centerY}
                r={radius + 3}
                fill="none"
                stroke="#f8fafc"
                strokeWidth="3"
                opacity="0.9"
              />
              <circle
                cx={centerX}
                cy={centerY}
                r={radius}
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="2"
                opacity="0.7"
              />
              <circle
                cx={centerX}
                cy={centerY}
                r={radius - 2}
                fill="none"
                stroke="#f1f5f9"
                strokeWidth="1"
                opacity="0.5"
              />

              {sortedData.map((item, index) => {
                const percentage = (item.total / total) * 100;
                const [startX, startY] = getCoordinates(cumulativePercentage, radius, centerX, centerY);
                cumulativePercentage += percentage;
                const [endX, endY] = getCoordinates(cumulativePercentage, radius, centerX, centerY);
                const largeArcFlag = percentage > 50 ? 1 : 0;

                // Calculate inner arc for donut effect
                const [innerStartX, innerStartY] = getCoordinates(cumulativePercentage - percentage, innerRadius, centerX, centerY);
                const [innerEndX, innerEndY] = getCoordinates(cumulativePercentage, innerRadius, centerX, centerY);

                const colorScheme = getAgingColors(index);

                return (
                  <g
                    key={index}
                    className="transition-all duration-500 hover:opacity-95 cursor-pointer group"
                    style={{ animationDelay: `${index * 200}ms` }}
                    onClick={() => setSelectedChartData({
                      type: 'chart',
                      title: `${item._id} Aging - $${item.total?.toLocaleString() || 0}`,
                      value: item.total,
                      description: `${item._id} aging represents ${percentage.toFixed(1)}% of the total portfolio with $${item.total?.toLocaleString() || 0} outstanding.`
                    })}
                  >
                    {/* Enhanced outer arc with better gradients */}
                    <path
                      d={`M ${startX},${startY} A ${radius},${radius} 0 ${largeArcFlag},1 ${endX},${endY} L ${innerEndX},${innerEndY} A ${innerRadius},${innerRadius} 0 ${largeArcFlag},0 ${innerStartX},${innerStartY} Z`}
                      fill={`url(#donutGradient${index})`}
                      className="drop-shadow-xl animate-fade-in-scale filter hover:brightness-110 hover:drop-shadow-2xl"
                      style={{
                        animationDelay: `${index * 150}ms`,
                        animationFillMode: 'both'
                      }}
                    />

                    {/* Premium gradient definition with better colors */}
                    <defs>
                      <radialGradient id={`donutGradient${index}`} cx="35%" cy="35%" r="65%">
                        <stop offset="0%" stopColor={colorScheme.split(' ')[1].replace('to-', '')} stopOpacity="1" />
                        <stop offset="40%" stopColor={colorScheme.split(' ')[3]} stopOpacity="0.95" />
                        <stop offset="100%" stopColor={colorScheme.split(' ')[5] || colorScheme.split(' ')[3]} stopOpacity="0.85" />
                      </radialGradient>
                    </defs>

                    {/* Enhanced hover overlay with better effects */}
                    <path
                      d={`M ${startX},${startY} A ${radius},${radius} 0 ${largeArcFlag},1 ${endX},${endY} L ${innerEndX},${innerEndY} A ${innerRadius},${innerRadius} 0 ${largeArcFlag},0 ${innerStartX},${innerStartY} Z`}
                      fill="white"
                      opacity="0"
                      className="group-hover:opacity-20 transition-opacity duration-300"
                    />

                    {/* Shine effect with better positioning */}
                    <path
                      d={`M ${startX},${startY} A ${radius},${radius} 0 ${largeArcFlag},1 ${endX},${endY} L ${innerEndX},${innerEndY} A ${innerRadius},${innerRadius} 0 ${largeArcFlag},0 ${innerStartX},${innerStartY} Z`}
                      fill="url(#shineGradient)"
                      opacity="0"
                      className="group-hover:opacity-25 transition-opacity duration-300"
                    />

                    {/* Animated border effect on hover */}
                    <path
                      d={`M ${startX},${startY} A ${radius},${radius} 0 ${largeArcFlag},1 ${endX},${endY} L ${innerEndX},${innerEndY} A ${innerRadius},${innerRadius} 0 ${largeArcFlag},0 ${innerStartX},${innerStartY} Z`}
                      fill="none"
                      stroke="white"
                      strokeWidth="0"
                      className="group-hover:stroke-2 group-hover:stroke-white transition-all duration-300"
                      opacity="0.8"
                    />
                  </g>
                );
              })}

              {/* Enhanced center circle with better gradient */}
              <circle
                cx={centerX}
                cy={centerY}
                r={innerRadius}
                fill="url(#centerGradient)"
                className="drop-shadow-xl"
              />

              {/* Enhanced gradients */}
              <defs>
                <radialGradient id="centerGradient" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="30%" stopColor="#f8fafc" />
                  <stop offset="70%" stopColor="#e2e8f0" />
                  <stop offset="100%" stopColor="#cbd5e1" />
                </radialGradient>
                <linearGradient id="shineGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="white" stopOpacity="0.9" />
                  <stop offset="50%" stopColor="white" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="white" stopOpacity="0.2" />
                </linearGradient>
              </defs>

              {/* Enhanced center text with better typography */}
              <text
                x={centerX}
                y={centerY - 10}
                textAnchor="middle"
                className="text-3xl font-bold fill-gray-800 animate-fade-in"
                style={{ animationDelay: '1.2s', animationFillMode: 'both' }}
              >
                ${total.toLocaleString()}
              </text>
              <text
                x={centerX}
                y={centerY + 4}
                textAnchor="middle"
                className="text-sm font-semibold fill-gray-600 animate-fade-in"
                style={{ animationDelay: '1.4s', animationFillMode: 'both' }}
              >
                Total Outstanding
              </text>
              <text
                x={centerX}
                y={centerY + 16}
                textAnchor="middle"
                className="text-xs font-medium fill-gray-500 animate-fade-in"
                style={{ animationDelay: '1.6s', animationFillMode: 'both' }}
              >
                {data.length} aging buckets
              </text>
            </svg>

            {/* Enhanced interactive center button */}
            <div
              className="absolute inset-0 flex items-center justify-center cursor-pointer group"
              onClick={() => setSelectedChartData({
                type: 'chart',
                title: 'Complete Aging Analysis',
                value: total,
                description: `Complete aging breakdown across ${data.length} categories totaling $${total.toLocaleString()} in outstanding amounts.`
              })}
            >
              <div className="w-24 h-24 bg-white bg-opacity-0 group-hover:bg-opacity-20 rounded-full transition-all duration-300 flex items-center justify-center backdrop-blur-sm border border-white border-opacity-0 group-hover:border-opacity-50">
                <div className="w-12 h-12 bg-gray-400 bg-opacity-0 group-hover:bg-opacity-70 rounded-full transition-all duration-300 flex items-center justify-center">
                  <Info className="w-6 h-6 text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>
              </div>
            </div>
          </div>

          {/* Premium enhanced legend with better styling */}
          <div className="grid grid-cols-1 gap-4 mt-8 w-full max-w-96">
            {sortedData.map((item, index) => {
              const percentage = ((item.total / total) * 100).toFixed(1);
              const colorScheme = getAgingColors(index);

              return (
                <div
                  key={index}
                  className="flex items-center justify-between bg-gradient-to-r from-white via-gray-50 to-white rounded-2xl p-6 border border-gray-200 hover:shadow-xl hover:border-gray-300 transition-all duration-300 group cursor-pointer transform hover:-translate-y-1 hover:scale-105"
                  style={{ animationDelay: `${index * 100}ms` }}
                  onClick={() => setSelectedChartData({
                    type: 'chart',
                    title: `${item._id} Aging Breakdown`,
                    value: item.total,
                    description: `${item._id} aging bucket contains $${item.total?.toLocaleString() || 0} (${percentage}% of total portfolio).`
                  })}
                >
                  <div className="flex items-center space-x-4">
                    {/* Premium color indicator with better effects */}
                    <div className="relative">
                      <div
                        className={`w-8 h-8 rounded-full bg-gradient-to-r ${colorScheme} shadow-2xl ring-4 ring-white group-hover:scale-125 transition-all duration-300`}
                      />
                      <div className="absolute inset-0 rounded-full bg-white opacity-0 group-hover:opacity-30 transition-opacity duration-300"></div>
                      <div className="absolute -inset-2 rounded-full bg-gradient-to-r from-white to-transparent opacity-0 group-hover:opacity-50 transition-opacity duration-300 blur-md"></div>
                    </div>

                    <div className="flex-1">
                      <span className="text-lg text-gray-800 font-bold block leading-tight group-hover:text-gray-900 transition-colors mb-2">
                        {item._id || 'N/A'}
                      </span>
                      <div className="flex items-center space-x-4">
                        <span className="text-sm text-gray-600 font-medium">
                          {percentage}% of portfolio
                        </span>
                        {/* Enhanced progress bar with better styling */}
                        <div className="flex-1 bg-gray-200 rounded-full h-3 max-w-32 overflow-hidden shadow-inner">
                          <div
                            className={`h-full bg-gradient-to-r ${colorScheme} rounded-full transition-all duration-1000 shadow-sm relative`}
                            style={{ width: `${percentage}%` }}
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-30 animate-pulse"></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors mb-1 block">
                      ${item.total?.toLocaleString() || 0}
                    </span>
                    <div className="text-sm text-gray-500 font-medium">
                      {percentage}% total
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Enhanced summary section with better design */}
          <div className="mt-10 p-8 bg-gradient-to-r from-gray-50 via-white to-gray-50 rounded-3xl border border-gray-200 shadow-xl">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-700 mb-3">Aging Analysis Summary</div>
              <div className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-3">
                ${total.toLocaleString()}
              </div>
              <div className="text-sm text-gray-500 mb-4">Total outstanding across all aging buckets</div>
              <div className="flex justify-center flex-wrap gap-3 text-xs">
                <span className="px-4 py-2 bg-emerald-100 text-emerald-700 rounded-full font-semibold shadow-sm">Current</span>
                <span className="px-4 py-2 bg-amber-100 text-amber-700 rounded-full font-semibold shadow-sm">30-60 Days</span>
                <span className="px-4 py-2 bg-orange-100 text-orange-700 rounded-full font-semibold shadow-sm">60-90 Days</span>
                <span className="px-4 py-2 bg-red-100 text-red-700 rounded-full font-semibold shadow-sm">90+ Days</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Helper function to calculate coordinates for donut chart
  const getCoordinates = (percentage, radius, centerX, centerY) => {
    const angle = (percentage / 100) * 360 - 90;
    const x = centerX + radius * Math.cos((angle * Math.PI) / 180);
    const y = centerY + radius * Math.sin((angle * Math.PI) / 180);
    return [x, y];
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading accounting dashboard...</p>
        </div>
      </div>
    );
  }


  // Use animated values for stats
  const accountingStats = [
    {
      title: "Total Revenue",
      value: `$${animatedValues.totalRevenue.toLocaleString()}`,
      change: "+12.5%", // Placeholder - would need previous period comparison
      trend: "up",
      icon: TrendingUp,
      color: "from-green-500 to-emerald-600",
      actualValue: dashboardData.stats.totalRevenue
    },
    {
      title: "Total Expenses",
      value: `$${animatedValues.totalExpenses.toLocaleString()}`,
      change: "+8.2%",
      trend: "up",
      icon: TrendingDown,
      color: "from-red-500 to-pink-600",
      actualValue: dashboardData.stats.totalExpenses
    },
    {
      title: "Net Profit",
      value: `$${animatedValues.netProfit.toLocaleString()}`,
      change: "+15.3%",
      trend: "up",
      icon: DollarSign,
      color: "from-blue-500 to-cyan-600",
      actualValue: dashboardData.stats.netProfit
    },
    {
      title: "Outstanding Invoices",
      value: `$${animatedValues.outstandingInvoices.toLocaleString()}`,
      change: "-5.1%",
      trend: "down",
      icon: Receipt,
      color: "from-orange-500 to-yellow-600",
      actualValue: dashboardData.stats.outstandingInvoices
    }
  ];


  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const navigateToPage = (page) => {
    if (onNavigate) {
      onNavigate(page);
    }
  };

  const handleDeleteAccount = async (accountId) => {
    if (!accountId || accountId === 'undefined') {
      alert('Invalid account ID');
      return;
    }

    if (!confirm('Are you sure you want to delete this account?')) return;

    try {
      await axios.delete(`http://localhost:8000/api/accounts/${accountId}`);
      setAccounts(accounts.filter(account => account.id !== accountId));
      alert('Account deleted successfully');
    } catch (error) {
      console.error('Error deleting account:', error);
      alert('Error deleting account');
    }
  };

  const handleSaveAccount = async (accountData) => {
    try {
      const isEditing = editingAccount !== null;
      const url = isEditing
        ? `http://localhost:8000/api/accounts/${editingAccount.id}`
        : 'http://localhost:8000/api/accounts/';

      const response = isEditing
        ? await axios.put(url, accountData)
        : await axios.post(url, accountData);

      const savedAccount = response.data;
      if (isEditing) {
        setAccounts(accounts.map(account =>
          account.id === editingAccount.id ? savedAccount : account
        ));
      } else {
        setAccounts([...accounts, savedAccount]);
      }
      setShowAddModal(false);
      setEditingAccount(null);
      alert('Account saved successfully');
    } catch (error) {
      console.error('Error saving account:', error);
      alert('Error saving account');
    }
  };


  const handleDeletePayable = async (payableId) => {
    if (!confirm('Are you sure you want to delete this payable?')) return;

    try {
      await axios.delete(`http://localhost:8000/api/payables/${payableId}`);
      setPayables(payables.filter(payable => payable.id !== payableId));
      alert('Payable deleted successfully');
    } catch (error) {
      console.error('Error deleting payable:', error);
      alert('Error deleting payable');
    }
  };

  const handleSavePayable = async (payableData) => {
    try {
      const isEditing = editingPayable !== null;
      const url = isEditing
        ? `http://localhost:8000/api/payables/${editingPayable.id}`
        : 'http://localhost:8000/api/payables/';

      const response = isEditing
        ? await axios.put(url, payableData)
        : await axios.post(url, payableData);

      const savedPayable = response.data;
      if (isEditing) {
        setPayables(payables.map(payable =>
          payable.id === editingPayable.id ? savedPayable : payable
        ));
      } else {
        setPayables([...payables, savedPayable]);
      }
      setShowAddPayableModal(false);
      setEditingPayable(null);
      alert('Payable saved successfully');
    } catch (error) {
      console.error('Error saving payable:', error);
      alert('Error saving payable');
    }
  };

  const handleDeleteReceivable = async (receivableId) => {
    if (!confirm('Are you sure you want to delete this receivable?')) return;

    try {
      await axios.delete(`http://localhost:8000/api/receivables/${receivableId}`);
      setReceivables(receivables.filter(receivable => receivable.id !== receivableId));
      alert('Receivable deleted successfully');
    } catch (error) {
      console.error('Error deleting receivable:', error);
      alert('Error deleting receivable');
    }
  };

  const handleSaveReceivable = async (receivableData) => {
    try {
      const isEditing = editingReceivable !== null;
      const url = isEditing
        ? `http://localhost:8000/api/receivables/${editingReceivable.id}`
        : 'http://localhost:8000/api/receivables/';

      const response = isEditing
        ? await axios.put(url, receivableData)
        : await axios.post(url, receivableData);

      const savedReceivable = response.data;
      if (isEditing) {
        setReceivables(receivables.map(receivable =>
          receivable.id === editingReceivable.id ? savedReceivable : receivable
        ));
      } else {
        setReceivables([...receivables, savedReceivable]);
      }
      setShowAddReceivableModal(false);
      setEditingReceivable(null);
      alert('Receivable saved successfully');
    } catch (error) {
      console.error('Error saving receivable:', error);
      alert('Error saving receivable');
    }
  };

  const generateReport = async (type) => {
    setReportLoading(true);
    setReportType(type);
    try {
      const response = await axios.get(`http://localhost:8000/api/dashboard/finance/report?type=${type}`);
      setReportData(response.data);
    } catch (error) {
      console.error('Error generating report:', error);
      alert('Error generating report');
    } finally {
      setReportLoading(false);
    }
  };

  // Helper function to get stat descriptions
  const getStatDescription = (title) => {
    const descriptions = {
      "Total Revenue": "Total income from all sales invoices in the current period. This includes all completed transactions.",
      "Total Expenses": "Total costs incurred from all purchase invoices. Includes operational expenses and procurement costs.",
      "Net Profit": "Profit after deducting all expenses from total revenue. Calculated as Revenue - Expenses.",
      "Outstanding Invoices": "Total amount of money owed by customers for unpaid invoices. Represents accounts receivable."
    };
    return descriptions[title] || "Financial metric showing business performance.";
  };

  // Toggle chart expansion
  const toggleChartExpansion = (chartType) => {
    setChartExpanded(prev => ({
      ...prev,
      [chartType]: !prev[chartType]
    }));
  };

  if (activeTab === 'overview') {
    return (
      <div className="p-6 space-y-8 bg-gray-50 min-h-screen">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Accounting Overview</h1>
          <p className="text-gray-600">Navigate to detailed accounting modules and generate financial reports</p>
        </div>

        {/* Stats Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {accountingStats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.title}
                className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300 animate-fade-in-up"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 bg-gradient-to-r ${stat.color} rounded-xl flex items-center justify-center shadow-lg`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <div className={`flex items-center space-x-1 text-sm font-medium ${stat.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                    {stat.trend === 'up' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                    <span>{stat.change}</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Chart Section */}
        <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-200 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Financial Analytics</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Monthly Sales Chart */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                <BarChart3 className="w-5 h-5 mr-2 text-green-600" />
                Monthly Sales
              </h3>
              {renderBarChart(dashboardData.charts.monthlySales, Math.max(...(dashboardData.charts.monthlySales?.map(item => item.total) || [0])), 'sales')}
            </div>

            {/* Monthly Purchases Chart */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                <BarChart3 className="w-5 h-5 mr-2 text-red-600" />
                Monthly Purchases
              </h3>
              {renderBarChart(dashboardData.charts.monthlyPurchases, Math.max(...(dashboardData.charts.monthlyPurchases?.map(item => item.total) || [0])), 'purchases')}
            </div>

            {/* Receivable Aging Chart */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                <PieChart className="w-5 h-5 mr-2 text-blue-600" />
                Receivable Aging
              </h3>
              {renderDonutChart(dashboardData.charts.receivableAging, 'receivable')}
            </div>

            {/* Payable Aging Chart */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                <PieChart className="w-5 h-5 mr-2 text-orange-600" />
                Payable Aging
              </h3>
              {renderDonutChart(dashboardData.charts.payableAging, 'payable')}
            </div>
          </div>
        </div>

        {/* Overview Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Chart of Accounts Card */}
          <div
            className="bg-white rounded-2xl p-8 shadow-lg border border-gray-200 hover:shadow-2xl hover:border-gray-300 transition-all duration-300 cursor-pointer transform hover:-translate-y-2 group"
            onClick={() => onNavigate && onNavigate('chart-of-accounts')}
          >
            <div className="flex items-start justify-between mb-6">
              <div className="flex-1">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-14 h-14 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <BookOpen className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                      Chart of Accounts
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">Manage your accounting structure and ledger accounts</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                      Total Accounts
                    </p>
                    <p className="text-lg font-bold text-gray-900 mt-1">
                      {dashboardData.summary.accounts.total}
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                      Active Accounts
                    </p>
                    <p className="text-lg font-bold text-gray-900 mt-1">
                      {dashboardData.summary.accounts.active}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <button className="inline-flex items-center px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors duration-200 group-hover:bg-blue-50 group-hover:text-blue-600">
                    <span>Manage Accounts</span>
                    <ArrowUpRight className="w-4 h-4 ml-2 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-200" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Payables Card */}
          <div
            className="bg-white rounded-2xl p-8 shadow-lg border border-gray-200 hover:shadow-2xl hover:border-gray-300 transition-all duration-300 cursor-pointer transform hover:-translate-y-2 group"
            onClick={() => onNavigate && onNavigate('payables')}
          >
            <div className="flex items-start justify-between mb-6">
              <div className="flex-1">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-14 h-14 bg-gradient-to-r from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <Receipt className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 group-hover:text-orange-600 transition-colors">
                      Accounts Payable
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">Track outstanding payments to suppliers and vendors</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                      Outstanding
                    </p>
                    <p className="text-lg font-bold text-gray-900 mt-1">
                      ${dashboardData.summary.payables.outstanding.toLocaleString()}
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                      Overdue
                    </p>
                    <p className="text-lg font-bold text-gray-900 mt-1">
                      ${dashboardData.summary.payables.overdue.toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <button className="inline-flex items-center px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors duration-200 group-hover:bg-orange-50 group-hover:text-orange-600">
                    <span>View Payables</span>
                    <ArrowUpRight className="w-4 h-4 ml-2 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-200" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Receivables Card */}
          <div
            className="bg-white rounded-2xl p-8 shadow-lg border border-gray-200 hover:shadow-2xl hover:border-gray-300 transition-all duration-300 cursor-pointer transform hover:-translate-y-2 group"
            onClick={() => onNavigate && onNavigate('receivables')}
          >
            <div className="flex items-start justify-between mb-6">
              <div className="flex-1">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-14 h-14 bg-gradient-to-r from-green-500 to-green-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <CreditCard className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 group-hover:text-green-600 transition-colors">
                      Accounts Receivable
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">Monitor customer payments and outstanding invoices</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                      Outstanding
                    </p>
                    <p className="text-lg font-bold text-gray-900 mt-1">
                      ${dashboardData.summary.receivables.outstanding.toLocaleString()}
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                      Overdue
                    </p>
                    <p className="text-lg font-bold text-gray-900 mt-1">
                      ${dashboardData.summary.receivables.overdue.toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <button className="inline-flex items-center px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors duration-200 group-hover:bg-green-50 group-hover:text-green-600">
                    <span>View Receivables</span>
                    <ArrowUpRight className="w-4 h-4 ml-2 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-200" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Financial Reports Card */}
          <div
            className="bg-white rounded-2xl p-8 shadow-lg border border-gray-200 hover:shadow-2xl hover:border-gray-300 transition-all duration-300 cursor-pointer transform hover:-translate-y-2 group"
            onClick={() => onNavigate && onNavigate('financial-reports')}
          >
            <div className="flex items-start justify-between mb-6">
              <div className="flex-1">
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-14 h-14 bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <FileText className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 group-hover:text-purple-600 transition-colors">
                      Financial Reports
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">Generate comprehensive financial statements and analysis</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                      Available Reports
                    </p>
                    <p className="text-lg font-bold text-gray-900 mt-1">
                      {dashboardData.summary.reports.available}
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                      Report Types
                    </p>
                    <p className="text-sm font-bold text-gray-900 mt-1">
                      P&L, Balance Sheet, Cash Flow
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <button className="inline-flex items-center px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors duration-200 group-hover:bg-purple-50 group-hover:text-purple-600">
                    <span>Generate Reports</span>
                    <ArrowUpRight className="w-4 h-4 ml-2 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-200" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions Section */}
        <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-200 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <button
              onClick={() => {
                setShowAddModal(true);
                setEditingAccount(null);
              }}
              className="flex items-center space-x-4 p-6 bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 rounded-2xl border border-blue-200 hover:border-blue-300 transition-all duration-300 group"
            >
              <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <Plus className="w-6 h-6 text-white" />
              </div>
              <div className="text-left">
                <h3 className="text-lg font-semibold text-blue-900">Add Account</h3>
                <p className="text-sm text-blue-700">Create new chart of accounts entry</p>
              </div>
            </button>

            <button
              onClick={() => {
                setShowAddPayableModal(true);
                setEditingPayable(null);
              }}
              className="flex items-center space-x-4 p-6 bg-gradient-to-r from-orange-50 to-orange-100 hover:from-orange-100 hover:to-orange-200 rounded-2xl border border-orange-200 hover:border-orange-300 transition-all duration-300 group"
            >
              <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <Receipt className="w-6 h-6 text-white" />
              </div>
              <div className="text-left">
                <h3 className="text-lg font-semibold text-orange-900">Add Payable</h3>
                <p className="text-sm text-orange-700">Record new accounts payable</p>
              </div>
            </button>

            <button
              onClick={() => {
                setShowAddReceivableModal(true);
                setEditingReceivable(null);
              }}
              className="flex items-center space-x-4 p-6 bg-gradient-to-r from-green-50 to-green-100 hover:from-green-100 hover:to-green-200 rounded-2xl border border-green-200 hover:border-green-300 transition-all duration-300 group"
            >
              <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <CreditCard className="w-6 h-6 text-white" />
              </div>
              <div className="text-left">
                <h3 className="text-lg font-semibold text-green-900">Add Receivable</h3>
                <p className="text-sm text-green-700">Record new accounts receivable</p>
              </div>
            </button>
          </div>
        </div>

        {/* Recent Activity Section */}
        <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Recent Activity</h2>
          <div className="space-y-4">
            <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-xl">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-blue-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">New account created</p>
                <p className="text-xs text-gray-500">Cash on Hand - 2 minutes ago</p>
              </div>
            </div>
            <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-xl">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <Receipt className="w-5 h-5 text-green-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">Payment received</p>
                <p className="text-xs text-gray-500">$15,000 from ABC Corp - 1 hour ago</p>
              </div>
            </div>
            <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-xl">
              <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                <Receipt className="w-5 h-5 text-orange-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">Invoice created</p>
                <p className="text-xs text-gray-500">$5,000 to Tech Solutions - 3 hours ago</p>
              </div>
            </div>
          </div>
        </div>

        <AccountModal
          key={showAddModal ? 'open' : 'closed'}
          isOpen={showAddModal}
          account={editingAccount}
          onSave={handleSaveAccount}
          onClose={() => {
            setShowAddModal(false);
            setEditingAccount(null);
          }}
        />
      </div>
    );
  }

  if (activeTab === 'chart-of-accounts') {
    return (
      <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Chart of Accounts</h1>
          <button
            onClick={() => {
              console.log('Add Account button clicked - setting showAddModal to true');
              setShowAddModal(true);
              setEditingAccount(null);
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add Account</span>
          </button>
        </div>
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <BookOpen className="w-6 h-6 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-800">
                All Accounts
              </h3>
            </div>
          </div>
          <div className="p-4">
            {accountsLoading ? (
              <div key="loading" className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-gray-600">Loading accounts...</p>
              </div>
            ) : accounts.length === 0 ? (
              <div key="empty" className="text-center py-8">
                <p className="text-gray-600">No accounts found. Click "Add Account" to create your first account.</p>
              </div>
            ) : (
              <div key="accounts-list" className="space-y-4">
                {accounts.map((account, index) => (
                  <div key={account.id || index} className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <BookOpen className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-800">
                            {account.accountName}
                          </p>
                          <p className="text-xs text-gray-500">
                            {account.accountType} • Code: {account.accountCode} • Balance: ${account.balance.toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => {
                            setEditingAccount(account);
                            setShowAddModal(true);
                          }}
                          className="p-2 text-gray-500 hover:text-blue-600 transition-colors"
                          title="Edit Account"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteAccount(account.id)}
                          className="p-2 text-gray-500 hover:text-red-600 transition-colors"
                          title="Delete Account"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setViewingAccount(account)}
                          className="p-2 text-gray-500 hover:text-blue-600 transition-colors"
                          title="View Account Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <AccountModal
          key={showAddModal ? 'open' : 'closed'}
          isOpen={showAddModal}
          account={editingAccount}
          onSave={handleSaveAccount}
          onClose={() => {
            setShowAddModal(false);
            setEditingAccount(null);
          }}
        />

        <AccountDetailsModal
          account={viewingAccount}
          onClose={() => setViewingAccount(null)}
        />
      </div>
    );
  }

  if (activeTab === 'payables') {
    return (
      <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Payables</h1>
          <button
            onClick={() => {
              console.log('Add Payable button clicked - opening modal');
              setShowAddPayableModal(true);
              setEditingPayable(null);
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add Payable</span>
          </button>
        </div>
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <Receipt className="w-6 h-6 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-800">
                All Payables
              </h3>
            </div>
          </div>
          <div className="p-4">
            {payablesLoading ? (
              <div key="loading" className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-gray-600">Loading payables...</p>
              </div>
            ) : payables.length === 0 ? (
              <div key="empty" className="text-center py-8">
                <p className="text-gray-600 mb-4">No payables found. Click "Add Payable" to create your first payable.</p>
                <button
                  onClick={() => {
                    console.log('Add Payable button clicked from empty state - setting showAddPayableModal to true');
                    setShowAddPayableModal(true);
                    setEditingPayable(null);
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Payable</span>
                </button>
              </div>
            ) : (
              <div key="payables-list" className="space-y-4">
                {payables.map((payable, index) => (
                  <div key={payable.id || index} className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <Receipt className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-800">
                            {payable.supplier}
                          </p>
                          <p className="text-xs text-gray-500">
                            Invoice: {payable.invoiceNumber} • Amount: ${payable.outstandingAmount.toLocaleString()} • Due: {payable.dueDate} • Status: {payable.status}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => {
                            setEditingPayable(payable);
                            setShowAddPayableModal(true);
                          }}
                          className="p-2 text-gray-500 hover:text-blue-600 transition-colors"
                          title="Edit Payable"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeletePayable(payable.id)}
                          className="p-2 text-gray-500 hover:text-red-600 transition-colors"
                          title="Delete Payable"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setViewingPayable(payable)}
                          className="p-2 text-gray-500 hover:text-blue-600 transition-colors"
                          title="View Payable Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <PayableModal
          isOpen={showAddPayableModal}
          payable={editingPayable}
          onSave={handleSavePayable}
          onClose={() => {
            setShowAddPayableModal(false);
            setEditingPayable(null);
          }}
        />

        <PayableDetailsModal
          payable={viewingPayable}
          onClose={() => setViewingPayable(null)}
        />
      </div>
    );
  }

  if (activeTab === 'receivables') {
    return (
      <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Receivables</h1>
          <button
            onClick={() => {
              setShowAddReceivableModal(true);
              setEditingReceivable(null);
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add Receivable</span>
          </button>
        </div>
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <Receipt className="w-6 h-6 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-800">
                All Receivables
              </h3>
            </div>
          </div>
          <div className="p-4">
            {receivablesLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-gray-600">Loading receivables...</p>
              </div>
            ) : receivables.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-600 mb-4">No receivables found. Click "Add Receivable" to create your first receivable.</p>
                <button
                  onClick={() => {
                    setShowAddReceivableModal(true);
                    setEditingReceivable(null);
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Receivable</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {receivables.map((receivable, index) => (
                  <div key={receivable.id || index} className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <Receipt className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-800">
                            {receivable.customer}
                          </p>
                          <p className="text-xs text-gray-500">
                            Invoice: {receivable.invoiceNumber} • Amount: ${receivable.outstandingAmount.toLocaleString()} • Due: {receivable.dueDate} • Status: {receivable.status}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => {
                            setEditingReceivable(receivable);
                            setShowAddReceivableModal(true);
                          }}
                          className="p-2 text-gray-500 hover:text-blue-600 transition-colors"
                          title="Edit Receivable"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteReceivable(receivable.id)}
                          className="p-2 text-gray-500 hover:text-red-600 transition-colors"
                          title="Delete Receivable"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setViewingReceivable(receivable)}
                          className="p-2 text-gray-500 hover:text-blue-600 transition-colors"
                          title="View Receivable Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <ReceivableModal
          isOpen={showAddReceivableModal}
          receivable={editingReceivable}
          onSave={handleSaveReceivable}
          onClose={() => {
            setShowAddReceivableModal(false);
            setEditingReceivable(null);
          }}
        />

        <ReceivableDetailsModal
          receivable={viewingReceivable}
          onClose={() => setViewingReceivable(null)}
        />
      </div>
    );
  }

  if (activeTab === 'financial-reports') {
    return (
      <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Financial Reports</h1>
        </div>
        {reportData && (
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200 mb-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">{reportType.replace('-', ' ').toUpperCase()} REPORT</h2>
            {reportLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-gray-600">Generating report...</p>
              </div>
            ) : (
              <div className="space-y-4">
                {reportType === 'profit-loss' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                      <h3 className="text-lg font-semibold text-green-800">Total Revenue</h3>
                      <p className="text-2xl font-bold text-green-600">${reportData.totalRevenue?.toLocaleString() || 0}</p>
                    </div>
                    <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                      <h3 className="text-lg font-semibold text-red-800">Total Expenses</h3>
                      <p className="text-2xl font-bold text-red-600">${reportData.totalExpenses?.toLocaleString() || 0}</p>
                    </div>
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                      <h3 className="text-lg font-semibold text-blue-800">Net Profit</h3>
                      <p className={`text-2xl font-bold ${reportData.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        ${reportData.netProfit?.toLocaleString() || 0}
                      </p>
                    </div>
                  </div>
                )}
                {reportType === 'balance-sheet' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                      <h3 className="text-lg font-semibold text-blue-800">Assets</h3>
                      <p className="text-2xl font-bold text-blue-600">${reportData.assets?.toLocaleString() || 0}</p>
                    </div>
                    <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                      <h3 className="text-lg font-semibold text-red-800">Liabilities</h3>
                      <p className="text-2xl font-bold text-red-600">${reportData.liabilities?.toLocaleString() || 0}</p>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                      <h3 className="text-lg font-semibold text-green-800">Equity</h3>
                      <p className="text-2xl font-bold text-green-600">${reportData.equity?.toLocaleString() || 0}</p>
                    </div>
                  </div>
                )}
                {reportType === 'cash-flow' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                      <h3 className="text-lg font-semibold text-green-800">Operating Cash Flow</h3>
                      <p className="text-2xl font-bold text-green-600">${reportData.operatingCashFlow?.toLocaleString() || 0}</p>
                    </div>
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                      <h3 className="text-lg font-semibold text-blue-800">Investing Cash Flow</h3>
                      <p className="text-2xl font-bold text-blue-600">${reportData.investingCashFlow?.toLocaleString() || 0}</p>
                    </div>
                    <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                      <h3 className="text-lg font-semibold text-purple-800">Financing Cash Flow</h3>
                      <p className="text-2xl font-bold text-purple-600">${reportData.financingCashFlow?.toLocaleString() || 0}</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <div className="flex items-center space-x-3 mb-4">
              <FileText className="w-8 h-8 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-800">Profit & Loss</h3>
            </div>
            <p className="text-gray-600 mb-4">Generate profit and loss statement</p>
            <button
              onClick={() => generateReport('profit-loss')}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Generate Report
            </button>
          </div>
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <div className="flex items-center space-x-3 mb-4">
              <BarChart3 className="w-8 h-8 text-green-600" />
              <h3 className="text-lg font-semibold text-gray-800">Balance Sheet</h3>
            </div>
            <p className="text-gray-600 mb-4">View balance sheet report</p>
            <button
              onClick={() => generateReport('balance-sheet')}
              className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              Generate Report
            </button>
          </div>
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <div className="flex items-center space-x-3 mb-4">
              <TrendingUp className="w-8 h-8 text-purple-600" />
              <h3 className="text-lg font-semibold text-gray-800">Cash Flow</h3>
            </div>
            <p className="text-gray-600 mb-4">Analyze cash flow statement</p>
            <button
              onClick={() => generateReport('cash-flow')}
              className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              Generate Report
            </button>
          </div>
        </div>

      </div>
    );
  }

  // Default fallback - show overview if no tab matches
  return (
    <div className="p-6 space-y-8 bg-gray-50 min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Accounting Overview</h1>
        <p className="text-gray-600">Navigate to detailed accounting modules and generate financial reports</p>
      </div>
      <div className="text-center py-12">
        <p className="text-gray-500">Loading accounting dashboard...</p>
      </div>
    </div>
  );
};

// Account Modal Component
const AccountModal = ({ isOpen, account, onSave, onClose }) => {
  console.log('AccountModal rendered with isOpen:', isOpen, 'account:', account);
  if (!isOpen) return null;
  const [formData, setFormData] = useState({
    accountCode: account?.accountCode || '',
    accountName: account?.accountName || '',
    accountType: account?.accountType || 'Asset',
    parentAccount: account?.parentAccount || '',
    balance: account?.balance || 0,
    description: account?.description || '',
    isActive: account?.isActive ?? true,
  });

  useEffect(() => {
    setFormData({
      accountCode: account?.accountCode || '',
      accountName: account?.accountName || '',
      accountType: account?.accountType || 'Asset',
      parentAccount: account?.parentAccount || '',
      balance: account?.balance || 0,
      description: account?.description || '',
      isActive: account?.isActive ?? true,
    });
  }, [account]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'number' ? parseFloat(value) : value,
    }));
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold">
                  {account ? 'Edit Account' : 'Add New Account'}
                </h2>
                <p className="text-blue-100 text-sm">
                  {account ? 'Update account information' : 'Create a new chart of accounts entry'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white hover:bg-opacity-20 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="flex items-center text-sm font-semibold text-gray-700">
                <Hash className="w-4 h-4 mr-2 text-blue-600" />
                Account Code *
              </label>
              <input
                type="text"
                name="accountCode"
                value={formData.accountCode}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                placeholder="e.g., 1001"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="flex items-center text-sm font-semibold text-gray-700">
                <Type className="w-4 h-4 mr-2 text-blue-600" />
                Account Name *
              </label>
              <input
                type="text"
                name="accountName"
                value={formData.accountName}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                placeholder="e.g., Cash on Hand"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="flex items-center text-sm font-semibold text-gray-700">
                <Tag className="w-4 h-4 mr-2 text-blue-600" />
                Account Type
              </label>
              <select
                name="accountType"
                value={formData.accountType}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-white"
              >
                <option value="Asset">Asset</option>
                <option value="Liability">Liability</option>
                <option value="Equity">Equity</option>
                <option value="Income">Income</option>
                <option value="Expense">Expense</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="flex items-center text-sm font-semibold text-gray-700">
                <Coins className="w-4 h-4 mr-2 text-blue-600" />
                Balance
              </label>
              <input
                type="number"
                name="balance"
                value={formData.balance}
                onChange={handleChange}
                step="0.01"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                placeholder="0.00"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="flex items-center text-sm font-semibold text-gray-700">
              <Link className="w-4 h-4 mr-2 text-blue-600" />
              Parent Account
            </label>
            <input
              type="text"
              name="parentAccount"
              value={formData.parentAccount}
              onChange={handleChange}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              placeholder="Optional parent account"
            />
          </div>

          <div className="space-y-2">
            <label className="flex items-center text-sm font-semibold text-gray-700">
              <FileTextIcon className="w-4 h-4 mr-2 text-blue-600" />
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-none"
              placeholder="Enter account description..."
            />
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
                className="w-5 h-5 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
              />
              <label className="text-sm font-medium text-gray-700">
                Account is active
              </label>
            </div>
            <div className="text-xs text-gray-500">
              {formData.isActive ? '✅ Active' : '❌ Inactive'}
            </div>
          </div>

          <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 font-medium transition-all shadow-lg hover:shadow-xl"
            >
              {account ? 'Update Account' : 'Create Account'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Account Details Modal Component
const AccountDetailsModal = ({ account, onClose }) => {
  if (!account) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-green-600 to-green-700 text-white p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <Eye className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold">Account Details</h2>
                <p className="text-green-100 text-sm">View account information</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white hover:bg-opacity-20 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 gap-6">
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <BookOpen className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{account.accountName}</h3>
                  <p className="text-sm text-gray-500">Account Name</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                    <span className="text-purple-600 font-bold text-sm">#</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{account.accountCode}</p>
                    <p className="text-sm text-gray-500">Account Code</p>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                    <span className="text-orange-600 font-bold text-sm">🏷️</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{account.accountType}</p>
                    <p className="text-sm text-gray-500">Account Type</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-green-600 font-bold text-sm">💰</span>
                </div>
                <div>
                  <p className="font-semibold text-gray-900">${account.balance?.toLocaleString()}</p>
                  <p className="text-sm text-gray-500">Current Balance</p>
                </div>
              </div>
            </div>

            {account.parentAccount && (
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                    <span className="text-indigo-600 font-bold text-sm">🔗</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{account.parentAccount}</p>
                    <p className="text-sm text-gray-500">Parent Account</p>
                  </div>
                </div>
              </div>
            )}

            {account.description && (
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-teal-100 rounded-full flex items-center justify-center">
                    <span className="text-teal-600 font-bold text-sm">📄</span>
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900 mb-1">Description</p>
                    <p className="text-sm text-gray-700">{account.description}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center space-x-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${account.isActive ? 'bg-green-100' : 'bg-red-100'}`}>
                  <span className={`font-bold text-sm ${account.isActive ? 'text-green-600' : 'text-red-600'}`}>
                    {account.isActive ? '✅' : '❌'}
                  </span>
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{account.isActive ? 'Active' : 'Inactive'}</p>
                  <p className="text-sm text-gray-500">Account Status</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-6 border-t border-gray-200">
            <button
              onClick={onClose}
              className="px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl hover:from-green-700 hover:to-green-800 font-medium transition-all shadow-lg hover:shadow-xl"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Payable Details Modal Component
const PayableDetailsModal = ({ payable, onClose }) => {
  if (!payable) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-orange-600 to-orange-700 text-white p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <Receipt className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold">Payable Details</h2>
                <p className="text-orange-100 text-sm">View payable information</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white hover:bg-opacity-20 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 gap-6">
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <Receipt className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{payable.supplier}</h3>
                  <p className="text-sm text-gray-500">Supplier</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                    <span className="text-purple-600 font-bold text-sm">#</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{payable.invoiceNumber}</p>
                    <p className="text-sm text-gray-500">Invoice Number</p>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <span className="text-green-600 font-bold text-sm">$</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">${payable.outstandingAmount?.toLocaleString()}</p>
                    <p className="text-sm text-gray-500">Outstanding Amount</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                    <span className="text-red-600 font-bold text-sm">📅</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{payable.dueDate}</p>
                    <p className="text-sm text-gray-500">Due Date</p>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${payable.status === 'Paid' ? 'bg-green-100' : payable.status === 'Overdue' ? 'bg-red-100' : 'bg-yellow-100'}`}>
                    <span className={`font-bold text-sm ${payable.status === 'Paid' ? 'text-green-600' : payable.status === 'Overdue' ? 'text-red-600' : 'text-yellow-600'}`}>
                      {payable.status === 'Paid' ? '✅' : payable.status === 'Overdue' ? '❌' : '⏳'}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{payable.status}</p>
                    <p className="text-sm text-gray-500">Status</p>
                  </div>
                </div>
              </div>
            </div>

            {payable.description && (
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-teal-100 rounded-full flex items-center justify-center">
                    <span className="text-teal-600 font-bold text-sm">📄</span>
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900 mb-1">Description</p>
                    <p className="text-sm text-gray-700">{payable.description}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end pt-6 border-t border-gray-200">
            <button
              onClick={onClose}
              className="px-6 py-3 bg-gradient-to-r from-orange-600 to-orange-700 text-white rounded-xl hover:from-orange-700 hover:to-orange-800 font-medium transition-all shadow-lg hover:shadow-xl"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Payable Modal Component
const PayableModal = ({ isOpen, payable, onSave, onClose }) => {
  console.log('Opening Add Payable Modal - Modal Component Rendered');
  if (!isOpen) return null;

  const [formData, setFormData] = useState({
    supplier: '',
    invoiceNumber: '',
    outstandingAmount: '',
    dueDate: '',
    description: '',
    company: 'Default Company',
    reportDate: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    if (payable) {
      setFormData({
        supplier: payable.supplier || '',
        invoiceNumber: payable.invoiceNumber || '',
        outstandingAmount: payable.outstandingAmount || '',
        dueDate: payable.dueDate || '',
        description: payable.description || '',
        company: payable.company || 'Default Company',
        reportDate: payable.reportDate || new Date().toISOString().split('T')[0]
      });
    } else {
      setFormData({
        supplier: '',
        invoiceNumber: '',
        outstandingAmount: '',
        dueDate: '',
        description: '',
        company: 'Default Company',
        reportDate: new Date().toISOString().split('T')[0]
      });
    }
  }, [payable]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleClose = () => {
    console.log('Closing Add Payable Modal');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={handleClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <Receipt className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold">
                  {payable ? 'Edit Payable' : 'Add New Payable'}
                </h2>
                <p className="text-blue-100 text-sm">
                  {payable ? 'Update payable information' : 'Create a new accounts payable entry'}
                </p>
              </div>
            </div>
            <button
              onClick={handleClose}
              className="p-2 hover:bg-white hover:bg-opacity-20 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="flex items-center text-sm font-semibold text-gray-700">
                <Receipt className="w-4 h-4 mr-2 text-blue-600" />
                Supplier *
              </label>
              <input
                type="text"
                name="supplier"
                value={formData.supplier}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                placeholder="Enter supplier name"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="flex items-center text-sm font-semibold text-gray-700">
                <Hash className="w-4 h-4 mr-2 text-blue-600" />
                Invoice Number *
              </label>
              <input
                type="text"
                name="invoiceNumber"
                value={formData.invoiceNumber}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                placeholder="e.g., INV-001"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="flex items-center text-sm font-semibold text-gray-700">
                <Coins className="w-4 h-4 mr-2 text-blue-600" />
                Outstanding Amount *
              </label>
              <input
                type="number"
                name="outstandingAmount"
                value={formData.outstandingAmount}
                onChange={handleChange}
                step="0.01"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                placeholder="0.00"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="flex items-center text-sm font-semibold text-gray-700">
                <Calendar className="w-4 h-4 mr-2 text-blue-600" />
                Due Date
              </label>
              <input
                type="date"
                name="dueDate"
                value={formData.dueDate}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-white"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="flex items-center text-sm font-semibold text-gray-700">
              <FileTextIcon className="w-4 h-4 mr-2 text-blue-600" />
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-none"
              placeholder="Enter payable description..."
            />
          </div>

          <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={handleClose}
              className="px-6 py-3 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-3 bg-gradient-to-r from-orange-600 to-orange-700 text-white rounded-xl hover:from-orange-700 hover:to-orange-800 font-medium transition-all shadow-lg hover:shadow-xl"
            >
              {payable ? 'Update Payable' : 'Create Payable'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Receivable Modal Component
const ReceivableModal = ({ isOpen, receivable, onSave, onClose }) => {
  if (!isOpen) return null;

  const [formData, setFormData] = useState({
    customer: '',
    invoiceNumber: '',
    outstandingAmount: '',
    dueDate: '',
    description: '',
    company: 'Default Company',
    reportDate: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    if (receivable) {
      setFormData({
        customer: receivable.customer || '',
        invoiceNumber: receivable.invoiceNumber || '',
        outstandingAmount: receivable.outstandingAmount || '',
        dueDate: receivable.dueDate || '',
        description: receivable.description || '',
        company: receivable.company || 'Default Company',
        reportDate: receivable.reportDate || new Date().toISOString().split('T')[0]
      });
    } else {
      setFormData({
        customer: '',
        invoiceNumber: '',
        outstandingAmount: '',
        dueDate: '',
        description: '',
        company: 'Default Company',
        reportDate: new Date().toISOString().split('T')[0]
      });
    }
  }, [receivable]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-green-600 to-green-700 text-white p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <Receipt className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold">
                  {receivable ? 'Edit Receivable' : 'Add New Receivable'}
                </h2>
                <p className="text-green-100 text-sm">
                  {receivable ? 'Update receivable information' : 'Create a new accounts receivable entry'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white hover:bg-opacity-20 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="flex items-center text-sm font-semibold text-gray-700">
                <Users className="w-4 h-4 mr-2 text-green-600" />
                Customer *
              </label>
              <input
                type="text"
                name="customer"
                value={formData.customer}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                placeholder="Enter customer name"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="flex items-center text-sm font-semibold text-gray-700">
                <Hash className="w-4 h-4 mr-2 text-green-600" />
                Invoice Number *
              </label>
              <input
                type="text"
                name="invoiceNumber"
                value={formData.invoiceNumber}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                placeholder="e.g., INV-001"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="flex items-center text-sm font-semibold text-gray-700">
                <Coins className="w-4 h-4 mr-2 text-green-600" />
                Outstanding Amount *
              </label>
              <input
                type="number"
                name="outstandingAmount"
                value={formData.outstandingAmount}
                onChange={handleChange}
                step="0.01"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                placeholder="0.00"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="flex items-center text-sm font-semibold text-gray-700">
                <Calendar className="w-4 h-4 mr-2 text-green-600" />
                Due Date
              </label>
              <input
                type="date"
                name="dueDate"
                value={formData.dueDate}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all bg-white"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="flex items-center text-sm font-semibold text-gray-700">
              <FileTextIcon className="w-4 h-4 mr-2 text-green-600" />
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all resize-none"
              placeholder="Enter receivable description..."
            />
          </div>

          <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl hover:from-green-700 hover:to-green-800 font-medium transition-all shadow-lg hover:shadow-xl"
            >
              {receivable ? 'Update Receivable' : 'Create Receivable'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Receivable Details Modal Component
const ReceivableDetailsModal = ({ receivable, onClose }) => {
  if (!receivable) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-green-600 to-green-700 text-white p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <Receipt className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold">Receivable Details</h2>
                <p className="text-green-100 text-sm">View receivable information</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white hover:bg-opacity-20 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 gap-6">
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <Users className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{receivable.customer}</h3>
                  <p className="text-sm text-gray-500">Customer</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                    <span className="text-purple-600 font-bold text-sm">#</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{receivable.invoiceNumber}</p>
                    <p className="text-sm text-gray-500">Invoice Number</p>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <span className="text-green-600 font-bold text-sm">$</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">${receivable.outstandingAmount?.toLocaleString()}</p>
                    <p className="text-sm text-gray-500">Outstanding Amount</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                    <span className="text-red-600 font-bold text-sm">📅</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{receivable.dueDate}</p>
                    <p className="text-sm text-gray-500">Due Date</p>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${receivable.status === 'Paid' ? 'bg-green-100' : receivable.status === 'Overdue' ? 'bg-red-100' : 'bg-yellow-100'}`}>
                    <span className={`font-bold text-sm ${receivable.status === 'Paid' ? 'text-green-600' : receivable.status === 'Overdue' ? 'text-red-600' : 'text-yellow-600'}`}>
                      {receivable.status === 'Paid' ? '✅' : receivable.status === 'Overdue' ? '❌' : '⏳'}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{receivable.status}</p>
                    <p className="text-sm text-gray-500">Status</p>
                  </div>
                </div>
              </div>
            </div>

            {receivable.description && (
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-teal-100 rounded-full flex items-center justify-center">
                    <span className="text-teal-600 font-bold text-sm">📄</span>
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900 mb-1">Description</p>
                    <p className="text-sm text-gray-700">{receivable.description}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end pt-6 border-t border-gray-200">
            <button
              onClick={onClose}
              className="px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl hover:from-green-700 hover:to-green-800 font-medium transition-all shadow-lg hover:shadow-xl"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountingDashboard;
