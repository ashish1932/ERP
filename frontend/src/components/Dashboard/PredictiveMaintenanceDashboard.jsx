import React, { useState, useEffect } from 'react';
import axios from 'axios';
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
  ChevronRight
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
  Cell
} from 'recharts';
import PredictiveMaintenanceOverview from './PredictiveMaintenanceOverview';

const PredictiveMaintenanceDashboard = ({ activeSection: initialSection, onNavigate }) => {
  const [activeSection, setActiveSection] = useState(initialSection || 'overview');
  const [alertsTab, setAlertsTab] = useState('vehicles'); // 'vehicles' or 'assets'
  const [alerts, setAlerts] = useState([]);
  const [filteredAlerts, setFilteredAlerts] = useState([]);
  const [predictions, setPredictions] = useState({});
  const [modelMetrics, setModelMetrics] = useState([]);
  const [schedulerStatus, setSchedulerStatus] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filtering and search states
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [componentFilter, setComponentFilter] = useState('ALL');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  // Modal states
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [alertForm, setAlertForm] = useState({
    vehicle_name: '',
    component: '',
    severity: 'MEDIUM',
    title: '',
    message: '',
    status: 'ACTIVE'
  });

  // Notification states
  const [notifications, setNotifications] = useState([]);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success'); // 'success', 'error', 'warning', 'info'

  // Model modal states
  const [showModelModal, setShowModelModal] = useState(false);
  const [selectedModel, setSelectedModel] = useState(null);
  const [modelForm, setModelForm] = useState({
    component: '',
    model_name: '',
    accuracy: 0,
    precision: 0,
    recall: 0,
    f1_score: 0
  });

  // Sample data for demonstration
  const sampleAlerts = [
    // Vehicle-related alerts
    {
      _id: '1',
      vehicle_name: 'Toyota Camry (ABC-123)',
      component: 'engine',
      severity: 'HIGH',
      title: 'Engine Maintenance Required Soon',
      message: 'Engine failure predicted within 45 days with 78% probability',
      status: 'ACTIVE',
      created_at: new Date().toISOString(),
      actual_probability: 0.78
    },
    {
      _id: '2',
      vehicle_name: 'Honda Civic (XYZ-456)',
      component: 'brakes',
      severity: 'CRITICAL',
      title: 'Brake System Critical',
      message: 'Brake failure imminent - immediate inspection required',
      status: 'ACTIVE',
      created_at: new Date().toISOString(),
      actual_probability: 0.92
    },
    {
      _id: '3',
      vehicle_name: 'Ford F-150 (DEF-789)',
      component: 'transmission',
      severity: 'MEDIUM',
      title: 'Transmission Service Needed',
      message: 'Transmission fluid change recommended within 30 days',
      status: 'ACTIVE',
      created_at: new Date().toISOString(),
      actual_probability: 0.65
    },
    {
      _id: '4',
      vehicle_name: 'BMW X5 (GHI-012)',
      component: 'tires',
      severity: 'LOW',
      title: 'Tire Rotation Due',
      message: 'Tire rotation recommended based on mileage',
      status: 'ACKNOWLEDGED',
      created_at: new Date().toISOString(),
      actual_probability: 0.45
    },
    // Asset-related alerts
    {
      _id: '5',
      vehicle_name: 'Mercedes S-Class (JKL-345)',
      component: 'battery',
      severity: 'HIGH',
      title: 'Battery Replacement Needed',
      message: 'Battery failure predicted within 60 days with 82% probability',
      status: 'ACTIVE',
      created_at: new Date().toISOString(),
      actual_probability: 0.82
    },
    {
      _id: '6',
      vehicle_name: 'Audi A6 (MNO-678)',
      component: 'electrical',
      severity: 'MEDIUM',
      title: 'Electrical System Check',
      message: 'Alternator showing signs of wear - inspection recommended',
      status: 'ACTIVE',
      created_at: new Date().toISOString(),
      actual_probability: 0.58
    },
    {
      _id: '7',
      vehicle_name: 'Volvo XC90 (PQR-901)',
      component: 'suspension',
      severity: 'HIGH',
      title: 'Suspension Components Worn',
      message: 'Front suspension bushings need replacement',
      status: 'RESOLVED',
      created_at: new Date().toISOString(),
      actual_probability: 0.75
    },
    {
      _id: '8',
      vehicle_name: 'Tesla Model 3 (STU-234)',
      component: 'body',
      severity: 'LOW',
      title: 'Body Panel Inspection',
      message: 'Minor corrosion detected on rear quarter panel',
      status: 'ACTIVE',
      created_at: new Date().toISOString(),
      actual_probability: 0.35
    }
  ];

  const sampleMetrics = [
    {
      _id: '1',
      component: 'engine',
      model_name: 'random_forest',
      accuracy: 0.85,
      precision: 0.82,
      recall: 0.79,
      f1_score: 0.80,
      training_date: new Date().toISOString()
    },
    {
      _id: '2',
      component: 'transmission',
      model_name: 'xgboost',
      accuracy: 0.88,
      precision: 0.85,
      recall: 0.82,
      f1_score: 0.83,
      training_date: new Date().toISOString()
    }
  ];

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 60000); // Update every minute
    return () => clearInterval(interval);
  }, []);

  // Update activeSection when initialSection changes
  useEffect(() => {
    if (initialSection && initialSection !== activeSection) {
      setActiveSection(initialSection);
    }
  }, [initialSection]);

  // Filter alerts based on search and filters
  useEffect(() => {
    let filtered = alerts;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(alert =>
        alert.vehicle_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        alert.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        alert.component.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Severity filter
    if (severityFilter !== 'ALL') {
      filtered = filtered.filter(alert => alert.severity === severityFilter);
    }

    // Status filter
    if (statusFilter !== 'ALL') {
      filtered = filtered.filter(alert => alert.status === statusFilter);
    }

    // Component filter
    if (componentFilter !== 'ALL') {
      filtered = filtered.filter(alert => alert.component === componentFilter);
    }

    // Date range filter
    if (dateRange.start && dateRange.end) {
      const startDate = new Date(dateRange.start);
      const endDate = new Date(dateRange.end);
      filtered = filtered.filter(alert => {
        const alertDate = new Date(alert.created_at);
        return alertDate >= startDate && alertDate <= endDate;
      });
    }

    setFilteredAlerts(filtered);
  }, [alerts, searchTerm, severityFilter, statusFilter, componentFilter, dateRange]);

  // Notification functions
  const showNotification = (message, type = 'success') => {
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 5000); // Auto hide after 5 seconds
  };

  const addNotification = (alert) => {
    const newNotification = {
      id: Date.now(),
      alert,
      timestamp: new Date(),
      read: false
    };
    setNotifications(prev => [newNotification, ...prev].slice(0, 10)); // Keep only 10 recent notifications
  };


  const fetchDashboardData = async () => {
    try {
      // Fetch real data from APIs
      const [alertsResponse, analyticsResponse] = await Promise.all([
        fetch('http://localhost:8000/api/predictive-maintenance/alerts'),
        fetch('http://localhost:8000/api/predictive-maintenance/analytics')
      ]);

      if (alertsResponse.ok) {
        const alertsData = await alertsResponse.json();
        setAlerts(alertsData);
      } else {
        // Fallback to sample data if API fails
        setAlerts(sampleAlerts);
      }

      if (analyticsResponse.ok) {
        const analyticsData = await analyticsResponse.json();
        // Process analytics data
        setSchedulerStatus({
          running: true,
          jobs: ['predictive_analysis', 'alert_check', 'data_refresh'],
          last_prediction_run: new Date().toISOString(),
          prediction_interval_hours: 24,
          analytics: analyticsData
        });
      }

      // Keep sample metrics for now
      setModelMetrics(sampleMetrics);
      setError(null);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      // Fallback to sample data
      setAlerts(sampleAlerts);
      setModelMetrics(sampleMetrics);
      setSchedulerStatus({
        running: true,
        jobs: ['predictive_analysis', 'alert_check', 'data_refresh'],
        last_prediction_run: new Date().toISOString(),
        prediction_interval_hours: 24
      });
      setError('Using demo data - API connection failed.');
    } finally {
      setLoading(false);
    }
  };


  const handleAcknowledgeAlert = async (alertId) => {
    try {
      const response = await fetch(`http://localhost:8000/api/predictive-maintenance/alerts/${alertId}/acknowledge`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ user_id: 'system' })
      });

      if (response.ok) {
        const updatedAlert = alerts.find(alert => alert._id === alertId);
        setAlerts(alerts.map(alert =>
          alert._id === alertId ? { ...alert, status: 'ACKNOWLEDGED' } : alert
        ));
        showNotification(`Alert "${updatedAlert?.title}" acknowledged successfully!`, 'success');
        addNotification({ ...updatedAlert, status: 'ACKNOWLEDGED' });
      } else {
        throw new Error('Failed to acknowledge alert');
      }
    } catch (error) {
      console.error('Error acknowledging alert:', error);
      showNotification('Failed to acknowledge alert. Please try again.', 'error');
    }
  };

  const handleResolveAlert = async (alertId) => {
    try {
      const response = await fetch(`http://localhost:8000/api/predictive-maintenance/alerts/${alertId}/resolve`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ resolution_notes: 'Resolved via dashboard' })
      });

      if (response.ok) {
        const updatedAlert = alerts.find(alert => alert._id === alertId);
        setAlerts(alerts.map(alert =>
          alert._id === alertId ? { ...alert, status: 'RESOLVED' } : alert
        ));
        showNotification(`Alert "${updatedAlert?.title}" resolved successfully!`, 'success');
        addNotification({ ...updatedAlert, status: 'RESOLVED' });
      } else {
        throw new Error('Failed to resolve alert');
      }
    } catch (error) {
      console.error('Error resolving alert:', error);
      showNotification('Failed to resolve alert. Please try again.', 'error');
    }
  };

  const runManualAnalysis = async () => {
    try {
      showNotification('Starting predictive analysis...', 'info');
      const response = await fetch('http://localhost:8000/api/predictive-maintenance/predictions/run', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (response.ok) {
        showNotification('Analysis started successfully! Check back in a few minutes for updated predictions.', 'success');
        fetchDashboardData(); // Refresh data
      } else {
        throw new Error('Failed to start analysis');
      }
    } catch (error) {
      console.error('Error starting analysis:', error);
      showNotification('Failed to start analysis. Please try again.', 'error');
    }
  };

  // Modal handlers
  const openAlertModal = (alert = null) => {
    if (alert) {
      setAlertForm({
        vehicle_name: alert.vehicle_name || '',
        component: alert.component || '',
        severity: alert.severity || 'MEDIUM',
        title: alert.title || '',
        message: alert.message || '',
        status: alert.status || 'ACTIVE'
      });
    } else {
      setAlertForm({
        vehicle_name: '',
        component: '',
        severity: 'MEDIUM',
        title: '',
        message: '',
        status: 'ACTIVE'
      });
    }
    setSelectedAlert(alert);
    setShowAlertModal(true);
  };

  const closeAlertModal = () => {
    setShowAlertModal(false);
    setSelectedAlert(null);
    setAlertForm({
      vehicle_name: '',
      component: '',
      severity: 'MEDIUM',
      title: '',
      message: '',
      status: 'ACTIVE'
    });
  };

  const openViewModal = (alert) => {
    setSelectedAlert(alert);
    setShowViewModal(true);
  };

  const closeViewModal = () => {
    setShowViewModal(false);
    setSelectedAlert(null);
  };

  const handleAlertSubmit = async (e) => {
    e.preventDefault();
    try {
      const method = selectedAlert ? 'PUT' : 'POST';
      const url = selectedAlert
        ? `http://localhost:8000/api/predictive-maintenance/alerts/${selectedAlert._id}`
        : 'http://localhost:8000/api/predictive-maintenance/alerts';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(alertForm)
      });

      if (response.ok) {
        const message = selectedAlert ? 'Alert updated successfully!' : 'Alert created successfully!';
        showNotification(message, 'success');
        closeAlertModal();
        fetchDashboardData(); // Refresh data
        if (!selectedAlert) {
          addNotification(alertForm); // Add notification for new alert
        }
      } else {
        throw new Error('Failed to save alert');
      }
    } catch (error) {
      console.error('Error saving alert:', error);
      showNotification('Failed to save alert. Please try again.', 'error');
    }
  };

  const handleDeleteAlert = async (alertId) => {
    if (!confirm('Are you sure you want to delete this alert?')) return;

    try {
      const response = await fetch(`http://localhost:8000/api/predictive-maintenance/alerts/${alertId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        const deletedAlert = alerts.find(alert => alert._id === alertId);
        showNotification(`Alert "${deletedAlert?.title}" deleted successfully!`, 'success');
        fetchDashboardData(); // Refresh data
      } else {
        throw new Error('Failed to delete alert');
      }
    } catch (error) {
      console.error('Error deleting alert:', error);
      showNotification('Failed to delete alert. Please try again.', 'error');
    }
  };

  // Model modal handlers
  const openModelModal = (model = null) => {
    if (model) {
      setModelForm({
        component: model.component || '',
        model_name: model.model_name || '',
        accuracy: model.accuracy || 0,
        precision: model.precision || 0,
        recall: model.recall || 0,
        f1_score: model.f1_score || 0
      });
    } else {
      setModelForm({
        component: '',
        model_name: '',
        accuracy: 0,
        precision: 0,
        recall: 0,
        f1_score: 0
      });
    }
    setSelectedModel(model);
    setShowModelModal(true);
  };

  const closeModelModal = () => {
    setShowModelModal(false);
    setSelectedModel(null);
    setModelForm({
      component: '',
      model_name: '',
      accuracy: 0,
      precision: 0,
      recall: 0,
      f1_score: 0
    });
  };

  const handleModelSubmit = async (e) => {
    e.preventDefault();
    try {
      const method = selectedModel ? 'PUT' : 'POST';
      const url = selectedModel
        ? `http://localhost:8000/api/predictive-maintenance/models/${selectedModel._id}`
        : 'http://localhost:8000/api/predictive-maintenance/models';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(modelForm)
      });

      if (response.ok) {
        showNotification(selectedModel ? 'Model updated successfully!' : 'Model created successfully!', 'success');
        closeModelModal();
        fetchDashboardData(); // Refresh data
      } else {
        throw new Error('Failed to save model');
      }
    } catch (error) {
      console.error('Error saving model:', error);
      showNotification('Failed to save model. Please try again.', 'error');
    }
  };

  const handleDeleteModel = async (modelId) => {
    if (!confirm('Are you sure you want to delete this model?')) return;

    try {
      const response = await fetch(`http://localhost:8000/api/predictive-maintenance/models/${modelId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        showNotification('Model deleted successfully!', 'success');
        fetchDashboardData(); // Refresh data
      } else {
        throw new Error('Failed to delete model');
      }
    } catch (error) {
      console.error('Error deleting model:', error);
      showNotification('Failed to delete model. Please try again.', 'error');
    }
  };

  const handleRetrainModel = async (modelId) => {
    try {
      showNotification('Starting model retraining...', 'info');
      const response = await fetch(`http://localhost:8000/api/predictive-maintenance/models/${modelId}/retrain`, {
        method: 'POST'
      });

      if (response.ok) {
        showNotification('Model retraining started successfully!', 'success');
      } else {
        throw new Error('Failed to start retraining');
      }
    } catch (error) {
      console.error('Error retraining model:', error);
      showNotification('Failed to start retraining. Please try again.', 'error');
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'CRITICAL': return 'bg-red-100 text-red-800 border-red-200';
      case 'HIGH': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'MEDIUM': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'LOW': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'ACTIVE': return 'bg-red-100 text-red-800';
      case 'ACKNOWLEDGED': return 'bg-yellow-100 text-yellow-800';
      case 'RESOLVED': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Calculate dashboard statistics
  const stats = {
    totalAlerts: alerts.length,
    criticalAlerts: alerts.filter(a => a.severity === 'CRITICAL').length,
    activeAlerts: alerts.filter(a => a.status === 'ACTIVE').length,
    resolvedAlerts: alerts.filter(a => a.status === 'RESOLVED').length
  };

  const renderContent = () => {
    // Prepare chart data
    const severityData = [
      { name: 'Critical', value: stats.criticalAlerts, color: '#EF4444' },
      { name: 'High', value: alerts.filter(a => a.severity === 'HIGH').length, color: '#F97316' },
      { name: 'Medium', value: alerts.filter(a => a.severity === 'MEDIUM').length, color: '#EAB308' },
      { name: 'Low', value: alerts.filter(a => a.severity === 'LOW').length, color: '#3B82F6' }
    ];

    const statusData = [
      { name: 'Active', value: stats.activeAlerts, color: '#F97316' },
      { name: 'Acknowledged', value: alerts.filter(a => a.status === 'ACKNOWLEDGED').length, color: '#EAB308' },
      { name: 'Resolved', value: stats.resolvedAlerts, color: '#10B981' }
    ];

    const componentData = [
      { name: 'Engine', value: alerts.filter(a => a.component === 'engine').length },
      { name: 'Brakes', value: alerts.filter(a => a.component === 'brakes').length },
      { name: 'Transmission', value: alerts.filter(a => a.component === 'transmission').length },
      { name: 'Battery', value: alerts.filter(a => a.component === 'battery').length },
      { name: 'Electrical', value: alerts.filter(a => a.component === 'electrical').length },
      { name: 'Other', value: alerts.filter(a => !['engine', 'brakes', 'transmission', 'battery', 'electrical'].includes(a.component)).length }
    ];

    const recentAlertsData = alerts.slice(0, 7).map((alert, index) => ({
      day: `Day ${index + 1}`,
      alerts: Math.floor(Math.random() * 5) + 1, // Mock trend data
      resolved: Math.floor(Math.random() * 3)
    }));

    // Determine which section to render based on activeSection
    // Handle both direct navigation and sidebar navigation
    const getSectionFromActiveSection = (section) => {
      // Direct navigation
      if (section === 'predictive-maintenance') return 'overview';
      if (section === 'alerts' || section === 'pm-alerts') return 'alerts';
      if (section === 'models' || section === 'pm-models') return 'models';
      if (section === 'data-management' || section === 'pm-data-management') return 'data-management';

      // Sidebar navigation mapping
      if (section === 'dashboard-alerts') return 'alerts';
      if (section.startsWith('api-endpoints-')) return 'models';
      if (section.startsWith('data-management-')) return 'data-management';

      // Default to overview
      return 'overview';
    };

    const currentSection = getSectionFromActiveSection(activeSection);

    switch (currentSection) {
      case 'overview':
        return <PredictiveMaintenanceOverview onNavigate={setActiveSection} />;
      case 'alerts':
      default:
        return renderAlertsSection();
      case 'models':
        return renderModelsSection();
      case 'data-management':
        return renderDataManagementSection();
    }
  };



  const renderAlertsSection = () => {
    const vehicleAlerts = filteredAlerts.filter(alert => alert.component && ['engine', 'transmission', 'brakes', 'tires'].includes(alert.component.toLowerCase()));
    const assetAlerts = filteredAlerts.filter(alert => alert.component && ['battery', 'electrical', 'suspension', 'body'].includes(alert.component.toLowerCase()));
    const currentAlerts = alertsTab === 'vehicles' ? vehicleAlerts : assetAlerts;

    // Chart data for analytics
    const severityData = [
      { name: 'Critical', value: currentAlerts.filter(a => a.severity === 'CRITICAL').length, color: '#EF4444' },
      { name: 'High', value: currentAlerts.filter(a => a.severity === 'HIGH').length, color: '#F97316' },
      { name: 'Medium', value: currentAlerts.filter(a => a.severity === 'MEDIUM').length, color: '#EAB308' },
      { name: 'Low', value: currentAlerts.filter(a => a.severity === 'LOW').length, color: '#3B82F6' }
    ];

    const statusData = [
      { name: 'Active', value: currentAlerts.filter(a => a.status === 'ACTIVE').length, color: '#F97316' },
      { name: 'Acknowledged', value: currentAlerts.filter(a => a.status === 'ACKNOWLEDGED').length, color: '#EAB308' },
      { name: 'Resolved', value: currentAlerts.filter(a => a.status === 'RESOLVED').length, color: '#10B981' }
    ];

    return (
      <div className="space-y-8">
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center">
              <AlertTriangle className="w-8 h-8 mr-3 text-orange-600" />
              Maintenance Alerts Management
            </h2>
            <button
              onClick={() => openAlertModal()}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
            >
              <AlertTriangle className="w-4 h-4" />
              <span>Add Alert</span>
            </button>
          </div>

          {/* Analytics Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Alert Severity Distribution</h3>
              <ResponsiveContainer width="100%" height={250}>
                <RechartsPieChart>
                  <Pie
                    data={severityData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {severityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Legend />
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Alert Status Overview</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={statusData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Bar dataKey="value" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            {/* Alert Type Tabs */}
            <div className="mb-6">
              <nav className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
                <button
                  onClick={() => setAlertsTab('vehicles')}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                    alertsTab === 'vehicles'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-800 hover:bg-gray-200'
                  }`}
                >
                  <Car className="w-4 h-4" />
                  <span>Vehicles ({vehicleAlerts.length})</span>
                </button>
                <button
                  onClick={() => setAlertsTab('assets')}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                    alertsTab === 'assets'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-800 hover:bg-gray-200'
                  }`}
                >
                  <Wrench className="w-4 h-4" />
                  <span>Assets ({assetAlerts.length})</span>
                </button>
              </nav>
            </div>

            {/* Advanced Filtering */}
            <div className="mb-6 space-y-4">
              <div className="flex flex-wrap gap-4">
                {/* Search */}
                <div className="flex-1 min-w-64">
                  <input
                    type="text"
                    placeholder="Search alerts..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Severity Filter */}
                <select
                  value={severityFilter}
                  onChange={(e) => setSeverityFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="ALL">All Severities</option>
                  <option value="CRITICAL">Critical</option>
                  <option value="HIGH">High</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="LOW">Low</option>
                </select>

                {/* Status Filter */}
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="ACTIVE">Active</option>
                  <option value="ACKNOWLEDGED">Acknowledged</option>
                  <option value="RESOLVED">Resolved</option>
                </select>

                {/* Component Filter */}
                <select
                  value={componentFilter}
                  onChange={(e) => setComponentFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="ALL">All Components</option>
                  <option value="engine">Engine</option>
                  <option value="transmission">Transmission</option>
                  <option value="brakes">Brakes</option>
                  <option value="tires">Tires</option>
                  <option value="battery">Battery</option>
                  <option value="electrical">Electrical</option>
                  <option value="suspension">Suspension</option>
                  <option value="body">Body</option>
                </select>
              </div>

              {/* Date Range Filter */}
              <div className="flex gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={dateRange.start}
                    onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
                    className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                  <input
                    type="date"
                    value={dateRange.end}
                    onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
                    className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    onClick={() => {
                      setSearchTerm('');
                      setSeverityFilter('ALL');
                      setStatusFilter('ALL');
                      setComponentFilter('ALL');
                      setDateRange({ start: '', end: '' });
                    }}
                    className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600"
                  >
                    Clear Filters
                  </button>
                </div>
              </div>
            </div>

            {/* Alerts Table */}
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Asset ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vehicle Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Alert Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Severity</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentAlerts.length > 0 ? (
                    currentAlerts.map((alert, index) => (
                      <tr key={alert._id || `alert-${index}`} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {(alert._id || alert.id || 'N/A').substring(0, 8)}...
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {alert.vehicle_name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {alert.component}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getSeverityColor(alert.severity)}`}>
                            {alert.severity}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(alert.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(alert.status)}`}>
                            {alert.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => openViewModal(alert)}
                              className="text-blue-600 hover:text-blue-900"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => openAlertModal(alert)}
                              className="text-indigo-600 hover:text-indigo-900"
                            >
                              <Settings className="w-4 h-4" />
                            </button>
                            {alert.status === 'ACTIVE' && (
                              <>
                                <button
                                  onClick={() => handleAcknowledgeAlert(alert._id || alert.id)}
                                  className="text-yellow-600 hover:text-yellow-900"
                                  title="Acknowledge"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleResolveAlert(alert._id || alert.id)}
                                  className="text-green-600 hover:text-green-900"
                                  title="Resolve"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </button>
                              </>
                            )}
                            <button
                              onClick={() => handleDeleteAlert(alert._id || alert.id)}
                              className="text-red-600 hover:text-red-900"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr key="no-alerts">
                      <td colSpan="7" className="px-6 py-12 text-center">
                        <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-800 mb-2">No Alerts Found</h3>
                        <p className="text-gray-600">
                          {alertsTab === 'vehicles'
                            ? 'No vehicle maintenance alerts at this time.'
                            : 'No asset maintenance alerts at this time.'
                          }
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Alert Modal */}
        {showAlertModal && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  {selectedAlert ? 'Edit Alert' : 'Create New Alert'}
                </h3>
                <form onSubmit={handleAlertSubmit}>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Vehicle/Asset Name</label>
                      <input
                        type="text"
                        value={alertForm.vehicle_name}
                        onChange={(e) => setAlertForm({...alertForm, vehicle_name: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Component</label>
                      <select
                        value={alertForm.component}
                        onChange={(e) => setAlertForm({...alertForm, component: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        required
                      >
                        <option value="">Select Component</option>
                        <option value="engine">Engine</option>
                        <option value="transmission">Transmission</option>
                        <option value="brakes">Brakes</option>
                        <option value="tires">Tires</option>
                        <option value="battery">Battery</option>
                        <option value="electrical">Electrical</option>
                        <option value="suspension">Suspension</option>
                        <option value="body">Body</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Severity</label>
                      <select
                        value={alertForm.severity}
                        onChange={(e) => setAlertForm({...alertForm, severity: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                        <option value="CRITICAL">Critical</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Title</label>
                      <input
                        type="text"
                        value={alertForm.title}
                        onChange={(e) => setAlertForm({...alertForm, title: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Message</label>
                      <textarea
                        value={alertForm.message}
                        onChange={(e) => setAlertForm({...alertForm, message: e.target.value})}
                        rows={3}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Status</label>
                      <select
                        value={alertForm.status}
                        onChange={(e) => setAlertForm({...alertForm, status: e.target.value})}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="ACTIVE">Active</option>
                        <option value="ACKNOWLEDGED">Acknowledged</option>
                        <option value="RESOLVED">Resolved</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-end space-x-3 mt-6">
                    <button
                      type="button"
                      onClick={closeAlertModal}
                      className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700"
                    >
                      {selectedAlert ? 'Update' : 'Create'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* View Alert Modal */}
        {showViewModal && selectedAlert && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Alert Details</h3>
                <div className="space-y-3">
                  <div>
                    <span className="font-medium text-gray-700">ID:</span>
                    <p className="text-sm text-gray-600">{selectedAlert._id}</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Vehicle/Asset:</span>
                    <p className="text-sm text-gray-600">{selectedAlert.vehicle_name}</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Component:</span>
                    <p className="text-sm text-gray-600">{selectedAlert.component}</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Severity:</span>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ml-2 ${getSeverityColor(selectedAlert.severity)}`}>
                      {selectedAlert.severity}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Status:</span>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ml-2 ${getStatusColor(selectedAlert.status)}`}>
                      {selectedAlert.status}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Title:</span>
                    <p className="text-sm text-gray-600">{selectedAlert.title}</p>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Message:</span>
                    <p className="text-sm text-gray-600">{selectedAlert.message}</p>
                  </div>
                  {selectedAlert.actual_probability && (
                    <div>
                      <span className="font-medium text-gray-700">Probability:</span>
                      <p className="text-sm text-gray-600">{(selectedAlert.actual_probability * 100).toFixed(1)}%</p>
                    </div>
                  )}
                  <div>
                    <span className="font-medium text-gray-700">Created:</span>
                    <p className="text-sm text-gray-600">{new Date(selectedAlert.created_at).toLocaleString()}</p>
                  </div>
                </div>
                <div className="flex justify-end mt-6">
                  <button
                    onClick={closeViewModal}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const handleTrainModel = async (component, algorithm = 'random_forest') => {
    try {
      showNotification(`Starting training for ${component} model...`, 'info');
      const response = await fetch('http://localhost:8000/api/predictive-maintenance/models/train', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          component,
          algorithm,
          hyperparameters: {}
        })
      });

      if (response.ok) {
        const result = await response.json();
        showNotification(`Model training completed for ${component}! Accuracy: ${(result.metrics?.accuracy * 100).toFixed(1)}%`, 'success');
        fetchDashboardData(); // Refresh data
      } else {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Failed to train model');
      }
    } catch (error) {
      console.error('Error training model:', error);
      showNotification(`Failed to train model: ${error.message}`, 'error');
    }
  };

  const handleUploadModel = async (component, file) => {
    try {
      showNotification(`Uploading model for ${component}...`, 'info');

      const formData = new FormData();
      formData.append('file', file);
      formData.append('component', component);

      const response = await fetch('http://localhost:8000/api/predictive-maintenance/models/upload', {
        method: 'POST',
        body: formData
      });

      if (response.ok) {
        const result = await response.json();
        showNotification(`Model uploaded successfully for ${component}!`, 'success');
        fetchDashboardData(); // Refresh data
      } else {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Failed to upload model');
      }
    } catch (error) {
      console.error('Error uploading model:', error);
      showNotification(`Failed to upload model: ${error.message}`, 'error');
    }
  };

  const handleValidateModel = async (component) => {
    try {
      showNotification(`Validating ${component} model...`, 'info');
      const response = await fetch(`http://localhost:8000/api/predictive-maintenance/models/${component}/validate`, {
        method: 'POST'
      });

      if (response.ok) {
        const result = await response.json();
        showNotification(`Model validation completed! Accuracy: ${(result.accuracy * 100).toFixed(1)}%`, 'success');
      } else {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Failed to validate model');
      }
    } catch (error) {
      console.error('Error validating model:', error);
      showNotification(`Failed to validate model: ${error.message}`, 'error');
    }
  };

  const handleDeployModel = async (component) => {
    try {
      showNotification(`Deploying ${component} model...`, 'info');
      const response = await fetch(`http://localhost:8000/api/predictive-maintenance/models/${component}/deploy`, {
        method: 'POST'
      });

      if (response.ok) {
        const result = await response.json();
        showNotification(`Model deployed successfully for ${component}!`, 'success');
        fetchDashboardData(); // Refresh data
      } else {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Failed to deploy model');
      }
    } catch (error) {
      console.error('Error deploying model:', error);
      showNotification(`Failed to deploy model: ${error.message}`, 'error');
    }
  };



  const renderModelsSection = () => {
    return (
      <div className="space-y-8">
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center">
              <Cpu className="w-8 h-8 mr-3 text-purple-600" />
              Model Performance Overview
            </h2>
            <button
              onClick={() => handleTrainModel('engine')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
            >
              <Cpu className="w-4 h-4" />
              <span>Train New Model</span>
            </button>
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {modelMetrics.map((metric) => (
                <div key={metric._id} className="p-4 border rounded-lg bg-white shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium text-gray-800 capitalize">{metric.component} Model</h3>
                    <button
                      onClick={() => handleDeleteModel(metric.component)}
                      className="text-red-500 hover:text-red-700"
                      title="Delete Model"
                    >
                      <XCircle className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Accuracy:</span>
                      <span className="text-sm font-medium text-green-600">
                        {(metric.accuracy * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Precision:</span>
                      <span className="text-sm font-medium">
                        {(metric.precision * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Recall:</span>
                      <span className="text-sm font-medium">
                        {(metric.recall * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">F1 Score:</span>
                      <span className="text-sm font-medium">
                        {(metric.f1_score * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t">
                    <p className="text-xs text-gray-500">
                      Model: {metric.model_name}
                    </p>
                    <p className="text-xs text-gray-500">
                      Last trained: {new Date(metric.training_date).toLocaleDateString()}
                    </p>
                    <div className="mt-2 flex gap-2">
                      <button
                        onClick={() => handleRetrainModel(metric.component)}
                        className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200"
                      >
                        Retrain
                      </button>
                      <button
                        onClick={() => handleTrainModel(metric.component, 'xgboost')}
                        className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                      >
                        XGBoost
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <h3 className="font-medium text-gray-800 mb-2">Model Training & Management</h3>
              <p className="text-sm text-gray-600 mb-4">Train new models, update existing ones, and monitor performance</p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <button
                  onClick={() => handleTrainModel('engine')}
                  className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex flex-col items-center space-y-2"
                >
                  <Cpu className="w-6 h-6" />
                  <span className="text-sm font-medium">Train Engine Model</span>
                </button>
                <button
                  onClick={() => handleTrainModel('transmission')}
                  className="px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 flex flex-col items-center space-y-2"
                >
                  <Settings className="w-6 h-6" />
                  <span className="text-sm font-medium">Train Transmission</span>
                </button>
                <button
                  onClick={() => handleTrainModel('brakes')}
                  className="px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 flex flex-col items-center space-y-2"
                >
                  <AlertTriangle className="w-6 h-6" />
                  <span className="text-sm font-medium">Train Brakes</span>
                </button>
                <button
                  onClick={() => handleTrainModel('battery')}
                  className="px-4 py-3 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 flex flex-col items-center space-y-2"
                >
                  <Zap className="w-6 h-6" />
                  <span className="text-sm font-medium">Train Battery</span>
                </button>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <h3 className="font-medium text-gray-800 mb-2">Model Upload & Deployment</h3>
              <p className="text-sm text-gray-600 mb-4">Upload pre-trained models and manage deployment</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Upload Model</label>
                  <input
                    type="file"
                    accept=".pkl,.joblib,.h5,.onnx"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        // For demo, we'll use engine as default component
                        handleUploadModel('engine', file);
                      }
                    }}
                    className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
                </div>
                <button
                  onClick={() => handleValidateModel('engine')}
                  className="px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex flex-col items-center space-y-2"
                >
                  <TestTube className="w-6 h-6" />
                  <span className="text-sm font-medium">Validate Models</span>
                </button>
                <button
                  onClick={() => handleDeployModel('engine')}
                  className="px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex flex-col items-center space-y-2"
                >
                  <Upload className="w-6 h-6" />
                  <span className="text-sm font-medium">Deploy Models</span>
                </button>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <h3 className="font-medium text-gray-800 mb-2">Model Version Control</h3>
              <p className="text-sm text-gray-600 mb-4">Track model versions and performance history</p>
              <div className="space-y-3">
                {modelMetrics.map((metric, index) => (
                  <div key={metric._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-xs font-bold text-blue-600">{index + 1}</span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 capitalize">{metric.component} v{metric.version}</p>
                        <p className="text-sm text-gray-600">{metric.algorithm} - {(metric.accuracy * 100).toFixed(1)}% accuracy</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        metric.deployed ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {metric.deployed ? 'Deployed' : 'Trained'}
                      </span>
                      <button
                        onClick={() => handleRetrainModel(metric.component)}
                        className="text-blue-600 hover:text-blue-800"
                        title="Retrain"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
                {modelMetrics.length === 0 && (
                  <p className="text-gray-500 text-center py-4">No model versions available</p>
                )}
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <h3 className="font-medium text-gray-800 mb-2">Model Performance Analytics</h3>
              <p className="text-sm text-gray-600 mb-4">Monitor model performance and prediction accuracy over time</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {modelMetrics.length > 0 ? (modelMetrics.reduce((acc, m) => acc + m.accuracy, 0) / modelMetrics.length * 100).toFixed(1) : 0}%
                  </div>
                  <div className="text-sm text-gray-600">Average Accuracy</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {modelMetrics.length}
                  </div>
                  <div className="text-sm text-gray-600">Active Models</div>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">
                    {modelMetrics.length > 0 ? Math.max(...modelMetrics.map(m => m.f1_score)) * 100 : 0}%
                  </div>
                  <div className="text-sm text-gray-600">Best F1 Score</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const handleImportData = async (dataType, file) => {
    if (!file) {
      // Open file picker
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.csv,.xlsx,.json';
      input.onchange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
          handleImportData(dataType, selectedFile);
        }
      };
      input.click();
      return;
    }

    showNotification(`Importing ${dataType} data...`, 'info');
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('data_type', dataType);

      const response = await fetch('http://localhost:8000/api/predictive-maintenance/import-csv', {
        method: 'POST',
        body: formData
      });

      if (response.ok) {
        const result = await response.json();
        showNotification(`${dataType} data imported successfully! ${result.records_imported || 0} records processed.`, 'success');
        fetchDashboardData(); // Refresh data
      } else {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Failed to import data');
      }
    } catch (error) {
      console.error('Error importing data:', error);
      showNotification(`Failed to import ${dataType} data: ${error.message}`, 'error');
    }
  };

  const handleExportData = async (format) => {
    showNotification(`Exporting data to ${format.toUpperCase()}...`, 'info');
    try {
      const response = await fetch(`http://localhost:8000/api/predictive-maintenance/export-${format}`, {
        method: 'GET'
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `predictive_maintenance_data.${format}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        showNotification(`Data exported to ${format.toUpperCase()} successfully!`, 'success');
      } else {
        throw new Error('Failed to export data');
      }
    } catch (error) {
      console.error('Error exporting data:', error);
      showNotification('Failed to export data. Please try again.', 'error');
    }
  };

  const handleGenerateSampleData = async (dataType) => {
    showNotification(`Generating ${dataType}...`, 'info');
    try {
      const response = await fetch('http://localhost:8000/api/predictive-maintenance/generate-sample-data', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ data_type: dataType })
      });

      if (response.ok) {
        const result = await response.json();
        showNotification(`${dataType} generated successfully! ${result.records_generated || 0} records created.`, 'success');
        fetchDashboardData(); // Refresh data
      } else {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Failed to generate sample data');
      }
    } catch (error) {
      console.error('Error generating sample data:', error);
      showNotification('Failed to generate sample data.', 'error');
    }
  };

  const handlePreprocessData = async (operations) => {
    showNotification('Preprocessing data...', 'info');
    try {
      const response = await fetch('http://localhost:8000/api/predictive-maintenance/data/preprocess', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          data_type: 'maintenance',
          operations: operations
        })
      });

      if (response.ok) {
        const result = await response.json();
        showNotification(`Data preprocessing completed! ${result.records_processed} records processed.`, 'success');
      } else {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Failed to preprocess data');
      }
    } catch (error) {
      console.error('Error preprocessing data:', error);
      showNotification('Failed to preprocess data.', 'error');
    }
  };

  const handleValidateData = async () => {
    showNotification('Validating data quality...', 'info');
    try {
      const response = await fetch('http://localhost:8000/api/predictive-maintenance/data/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ data_type: 'maintenance' })
      });

      if (response.ok) {
        const result = await response.json();
        const qualityMessage = `Data validation completed! Quality score: ${result.quality_score.toFixed(1)}% (${result.valid_records}/${result.total_records} valid records)`;
        showNotification(qualityMessage, result.quality_score > 80 ? 'success' : 'warning');
      } else {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Failed to validate data');
      }
    } catch (error) {
      console.error('Error validating data:', error);
      showNotification('Failed to validate data.', 'error');
    }
  };

  const handleViewDataCharts = async () => {
    showNotification('Loading data visualization...', 'info');
    try {
      const response = await fetch('http://localhost:8000/api/predictive-maintenance/data/visualization?data_type=maintenance');

      if (response.ok) {
        const data = await response.json();
        showNotification('Data visualization loaded! Check charts below.', 'success');
        // In a real implementation, this would update chart data
        console.log('Visualization data:', data);
      } else {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Failed to load visualization');
      }
    } catch (error) {
      console.error('Error loading visualization:', error);
      showNotification('Failed to load data visualization.', 'error');
    }
  };

  const renderDataManagementSection = () => {
    return (
      <div className="space-y-8">
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center">
              <Database className="w-8 h-8 mr-3 text-green-600" />
              Maintenance Data Insights
            </h2>
            <div className="flex gap-2">
              <button
                onClick={() => handleExportData('csv')}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center space-x-2"
              >
                <Download className="w-4 h-4" />
                <span>Export CSV</span>
              </button>
              <button
                onClick={() => handleExportData('json')}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center space-x-2"
              >
                <Download className="w-4 h-4" />
                <span>Export JSON</span>
              </button>
            </div>
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <h3 className="font-medium text-gray-800 mb-2 flex items-center">
                  <Upload className="w-5 h-5 mr-2 text-blue-600" />
                  Import Data
                </h3>
                <p className="text-sm text-gray-600 mb-4">Upload CSV files with sensor readings and maintenance records</p>
                <div className="space-y-3">
                  <button
                    onClick={() => handleImportData('maintenance')}
                    className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center justify-center space-x-2"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Upload Maintenance Data</span>
                  </button>
                  <button
                    onClick={() => handleImportData('sensor')}
                    className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center justify-center space-x-2"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Upload Sensor Data</span>
                  </button>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <h3 className="font-medium text-gray-800 mb-2 flex items-center">
                  <BarChart3 className="w-5 h-5 mr-2 text-purple-600" />
                  Data Visualization
                </h3>
                <p className="text-sm text-gray-600 mb-4">Visualize and analyze your maintenance data</p>
                <div className="space-y-3">
                  <button
                    onClick={handleViewDataCharts}
                    className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center justify-center space-x-2"
                  >
                    <BarChart3 className="w-4 h-4" />
                    <span>View Data Charts</span>
                  </button>
                  <button className="w-full px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center justify-center space-x-2">
                    <LineChart className="w-4 h-4" />
                    <span>Trend Analysis</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <h3 className="font-medium text-gray-800 mb-2 flex items-center">
                <Database className="w-5 h-5 mr-2 text-blue-600" />
                Data Management Tools
              </h3>
              <p className="text-sm text-gray-600 mb-4">Manage and maintain your predictive maintenance datasets</p>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <button
                  onClick={() => showNotification('View Records functionality coming soon!', 'info')}
                  className="px-4 py-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 flex flex-col items-center space-y-2"
                >
                  <Database className="w-6 h-6" />
                  <span className="text-sm font-medium">View Records</span>
                  <span className="text-xs text-gray-500">Browse data</span>
                </button>
                <button
                  onClick={() => handlePreprocessData(['remove_duplicates'])}
                  className="px-4 py-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 flex flex-col items-center space-y-2"
                >
                  <RefreshCw className="w-6 h-6" />
                  <span className="text-sm font-medium">Clean Data</span>
                  <span className="text-xs text-gray-500">Remove duplicates</span>
                </button>
                <button
                  onClick={handleValidateData}
                  className="px-4 py-3 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 flex flex-col items-center space-y-2"
                >
                  <BarChart3 className="w-6 h-6" />
                  <span className="text-sm font-medium">Analyze Data</span>
                  <span className="text-xs text-gray-500">Statistics</span>
                </button>
                <button
                  onClick={() => handlePreprocessData(['fill_missing', 'normalize'])}
                  className="px-4 py-3 bg-orange-50 text-orange-700 rounded-lg hover:bg-orange-100 flex flex-col items-center space-y-2"
                >
                  <Settings className="w-6 h-6" />
                  <span className="text-sm font-medium">Preprocess</span>
                  <span className="text-xs text-gray-500">Normalize data</span>
                </button>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <h3 className="font-medium text-gray-800 mb-2 flex items-center">
                <TestTube className="w-5 h-5 mr-2 text-orange-600" />
                Generate Sample Data
              </h3>
              <p className="text-sm text-gray-600 mb-4">Create synthetic data for testing and development</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  onClick={() => handleGenerateSampleData('Maintenance Data')}
                  className="px-4 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 flex flex-col items-center space-y-2"
                >
                  <Wrench className="w-5 h-5" />
                  <span className="text-sm font-medium">Maintenance Data</span>
                  <span className="text-xs">Repair records</span>
                </button>
                <button
                  onClick={() => handleGenerateSampleData('Sensor Data')}
                  className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex flex-col items-center space-y-2"
                >
                  <Activity className="w-5 h-5" />
                  <span className="text-sm font-medium">Sensor Data</span>
                  <span className="text-xs">IoT readings</span>
                </button>
                <button
                  onClick={() => handleGenerateSampleData('Alert Data')}
                  className="px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 flex flex-col items-center space-y-2"
                >
                  <AlertTriangle className="w-5 h-5" />
                  <span className="text-sm font-medium">Alert Data</span>
                  <span className="text-xs">Prediction alerts</span>
                </button>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <h3 className="font-medium text-gray-800 mb-2 flex items-center">
                <PieChart className="w-5 h-5 mr-2 text-indigo-600" />
                Data Quality Metrics
              </h3>
              <p className="text-sm text-gray-600 mb-4">Monitor the quality and completeness of your datasets</p>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">98.5%</div>
                  <div className="text-sm text-gray-600">Data Completeness</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">1,247</div>
                  <div className="text-sm text-gray-600">Total Records</div>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">95.2%</div>
                  <div className="text-sm text-gray-600">Data Accuracy</div>
                </div>
                <div className="text-center p-4 bg-orange-50 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">2.1%</div>
                  <div className="text-sm text-gray-600">Duplicate Rate</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6 bg-white min-h-full flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">Loading predictive maintenance data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 space-y-6 bg-white min-h-full flex items-center justify-center">
        <div className="text-center">
          <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Error Loading Data</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchDashboardData}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Section navigation for submenu items
  const sectionNavigation = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'alerts', label: 'Alerts', icon: AlertTriangle },
    { id: 'models', label: 'Models', icon: Cpu },
    { id: 'data-management', label: 'Data Management', icon: Database }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-gray-600">
              <ChevronRight className="w-4 h-4" />
              <span className="text-sm">Predictive Maintenance</span>
            </div>
            <div>
              <p className="text-sm text-gray-600">AI-powered vehicle maintenance prediction</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={fetchDashboardData}
              className="p-2 text-gray-600 hover:text-gray-800"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Section Navigation */}
        <div className="mt-4">
          <nav className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
            {sectionNavigation.map((section) => {
              const Icon = section.icon;
              const isActive = activeSection === section.id;

              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-800 hover:bg-gray-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{section.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Content Area */}
      <div className="p-6">
        {renderContent()}
      </div>

      {/* Toast Notification */}
      {showToast && (
        <div className="fixed bottom-4 right-4 z-50">
          <div className={`px-4 py-3 rounded-lg shadow-lg text-white ${
            toastType === 'success' ? 'bg-green-500' :
            toastType === 'error' ? 'bg-red-500' :
            toastType === 'warning' ? 'bg-yellow-500' : 'bg-blue-500'
          }`}>
            <div className="flex items-center space-x-2">
              {toastType === 'success' && <CheckCircle className="w-5 h-5" />}
              {toastType === 'error' && <XCircle className="w-5 h-5" />}
              {toastType === 'warning' && <AlertTriangle className="w-5 h-5" />}
              {toastType === 'info' && <Info className="w-5 h-5" />}
              <span>{toastMessage}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PredictiveMaintenanceDashboard;
