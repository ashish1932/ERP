import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Users,
  Plane,
  CreditCard,
  Truck,
  TrendingUp,
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  DollarSign,
  Package,
  MapPin,
  Calendar,
  BarChart3,
  PieChart,
  LineChart,
  RefreshCw,
  Target,
  Award,
  Zap,
  Shield,
  Navigation,
  Star
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  LineChart as RechartsLineChart,
  Line,
  Area,
  AreaChart,
  Legend,
  ComposedChart,
  Scatter,
  ScatterChart
} from 'recharts';

const RacingOperationsOverview = () => {
  const [teamData, setTeamData] = useState([]);
  const [travelData, setTravelData] = useState([]);
  const [paymentData, setPaymentData] = useState([]);
  const [logisticsData, setLogisticsData] = useState({ shipments: [], inventory: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    fetchAllData();
    // Set up polling for real-time updates
    const interval = setInterval(fetchAllData, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchAllData = async (showRefresh = false) => {
    try {
      if (showRefresh) setIsRefreshing(true);
      setError(null);

      const [teamRes, travelRes, paymentRes, shipmentRes, inventoryRes] = await Promise.all([
        axios.get('http://localhost:8000/api/team-members'),
        axios.get('http://localhost:8000/api/travel-trips'),
        axios.get('http://localhost:8000/api/customer-payments'),
        axios.get('http://localhost:8000/api/shipments'),
        axios.get('http://localhost:8000/api/inventory')
      ]);

      setTeamData(teamRes.data || []);
      setTravelData(travelRes.data || []);
      setPaymentData(paymentRes.data || []);
      setLogisticsData({
        shipments: shipmentRes.data || [],
        inventory: inventoryRes.data || []
      });
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error fetching data:', error);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleRefresh = () => {
    fetchAllData(true);
  };

  // Calculate enhanced metrics
  const teamMetrics = {
    totalMembers: teamData.length,
    activeMembers: teamData.filter(m => m.status === 'Active').length,
    drivers: teamData.filter(m => m.role.includes('Driver')).length,
    avgRating: teamData.length > 0 ? (teamData.reduce((sum, m) => sum + (m.rating || 0), 0) / teamData.length).toFixed(1) : 0,
    performanceDistribution: {
      excellent: teamData.filter(m => m.performance === 'Excellent').length,
      good: teamData.filter(m => m.performance === 'Good').length,
      needsImprovement: teamData.filter(m => m.performance === 'Needs Improvement').length,
      poor: teamData.filter(m => m.performance === 'Poor').length
    },
    championshipPoints: teamData.reduce((sum, m) => sum + (m.championshipPoints || 0), 0),
    totalWins: teamData.reduce((sum, m) => sum + (m.wins || 0), 0)
  };

  const travelMetrics = {
    totalTrips: travelData.length,
    confirmedTrips: travelData.filter(t => t.status === 'Confirmed').length,
    upcomingTrips: travelData.filter(t => new Date(t.startDate) > new Date()).length,
    completedTrips: travelData.filter(t => t.status === 'Completed').length,
    totalCost: travelData.reduce((sum, t) => sum + (t.estimatedCost || 0), 0),
    avgCostPerTrip: travelData.length > 0 ? travelData.reduce((sum, t) => sum + (t.estimatedCost || 0), 0) / travelData.length : 0,
    destinations: [...new Set(travelData.map(t => t.destination))].length
  };

  const paymentMetrics = {
    totalProcessed: paymentData.filter(p => p.status === 'Submitted').reduce((sum, p) => sum + (p.amount || 0), 0),
    pendingPayments: paymentData.filter(p => p.status !== 'Submitted').reduce((sum, p) => sum + (p.amount || 0), 0),
    recentPayments: paymentData.slice(0, 5),
    successRate: paymentData.length > 0 ? ((paymentData.filter(p => p.status === 'Submitted').length / paymentData.length) * 100).toFixed(1) : 0,
    avgPaymentAmount: paymentData.length > 0 ? paymentData.reduce((sum, p) => sum + (p.amount || 0), 0) / paymentData.length : 0
  };

  const logisticsMetrics = {
    activeShipments: logisticsData.shipments.filter(s => s.status === 'In Transit' || s.status === 'Pending').length,
    totalInventory: logisticsData.inventory.length,
    lowStockItems: logisticsData.inventory.filter(i => i.status === 'Low Stock').length,
    totalValue: logisticsData.inventory.reduce((sum, i) => sum + i.totalValue, 0),
    avgInventoryValue: logisticsData.inventory.length > 0 ? logisticsData.inventory.reduce((sum, i) => sum + i.totalValue, 0) / logisticsData.inventory.length : 0,
    criticalItems: logisticsData.inventory.filter(i => i.status === 'Out of Stock').length,
    inventoryTurnover: logisticsData.inventory.filter(i => i.quantity > 0).length
  };

  // Enhanced chart data with advanced visualizations
  const teamChartData = [
    { name: 'Drivers', value: teamMetrics.drivers, color: '#3B82F6', percentage: teamData.length > 0 ? ((teamMetrics.drivers / teamData.length) * 100).toFixed(1) : 0 },
    { name: 'Engineers', value: teamData.filter(m => m.role.includes('Engineer')).length, color: '#10B981', percentage: teamData.length > 0 ? ((teamData.filter(m => m.role.includes('Engineer')).length / teamData.length) * 100).toFixed(1) : 0 },
    { name: 'Mechanics', value: teamData.filter(m => m.role === 'Mechanic').length, color: '#F59E0B', percentage: teamData.length > 0 ? ((teamData.filter(m => m.role === 'Mechanic').length / teamData.length) * 100).toFixed(1) : 0 },
    { name: 'Others', value: teamData.filter(m => !m.role.includes('Driver') && !m.role.includes('Engineer') && m.role !== 'Mechanic').length, color: '#EF4444', percentage: teamData.length > 0 ? ((teamData.filter(m => !m.role.includes('Driver') && !m.role.includes('Engineer') && m.role !== 'Mechanic').length / teamData.length) * 100).toFixed(1) : 0 }
  ];

  const teamPerformanceData = [
    { name: 'Excellent', value: teamMetrics.performanceDistribution.excellent, color: '#10B981' },
    { name: 'Good', value: teamMetrics.performanceDistribution.good, color: '#3B82F6' },
    { name: 'Needs Improvement', value: teamMetrics.performanceDistribution.needsImprovement, color: '#F59E0B' },
    { name: 'Poor', value: teamMetrics.performanceDistribution.poor, color: '#EF4444' }
  ];

  const travelChartData = travelData.slice(0, 7).map((trip, index) => ({
    name: trip.title.substring(0, 12) + (trip.title.length > 12 ? '...' : ''),
    cost: trip.estimatedCost || 0,
    status: trip.status,
    destination: trip.destination,
    index: index
  }));

  const travelTrendData = [
    { month: 'Jan', trips: 3, cost: 85000 },
    { month: 'Feb', trips: 5, cost: 120000 },
    { month: 'Mar', trips: 4, cost: 95000 },
    { month: 'Apr', trips: 6, cost: 145000 },
    { month: 'May', trips: travelMetrics.totalTrips, cost: travelMetrics.totalCost }
  ];

  const paymentChartData = [
    { name: 'Processed', value: paymentMetrics.totalProcessed, color: '#10B981', percentage: ((paymentMetrics.totalProcessed / (paymentMetrics.totalProcessed + paymentMetrics.pendingPayments)) * 100).toFixed(1) },
    { name: 'Pending', value: paymentMetrics.pendingPayments, color: '#F59E0B', percentage: ((paymentMetrics.pendingPayments / (paymentMetrics.totalProcessed + paymentMetrics.pendingPayments)) * 100).toFixed(1) }
  ];

  const paymentTrendData = [
    { month: 'Jan', processed: 150000, pending: 25000 },
    { month: 'Feb', processed: 220000, pending: 15000 },
    { month: 'Mar', processed: 180000, pending: 30000 },
    { month: 'Apr', processed: paymentMetrics.totalProcessed, pending: paymentMetrics.pendingPayments }
  ];

  const logisticsChartData = [
    { name: 'In Stock', value: logisticsData.inventory.filter(i => i.status === 'In Stock').length, color: '#10B981', percentage: logisticsData.inventory.length > 0 ? ((logisticsData.inventory.filter(i => i.status === 'In Stock').length / logisticsData.inventory.length) * 100).toFixed(1) : 0 },
    { name: 'Low Stock', value: logisticsMetrics.lowStockItems, color: '#F59E0B', percentage: logisticsData.inventory.length > 0 ? ((logisticsMetrics.lowStockItems / logisticsData.inventory.length) * 100).toFixed(1) : 0 },
    { name: 'Out of Stock', value: logisticsData.inventory.filter(i => i.status === 'Out of Stock').length, color: '#EF4444', percentage: logisticsData.inventory.length > 0 ? ((logisticsData.inventory.filter(i => i.status === 'Out of Stock').length / logisticsData.inventory.length) * 100).toFixed(1) : 0 }
  ];

  const overviewChartData = [
    { name: 'Team Members', value: teamMetrics.totalMembers, trend: '+2', color: '#3B82F6' },
    { name: 'Active Trips', value: travelMetrics.totalTrips, trend: '+1', color: '#10B981' },
    { name: 'Payments ($)', value: Math.round((paymentMetrics.totalProcessed + paymentMetrics.pendingPayments) / 1000), trend: '+15%', color: '#F59E0B' },
    { name: 'Inventory Items', value: logisticsMetrics.totalInventory, trend: '+3', color: '#EF4444' }
  ];

  const MetricCard = ({ title, value, icon: Icon, color, subtitle, trend }) => (
    <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-xs sm:text-sm font-medium text-gray-600 truncate">{title}</p>
          <p className="text-xl sm:text-2xl font-bold mt-1 truncate">{value}</p>
          {subtitle && <p className="text-xs sm:text-sm text-gray-500 mt-1 truncate">{subtitle}</p>}
          {trend && <p className="text-xs text-green-600 mt-1 font-medium">{trend}</p>}
        </div>
        <div className={`w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r ${color} rounded-lg flex items-center justify-center flex-shrink-0 ml-3`}>
          <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="space-y-6">
        {/* Header Skeleton */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-8 bg-gray-200 rounded w-80 animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded w-96 animate-pulse"></div>
          </div>
          <div className="h-6 bg-gray-200 rounded w-48 animate-pulse"></div>
        </div>

        {/* Overview Chart Skeleton */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="h-6 bg-gray-200 rounded w-48 mb-6 animate-pulse"></div>
          <div className="h-64 bg-gray-200 rounded animate-pulse"></div>
        </div>

        {/* Section Skeletons */}
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="h-6 bg-gray-200 rounded w-48 mb-6 animate-pulse"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              {[1, 2, 3, 4].map((j) => (
                <div key={j} className="space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-24 animate-pulse"></div>
                  <div className="h-8 bg-gray-200 rounded w-16 animate-pulse"></div>
                  <div className="h-4 bg-gray-200 rounded w-20 animate-pulse"></div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="h-48 bg-gray-200 rounded animate-pulse"></div>
              <div className="space-y-3">
                {[1, 2, 3].map((k) => (
                  <div key={k} className="h-16 bg-gray-200 rounded animate-pulse"></div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to load dashboard data</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => fetchAllData(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2 mx-auto"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Retry</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Racing Operations Overview</h1>
          <p className="text-gray-600 mt-1">Real-time dashboard for team management, travel, payments, and logistics</p>
          <p className="text-xs text-gray-500 mt-1">
            Last updated: {lastUpdated.toLocaleTimeString()} • Next update in {Math.max(0, 30 - Math.floor((new Date() - lastUpdated) / 1000))}s
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center space-x-2 px-3 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="text-sm font-medium">Refresh</span>
          </button>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <Activity className="w-4 h-4" />
            <span>Live Data</span>
          </div>
        </div>
      </div>

      {/* Overview Summary Chart */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold flex items-center">
            <BarChart3 className="w-5 h-5 mr-2 text-blue-600" />
            Operations Summary
          </h2>
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span>Team Members</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span>Active Trips</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <span>Payments ($K)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span>Inventory Items</span>
            </div>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={280}>
          <ComposedChart data={overviewChartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: '#6b7280' }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: '#6b7280' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#ffffff',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
              formatter={(value, name) => {
                if (name === 'value') {
                  const item = overviewChartData.find(d => d.value === value);
                  return [item ? `${value} ${item.trend}` : value, 'Count'];
                }
                return [value, name];
              }}
            />
            <Bar dataKey="value" fill="#3B82F6" radius={[4, 4, 0, 0]} />
          </ComposedChart>
        </ResponsiveContainer>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
          {overviewChartData.map((item, index) => (
            <div key={index} className="text-center">
              <div className="text-2xl font-bold" style={{ color: item.color }}>{item.value}</div>
              <div className="text-sm text-gray-600">{item.name}</div>
              <div className="text-xs text-green-600 font-medium">{item.trend}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Trend Analysis Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {/* Travel Trends */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold mb-4 flex items-center">
            <TrendingUp className="w-5 h-5 mr-2 text-green-600" />
            Travel Cost Trends
          </h2>
          <ResponsiveContainer width="100%" height={200}>
            <RechartsLineChart data={travelTrendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
                formatter={(value) => [`$${value.toLocaleString()}`, 'Cost']}
              />
              <Line
                type="monotone"
                dataKey="cost"
                stroke="#10B981"
                strokeWidth={3}
                dot={{ fill: '#10B981', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#10B981', strokeWidth: 2 }}
              />
            </RechartsLineChart>
          </ResponsiveContainer>
        </div>

        {/* Payment Trends */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold mb-4 flex items-center">
            <CreditCard className="w-5 h-5 mr-2 text-purple-600" />
            Payment Processing Trends
          </h2>
          <ResponsiveContainer width="100%" height={200}>
            <ComposedChart data={paymentTrendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
                formatter={(value, name) => [`$${value.toLocaleString()}`, name === 'processed' ? 'Processed' : 'Pending']}
              />
              <Bar dataKey="processed" fill="#10B981" radius={[2, 2, 0, 0]} />
              <Bar dataKey="pending" fill="#F59E0B" radius={[2, 2, 0, 0]} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Team Management Section */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold flex items-center">
            <Users className="w-5 h-5 mr-2 text-blue-600" />
            Team Management
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-6">
          <MetricCard
            title="Total Team Members"
            value={teamMetrics.totalMembers}
            icon={Users}
            color="from-blue-500 to-cyan-600"
          />
          <MetricCard
            title="Active Members"
            value={teamMetrics.activeMembers}
            icon={CheckCircle}
            color="from-green-500 to-emerald-600"
          />
          <MetricCard
            title="Drivers"
            value={teamMetrics.drivers}
            icon={Activity}
            color="from-purple-500 to-indigo-600"
          />
          <MetricCard
            title="Avg Rating"
            value={`${teamMetrics.avgRating}/5`}
            icon={TrendingUp}
            color="from-yellow-500 to-orange-600"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div>
            <h3 className="text-lg font-medium mb-4">Team Composition</h3>
            <ResponsiveContainer width="100%" height={200}>
              <RechartsPieChart>
                <Pie
                  data={teamChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {teamChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => [`${value} members (${teamChartData.find(d => d.name === name)?.percentage}%)`, name]}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Legend />
              </RechartsPieChart>
            </ResponsiveContainer>
          </div>
          <div>
            <h3 className="text-lg font-medium mb-4">Performance Distribution</h3>
            <ResponsiveContainer width="100%" height={200}>
              <RechartsPieChart>
                <Pie
                  data={teamPerformanceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {teamPerformanceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [`${value} members`, 'Count']}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Legend />
              </RechartsPieChart>
            </ResponsiveContainer>
          </div>
          <div>
            <h3 className="text-lg font-medium mb-4">Team KPIs</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-blue-900">Championship Points</p>
                  <p className="text-2xl font-bold text-blue-600">{teamMetrics.championshipPoints}</p>
                </div>
                <Award className="w-8 h-8 text-blue-500" />
              </div>
              <div className="flex items-center justify-between p-3 bg-gradient-to-r from-green-50 to-green-100 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-green-900">Total Wins</p>
                  <p className="text-2xl font-bold text-green-600">{teamMetrics.totalWins}</p>
                </div>
                <Target className="w-8 h-8 text-green-500" />
              </div>
              <div className="flex items-center justify-between p-3 bg-gradient-to-r from-purple-50 to-purple-100 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-purple-900">Avg Rating</p>
                  <p className="text-2xl font-bold text-purple-600">{teamMetrics.avgRating}/5</p>
                </div>
                <Star className="w-8 h-8 text-purple-500" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Travel Coordination Section */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold flex items-center">
            <Plane className="w-5 h-5 mr-2 text-green-600" />
            Travel Coordination
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <MetricCard
            title="Total Trips"
            value={travelMetrics.totalTrips}
            icon={Plane}
            color="from-green-500 to-emerald-600"
          />
          <MetricCard
            title="Confirmed Trips"
            value={travelMetrics.confirmedTrips}
            icon={CheckCircle}
            color="from-blue-500 to-cyan-600"
          />
          <MetricCard
            title="Upcoming Trips"
            value={travelMetrics.upcomingTrips}
            icon={Calendar}
            color="from-purple-500 to-indigo-600"
          />
          <MetricCard
            title="Total Travel Cost"
            value={`$${travelMetrics.totalCost.toLocaleString()}`}
            icon={DollarSign}
            color="from-yellow-500 to-orange-600"
          />
        </div>

        <div>
          <h3 className="text-lg font-medium mb-4">Trip Costs Overview</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={travelChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value) => [`$${value}`, 'Cost']} />
              <Bar dataKey="cost" fill="#10B981" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Payment Processing Section */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold flex items-center">
            <CreditCard className="w-5 h-5 mr-2 text-purple-600" />
            Payment Processing
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <MetricCard
            title="Total Processed"
            value={`$${paymentMetrics.totalProcessed.toLocaleString()}`}
            icon={CheckCircle}
            color="from-green-500 to-emerald-600"
          />
          <MetricCard
            title="Pending Payments"
            value={`$${paymentMetrics.pendingPayments.toLocaleString()}`}
            icon={Clock}
            color="from-yellow-500 to-orange-600"
          />
          <MetricCard
            title="Success Rate"
            value={`${paymentData.length > 0 ? ((paymentMetrics.totalProcessed / (paymentMetrics.totalProcessed + paymentMetrics.pendingPayments)) * 100).toFixed(1) : 0}%`}
            icon={TrendingUp}
            color="from-blue-500 to-cyan-600"
          />
          <MetricCard
            title="Recent Transactions"
            value={paymentMetrics.recentPayments.length}
            icon={Activity}
            color="from-purple-500 to-indigo-600"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-medium mb-4">Payment Status</h3>
            <ResponsiveContainer width="100%" height={200}>
              <RechartsPieChart>
                <Pie
                  data={paymentChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {paymentChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`$${value}`, 'Amount']} />
              </RechartsPieChart>
            </ResponsiveContainer>
          </div>
          <div>
            <h3 className="text-lg font-medium mb-4">Recent Payments</h3>
            <div className="space-y-3">
              {paymentMetrics.recentPayments.map((payment, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">{payment.description || `Payment ${payment.id}`}</p>
                    <p className="text-sm text-gray-600">{payment.date}</p>
                  </div>
                  <span className="font-semibold text-green-600">${payment.amount}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Logistics Section */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold flex items-center">
            <Truck className="w-5 h-5 mr-2 text-orange-600" />
            Logistics & Inventory
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <MetricCard
            title="Active Shipments"
            value={logisticsMetrics.activeShipments}
            icon={Truck}
            color="from-orange-500 to-red-600"
          />
          <MetricCard
            title="Total Inventory Items"
            value={logisticsMetrics.totalInventory}
            icon={Package}
            color="from-blue-500 to-cyan-600"
          />
          <MetricCard
            title="Low Stock Items"
            value={logisticsMetrics.lowStockItems}
            icon={AlertTriangle}
            color="from-yellow-500 to-orange-600"
          />
          <MetricCard
            title="Total Inventory Value"
            value={`$${logisticsMetrics.totalValue.toLocaleString()}`}
            icon={DollarSign}
            color="from-green-500 to-emerald-600"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-medium mb-4">Inventory Status</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={logisticsChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div>
            <h3 className="text-lg font-medium mb-4">Active Shipments</h3>
            <div className="space-y-3">
              {logisticsData.shipments.filter(s => s.status === 'In Transit').slice(0, 3).map((shipment, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">{shipment.title}</p>
                    <p className="text-sm text-gray-600">{shipment.origin} → {shipment.destination}</p>
                  </div>
                  <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                    {shipment.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RacingOperationsOverview;
