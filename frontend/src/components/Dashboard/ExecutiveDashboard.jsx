import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  DollarSign,
  Users,
  Car,
  Home,
  Calendar,
  AlertCircle,
  CheckCircle,
  Clock,
  MapPin,
  PieChart,
  Activity,
  UserCheck,
  ShieldCheck,
  AlertTriangle,
  RefreshCw
} from 'lucide-react';

const ExecutiveDashboard = () => {
  const [stats, setStats] = useState([]);
  const [approvalData, setApprovalData] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch('http://localhost:8000/api/dashboard/executive');
      if (!response.ok) {
        throw new Error('Failed to fetch dashboard data');
      }

      const data = await response.json();

      // Transform stats to include icon components
      const transformedStats = data.stats.map(stat => ({
        ...stat,
        icon: stat.icon === 'DollarSign' ? DollarSign :
              stat.icon === 'Users' ? Users :
              stat.icon === 'Car' ? Car :
              stat.icon === 'Home' ? Home : DollarSign
      }));

      setStats(transformedStats);
      setApprovalData(data.approvalData || []);
      setDepartments(data.departments || []);
      setRecentActivities(data.recentActivities || []);
      setUpcomingEvents(data.upcomingEvents || []);
      setLastUpdated(new Date());
    } catch (err) {
      console.error('Error fetching executive dashboard data:', err);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    // Refresh every 5 minutes
    const interval = setInterval(fetchDashboardData, 300000);
    return () => clearInterval(interval);
  }, []);

  const refreshData = () => {
    fetchDashboardData();
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6 bg-gray-50 min-h-screen font-sans flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading executive dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 space-y-6 bg-gray-50 min-h-screen font-sans flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={refreshData}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen font-sans">
      {/* Header with refresh */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Executive Dashboard</h1>
          <p className="text-gray-600">Real-time business overview</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-sm text-gray-500">
            Last updated: {lastUpdated.toLocaleTimeString()}
          </div>
          <button
            onClick={refreshData}
            disabled={loading}
            className="flex items-center px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    {stat.title}
                  </p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {stat.value}
                  </p>
                  <p className="text-sm text-green-600 mt-1">
                    {stat.change}
                  </p>
                </div>
                <div
                  className={`w-12 h-12 bg-gradient-to-r ${stat.color} rounded-lg flex items-center justify-center`}
                >
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Approval Status */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                Approval Status
              </h2>
              <p className="text-gray-500 text-sm">
                Distribution of approval requests this month
              </p>
            </div>
          </div>
          {approvalData.length > 0 ? (
            <>
              <div className="flex items-center justify-center">
                <div className="relative w-48 h-48">
                  <svg className="w-full h-full" viewBox="0 0 100 100">
                    {approvalData.map((item, index) => {
                      const { value, color } = item;
                      const total = approvalData.reduce((sum, item) => sum + item.value, 0);
                      const percentage = (value / total) * 100;
                      const cumulativePercentage = approvalData
                        .slice(0, index)
                        .reduce((sum, item) => sum + (item.value / total) * 100, 0);
                      const radius = 40;
                      const circumference = 2 * Math.PI * radius;
                      const strokeDashoffset = circumference - (percentage / 100) * circumference;
                      const transform = `rotate(-90 ${50} ${50})`;
                      return (
                        <circle
                          key={index}
                          cx="50"
                          cy="50"
                          r={radius}
                          fill="none"
                          stroke={color}
                          strokeWidth="15"
                          strokeDasharray={circumference}
                          strokeDashoffset={strokeDashoffset}
                          transform={transform}
                          style={{
                            strokeDasharray: `${(percentage / 100) * circumference} ${circumference}`,
                            transformOrigin: '50% 50%',
                            transform: `rotate(${-90 + cumulativePercentage * 3.6}deg)`
                          }}
                        />
                      );
                    })}
                    <text
                      x="50"
                      y="50"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      className="text-lg font-bold fill-gray-700"
                    >
                      {approvalData.reduce((sum, item) => sum + item.value, 0)}
                    </text>
                  </svg>
                </div>
              </div>
              <div className="flex justify-center space-x-6 mt-4">
                {approvalData.map((item, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-sm text-gray-600">{item.label}: {item.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center py-8">
              <p className="text-gray-500">No approval data available</p>
            </div>
          )}
        </div>

        {/* Departmental Overview */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                Departmental Overview
              </h2>
              <p className="text-gray-500 text-sm">
                Current status across all departments
              </p>
            </div>
          </div>
          <div className="space-y-4">
            {departments.map((dept, index) => {
              const getStatusIcon = (statusType) => {
                switch (statusType) {
                  case 'operational':
                    return <ShieldCheck className="w-4 h-4 text-green-600" />;
                  case 'warning':
                    return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
                  default:
                    return <AlertCircle className="w-4 h-4 text-gray-600" />;
                }
              };

              const getStatusColor = (statusType) => {
                switch (statusType) {
                  case 'operational':
                    return 'bg-green-100';
                  case 'warning':
                    return 'bg-yellow-100';
                  default:
                    return 'bg-gray-100';
                }
              };

              return (
                <div
                  key={index}
                  className={`flex items-center justify-between p-4 rounded-lg ${getStatusColor(dept.status_type)}`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-white">
                      {getStatusIcon(dept.status_type)}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {dept.name}
                      </p>
                      <p className={`text-xs ${
                        dept.status_type === 'operational' ? 'text-green-700' :
                        dept.status_type === 'warning' ? 'text-yellow-700' : 'text-gray-700'
                      }`}>
                        {dept.status}
                      </p>
                    </div>
                  </div>
                  <div className={`w-3 h-3 rounded-full ${
                    dept.status_type === 'operational' ? 'bg-green-500' :
                    dept.status_type === 'warning' ? 'bg-yellow-500' : 'bg-gray-500'
                  }`} />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Activities & Upcoming Events */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activities */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">
              Recent Activities
            </h2>
            <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
              View All
            </button>
          </div>
          <div className="space-y-4">
            {recentActivities.length > 0 ? recentActivities.map((activity) => (
              <div
                key={activity.id}
                className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    activity.status === 'completed' ? 'bg-green-100' :
                    activity.status === 'pending' ? 'bg-yellow-100' :
                    'bg-blue-100'
                  }`}
                >
                  {activity.status === 'completed' ? (
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  ) : activity.status === 'pending' ? (
                    <Clock className="w-4 h-4 text-yellow-600" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-blue-600" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">
                    {activity.title}
                  </p>
                  {activity.amount && (
                    <p className="text-sm text-green-600 font-medium">
                      {activity.amount}
                    </p>
                  )}
                  <p className="text-xs text-gray-500">
                    {activity.time}
                  </p>
                </div>
              </div>
            )) : (
              <div className="text-center py-8">
                <p className="text-gray-500">No recent activities</p>
              </div>
            )}
          </div>
        </div>

        {/* Upcoming Events */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">
              Upcoming Events
            </h2>
            <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
              View Calendar
            </button>
          </div>
          <div className="space-y-4">
            {upcomingEvents.length > 0 ? upcomingEvents.map((event, index) => (
              <div
                key={index}
                className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Calendar className="w-4 h-4 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">
                    {event.title}
                  </p>
                  <p className="text-xs text-gray-500">
                    {event.date}
                  </p>
                  <div className="flex items-center space-x-1 mt-1">
                    <MapPin className="w-3 h-3 text-gray-400" />
                    <p className="text-xs text-gray-500">
                      {event.location}
                    </p>
                  </div>
                </div>
              </div>
            )) : (
              <div className="text-center py-8">
                <p className="text-gray-500">No upcoming events</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors text-center">
            <DollarSign className="w-6 h-6 text-green-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-900">Process Payment</p>
          </button>
          <button className="p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors text-center">
            <Users className="w-6 h-6 text-blue-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-900">Add Employee</p>
          </button>
          <button className="p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors text-center">
            <Car className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-900">Schedule Maintenance</p>
          </button>
          <button className="p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors text-center">
            <Calendar className="w-6 h-6 text-orange-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-900">Book Travel</p>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExecutiveDashboard;
