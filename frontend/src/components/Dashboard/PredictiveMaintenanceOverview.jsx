import React, { useState, useEffect } from 'react';
import {
  AlertTriangle,
  TrendingUp,
  Wrench,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  Download,
  RefreshCw,
  BarChart3,
  Activity,
  Zap,
  Car,
  Upload,
  Cpu,
  Target,
  Database,
  TestTube,
  BookOpen,
  FileText,
  Play,
  HelpCircle,
  Info,
  ExternalLink,
  Settings,
  PieChart,
  LineChart,
  GitBranch,
  Layers,
  Terminal,
  ChevronRight,
  TrendingDown,
  Calendar,
  Users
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
  AreaChart,
  Area
} from 'recharts';

const PredictiveMaintenanceOverview = ({ onNavigate }) => {
  const [alerts, setAlerts] = useState([]);
  const [modelMetrics, setModelMetrics] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Use sample data for demo
    setAlerts([
      {
        _id: "sample1",
        vehicle_name: "Toyota Camry (ABC-123)",
        component: "engine",
        severity: "HIGH",
        title: "Engine Maintenance Required Soon",
        message: "Engine failure predicted within 45 days with 78% probability",
        status: "ACTIVE",
        created_at: "2024-01-01T00:00:00Z",
        actual_probability: 0.78
      }
    ]);
    setModelMetrics([
      {
        _id: "sample1",
        component: "engine",
        model_name: "random_forest",
        accuracy: 0.85,
        precision: 0.82,
        recall: 0.79,
        f1_score: 0.80,
        training_date: "2024-01-01T00:00:00Z"
      }
    ]);
    setAnalytics({
      total_alerts: 10,
      active_alerts: 7,
      critical_alerts: 2,
      resolution_rate: 0.3,
      component_breakdown: [
        { component: "engine", count: 4 },
        { component: "transmission", count: 3 },
        { component: "brakes", count: 2 }
      ],
      generated_at: new Date().toISOString()
    });
    setLoading(false);
    // const interval = setInterval(fetchOverviewData, 60000); // Update every minute
    // return () => clearInterval(interval);
  }, []);

  const fetchOverviewData = async () => {
    try {
      const [alertsResponse, analyticsResponse, modelsResponse] = await Promise.all([
        fetch('http://localhost:8000/api/predictive-maintenance/alerts'),
        fetch('http://localhost:8000/api/predictive-maintenance/analytics'),
        fetch('http://localhost:8000/api/predictive-maintenance/models')
      ]);

      if (alertsResponse.ok) {
        const alertsData = await alertsResponse.json();
        setAlerts(alertsData);
      }

      if (analyticsResponse.ok) {
        const analyticsData = await analyticsResponse.json();
        setAnalytics(analyticsData);
      }

      if (modelsResponse.ok) {
        const modelsData = await modelsResponse.json();
        setModelMetrics(modelsData);
      }

      setError(null);
    } catch (err) {
      console.error('Error fetching overview data:', err);
      setError('Failed to load overview data');
    } finally {
      setLoading(false);
    }
  };

  // Calculate overview statistics
  const totalAlerts = alerts.length;
  const activeAlerts = alerts.filter(a => a.status === 'ACTIVE').length;
  const criticalAlerts = alerts.filter(a => a.severity === 'CRITICAL').length;
  const resolvedAlerts = alerts.filter(a => a.status === 'RESOLVED').length;
  const acknowledgedAlerts = alerts.filter(a => a.status === 'ACKNOWLEDGED').length;
  const totalModels = modelMetrics.length;
  const avgAccuracy = totalModels > 0 ? (modelMetrics.reduce((acc, m) => acc + m.accuracy, 0) / totalModels * 100).toFixed(1) : 0;

  // Recent alerts (last 7 days)
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const recentAlerts = alerts.filter(alert => new Date(alert.created_at) >= sevenDaysAgo);

  // Component breakdown
  const componentBreakdown = alerts.reduce((acc, alert) => {
    acc[alert.component] = (acc[alert.component] || 0) + 1;
    return acc;
  }, {});

  const topComponents = Object.entries(componentBreakdown)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5);

  // Alert trend data (mock data for demonstration)
  const alertTrendData = [
    { day: 'Mon', alerts: 12, resolved: 8 },
    { day: 'Tue', alerts: 15, resolved: 10 },
    { day: 'Wed', alerts: 8, resolved: 12 },
    { day: 'Thu', alerts: 18, resolved: 9 },
    { day: 'Fri', alerts: 22, resolved: 15 },
    { day: 'Sat', alerts: 6, resolved: 4 },
    { day: 'Sun', alerts: 9, resolved: 7 }
  ];

  // Model performance trend (mock data)
  const modelPerformanceData = [
    { month: 'Jan', accuracy: 82, precision: 79, recall: 85 },
    { month: 'Feb', accuracy: 85, precision: 82, recall: 87 },
    { month: 'Mar', accuracy: 87, precision: 84, recall: 89 },
    { month: 'Apr', accuracy: 89, precision: 86, recall: 91 },
    { month: 'May', accuracy: 91, precision: 88, recall: 93 },
    { month: 'Jun', accuracy: 93, precision: 90, recall: 95 }
  ];

  if (loading) {
    return (
      <div className="p-6 space-y-6 bg-white min-h-full flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">Loading predictive maintenance overview...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 space-y-6 bg-white min-h-full flex items-center justify-center">
        <div className="text-center">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Error Loading Overview</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchOverviewData}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Predictive Maintenance Overview</h1>
          <p className="text-gray-600 mt-1">Comprehensive dashboard for AI-powered maintenance predictions</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={fetchOverviewData}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 flex items-center space-x-2"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
          <button
            onClick={() => onNavigate && onNavigate('alerts')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            View Details
          </button>
        </div>
      </div>

      {/* Key Performance Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Alerts */}
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl shadow-sm border border-blue-200">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-blue-200 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-blue-700" />
            </div>
            <div className="flex items-center gap-1">
              <TrendingUp className="w-4 h-4 text-blue-600" />
              <span className="text-xs font-medium text-blue-700">+12%</span>
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600 mb-1">Total Alerts</p>
            <p className="text-3xl font-bold text-blue-700">{totalAlerts}</p>
            <div className="mt-3 flex items-center justify-between text-xs">
              <span className="text-blue-600 font-medium">{activeAlerts} Active</span>
              <span className="text-gray-500">This month</span>
            </div>
          </div>
        </div>

        {/* Critical Alerts */}
        <div className="bg-gradient-to-br from-red-50 to-red-100 p-6 rounded-xl shadow-sm border border-red-200">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-red-200 rounded-lg">
              <XCircle className="w-6 h-6 text-red-700" />
            </div>
            <div className="flex items-center gap-1">
              <TrendingDown className="w-4 h-4 text-red-600" />
              <span className="text-xs font-medium text-red-700">-5%</span>
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600 mb-1">Critical Alerts</p>
            <p className="text-3xl font-bold text-red-700">{criticalAlerts}</p>
            <div className="mt-3 flex items-center justify-between text-xs">
              <span className="text-red-600 font-medium">{resolvedAlerts} Resolved</span>
              <span className="text-gray-500">This week</span>
            </div>
          </div>
        </div>

        {/* AI Models */}
        <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl shadow-sm border border-green-200">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-green-200 rounded-lg">
              <Cpu className="w-6 h-6 text-green-700" />
            </div>
            <div className="flex items-center gap-1">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <span className="text-xs font-medium text-green-700">Active</span>
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600 mb-1">AI Models</p>
            <p className="text-3xl font-bold text-green-700">{totalModels}</p>
            <div className="mt-3 flex items-center justify-between text-xs">
              <span className="text-green-600 font-medium">{avgAccuracy}% Avg Accuracy</span>
              <span className="text-gray-500">Performance</span>
            </div>
          </div>
        </div>

        {/* Data Quality */}
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-xl shadow-sm border border-purple-200">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-purple-200 rounded-lg">
              <Database className="w-6 h-6 text-purple-700" />
            </div>
            <div className="flex items-center gap-1">
              <Activity className="w-4 h-4 text-purple-600" />
              <span className="text-xs font-medium text-purple-700">98.5%</span>
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600 mb-1">Data Quality</p>
            <p className="text-3xl font-bold text-purple-700">1,247</p>
            <div className="mt-3 flex items-center justify-between text-xs">
              <span className="text-purple-600 font-medium">Records</span>
              <span className="text-gray-500">Last updated: Today</span>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Alert Status Distribution */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <PieChart className="w-5 h-5 mr-2 text-blue-600" />
            Alert Status Distribution
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <RechartsPieChart>
              <Pie
                data={[
                  { name: 'Active', value: activeAlerts, color: '#F97316' },
                  { name: 'Acknowledged', value: acknowledgedAlerts, color: '#EAB308' },
                  { name: 'Resolved', value: resolvedAlerts, color: '#10B981' }
                ]}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {[
                  { name: 'Active', value: activeAlerts, color: '#F97316' },
                  { name: 'Acknowledged', value: acknowledgedAlerts, color: '#EAB308' },
                  { name: 'Resolved', value: resolvedAlerts, color: '#10B981' }
                ].map((entry, index) => (
                  <Pie key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Legend />
            </RechartsPieChart>
          </ResponsiveContainer>
        </div>

        {/* Alert Trends */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <LineChart className="w-5 h-5 mr-2 text-green-600" />
            Alert Trends (Last 7 Days)
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={alertTrendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Legend />
              <Area type="monotone" dataKey="alerts" stackId="1" stroke="#F97316" fill="#FED7AA" />
              <Area type="monotone" dataKey="resolved" stackId="2" stroke="#10B981" fill="#A7F3D0" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Model Performance & Component Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Model Performance Trend */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <TrendingUp className="w-5 h-5 mr-2 text-purple-600" />
            Model Performance Trend
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={modelPerformanceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis domain={[75, 100]} />
              <Legend />
              <Line type="monotone" dataKey="accuracy" stroke="#8B5CF6" strokeWidth={2} />
              <Line type="monotone" dataKey="precision" stroke="#06B6D4" strokeWidth={2} />
              <Line type="monotone" dataKey="recall" stroke="#10B981" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Top Components by Alerts */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <BarChart3 className="w-5 h-5 mr-2 text-orange-600" />
            Top Components by Alerts
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topComponents.map(([component, count]) => ({ component, count }))}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="component" />
              <YAxis />
              <Bar dataKey="count" fill="#F97316" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Activity & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Alerts */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 lg:col-span-2">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <Clock className="w-5 h-5 mr-2 text-gray-600" />
            Recent Alerts
          </h3>
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {recentAlerts.slice(0, 8).map((alert) => (
              <div key={alert._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${
                    alert.severity === 'CRITICAL' ? 'bg-red-500' :
                    alert.severity === 'HIGH' ? 'bg-orange-500' :
                    alert.severity === 'MEDIUM' ? 'bg-yellow-500' : 'bg-blue-500'
                  }`}></div>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{alert.title}</p>
                    <p className="text-xs text-gray-600">{alert.vehicle_name} • {alert.component}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    alert.status === 'ACTIVE' ? 'bg-red-100 text-red-800' :
                    alert.status === 'ACKNOWLEDGED' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {alert.status}
                  </span>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(alert.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
            {recentAlerts.length === 0 && (
              <p className="text-gray-500 text-center py-8">No recent alerts in the last 7 days</p>
            )}
          </div>
          {recentAlerts.length > 0 && (
            <div className="mt-4 text-center">
              <button
                onClick={() => onNavigate && onNavigate('alerts')}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                View all alerts →
              </button>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <Zap className="w-5 h-5 mr-2 text-yellow-600" />
            Quick Actions
          </h3>
          <div className="space-y-3">
            <button
              onClick={() => onNavigate && onNavigate('alerts')}
              className="w-full p-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors flex items-center space-x-3"
            >
              <AlertTriangle className="w-5 h-5" />
              <span className="font-medium">Manage Alerts</span>
            </button>

            <button
              onClick={() => onNavigate && onNavigate('models')}
              className="w-full p-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors flex items-center space-x-3"
            >
              <Cpu className="w-5 h-5" />
              <span className="font-medium">Train Models</span>
            </button>

            <button
              onClick={() => onNavigate && onNavigate('data-management')}
              className="w-full p-3 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors flex items-center space-x-3"
            >
              <Database className="w-5 h-5" />
              <span className="font-medium">Data Management</span>
            </button>

            <button
              onClick={() => window.open('/api/predictive-maintenance/analytics', '_blank')}
              className="w-full p-3 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors flex items-center space-x-3"
            >
              <Download className="w-5 h-5" />
              <span className="font-medium">Export Report</span>
            </button>
          </div>
        </div>
      </div>

      {/* System Status */}
      <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-6 border border-green-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <span className="font-medium text-gray-900">System Status: Operational</span>
            </div>
            <div className="flex items-center space-x-2">
              <Activity className="w-4 h-4 text-blue-600" />
              <span className="text-sm text-gray-600">Last prediction run: 2 minutes ago</span>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-sm font-medium text-green-700">All systems normal</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PredictiveMaintenanceOverview;
