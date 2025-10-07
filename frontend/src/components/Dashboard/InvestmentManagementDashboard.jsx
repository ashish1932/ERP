import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  Users,
  TrendingUp,
  AlertTriangle,
  Plus,
  Edit,
  Trash2,
  Eye,
  Send,
  CheckCircle,
  Clock,
  FileText,
  Building2,
  User,
  Bell,
  Calendar,
  Target,
  PieChart
} from 'lucide-react';

const InvestmentManagementDashboard = ({ activeDashboard, activeSection }) => {
  const [activeTab, setActiveTab] = useState('funds');
  const [funds, setFunds] = useState([]);
  const [investors, setInvestors] = useState([]);
  const [commitments, setCommitments] = useState([]);
  const [capitalCalls, setCapitalCalls] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);

  // Mock data for demonstration
  const mockData = {
    funds: [
      {
        id: '1',
        name: 'Tech Growth Fund I',
        description: 'Early stage technology investments',
        currency: 'USD',
        target_commitment: 10000000,
        total_committed: 8500000,
        total_called: 3200000,
        total_paid: 3100000,
        status: 'ACTIVE',
        inception_date: '2023-01-15',
        fund_manager: 'John Smith'
      },
      {
        id: '2',
        name: 'Real Estate Fund II',
        description: 'Commercial real estate investments',
        currency: 'USD',
        target_commitment: 50000000,
        total_committed: 45000000,
        total_called: 15000000,
        total_paid: 14800000,
        status: 'ACTIVE',
        inception_date: '2022-06-01',
        fund_manager: 'Sarah Johnson'
      }
    ],
    investors: [
      {
        id: '1',
        name: 'ABC Capital Partners',
        email: 'contact@abc-capital.com',
        phone: '+1-555-0101',
        status: 'ACTIVE'
      },
      {
        id: '2',
        name: 'XYZ Investment Group',
        email: 'invest@xyz-group.com',
        phone: '+1-555-0202',
        status: 'ACTIVE'
      }
    ],
    commitments: [
      {
        id: '1',
        fund_id: '1',
        investor_id: '1',
        committed_amount: 2000000,
        commitment_date: '2023-02-01',
        status: 'ACTIVE'
      },
      {
        id: '2',
        fund_id: '1',
        investor_id: '2',
        committed_amount: 1500000,
        commitment_date: '2023-02-15',
        status: 'ACTIVE'
      }
    ],
    capitalCalls: [
      {
        id: '1',
        fund_id: '1',
        call_number: 'Call 1',
        total_amount: 1000000,
        description: 'Initial capital call for Q1 investments',
        due_date: '2024-02-15',
        status: 'ISSUED',
        issued_date: '2024-01-15'
      }
    ],
    alerts: [
      {
        id: '1',
        capital_call_allocation_id: '1',
        investor_id: '1',
        alert_type: 'CAPITAL_CALL',
        title: 'Capital Call: Call 1 - Tech Growth Fund I',
        message: 'You have been allocated $500,000 for capital call Call 1 from fund Tech Growth Fund I. Payment due by 2024-02-15.',
        status: 'SENT',
        sent_at: '2024-01-15T10:00:00Z'
      }
    ]
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        // In a real implementation, these would be API calls
        setFunds(mockData.funds);
        setInvestors(mockData.investors);
        setCommitments(mockData.commitments);
        setCapitalCalls(mockData.capitalCalls);
        setAlerts(mockData.alerts);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching investment data:', error);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Set activeTab based on activeSection
  useEffect(() => {
    if (activeSection) {
      switch (activeSection) {
        case 'investment-management':
          setActiveTab('overview');
          break;
        case 'investment-funds':
          setActiveTab('funds');
          break;
        case 'investment-investors':
          setActiveTab('investors');
          break;
        case 'investment-commitments':
          setActiveTab('commitments');
          break;
        case 'investment-capital-calls':
          setActiveTab('capital-calls');
          break;
        case 'investment-alerts':
          setActiveTab('alerts');
          break;
        default:
          setActiveTab('overview');
      }
    } else {
      setActiveTab('overview');
    }
  }, [activeSection]);


  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'ACTIVE':
      case 'COMPLETED':
        return 'bg-green-100 text-green-800';
      case 'ISSUED':
      case 'SENT':
        return 'bg-blue-100 text-blue-800';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'OVERDUE':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6 bg-gray-50 min-h-full flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading investment management...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-full">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Investment Management</h1>
            <p className="text-gray-600 mt-1">Manage investment funds, capital calls, and investor relations</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{funds.length}</p>
              <p className="text-sm text-gray-600">Active Funds</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">{investors.length}</p>
              <p className="text-sm text-gray-600">Investors</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-600">
                {formatCurrency(funds.reduce((sum, fund) => sum + fund.total_committed, 0))}
              </p>
              <p className="text-sm text-gray-600">Total Committed</p>
            </div>
          </div>
        </div>
      </div>


      {/* Overview Dashboard */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Key Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Assets Under Management</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">
                    {formatCurrency(funds.reduce((sum, fund) => sum + fund.total_committed, 0))}
                  </p>
                  <div className="flex items-center space-x-1 mt-2">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    <p className="text-sm font-medium text-green-600">+12.5% YTD</p>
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
                  <p className="text-sm font-medium text-gray-600">Active Investors</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">{investors.length}</p>
                  <div className="flex items-center space-x-1 mt-2">
                    <Users className="w-4 h-4 text-blue-600" />
                    <p className="text-sm font-medium text-blue-600">+2 this month</p>
                  </div>
                </div>
                <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Commitments</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">
                    {formatCurrency(commitments.reduce((sum, commitment) => sum + commitment.committed_amount, 0))}
                  </p>
                  <div className="flex items-center space-x-1 mt-2">
                    <Target className="w-4 h-4 text-purple-600" />
                    <p className="text-sm font-medium text-purple-600">98% funded</p>
                  </div>
                </div>
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <Target className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Alerts</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">{alerts.length}</p>
                  <div className="flex items-center space-x-1 mt-2">
                    <AlertTriangle className="w-4 h-4 text-orange-600" />
                    <p className="text-sm font-medium text-orange-600">3 high priority</p>
                  </div>
                </div>
                <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg flex items-center justify-center">
                  <Bell className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          </div>

          {/* Overview Sections */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Funds Overview */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Funds Performance</h3>
                <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  View All Funds →
                </button>
              </div>
              <div className="space-y-4">
                {funds.slice(0, 3).map((fund) => (
                  <div key={fund.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{fund.name}</p>
                      <p className="text-sm text-gray-600">{formatCurrency(fund.total_committed)} committed</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-green-600">
                        {((fund.total_paid / fund.total_called) * 100).toFixed(1)}% paid
                      </p>
                      <div className="w-20 bg-gray-200 rounded-full h-2 mt-1">
                        <div
                          className="bg-green-600 h-2 rounded-full"
                          style={{ width: `${(fund.total_paid / fund.total_called) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Investors Overview */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Top Investors</h3>
                <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  View All Investors →
                </button>
              </div>
              <div className="space-y-4">
                {investors.slice(0, 3).map((investor) => {
                  const investorCommitments = commitments.filter(c => c.investor_id === investor.id);
                  const totalCommitted = investorCommitments.reduce((sum, c) => sum + c.committed_amount, 0);

                  return (
                    <div key={investor.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">{investor.name}</p>
                        <p className="text-sm text-gray-600">{investorCommitments.length} commitments</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-gray-900">
                          {formatCurrency(totalCommitted)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Capital Calls & Alerts Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Capital Calls Overview */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Recent Capital Calls</h3>
                <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  View All Calls →
                </button>
              </div>
              <div className="space-y-4">
                {capitalCalls.slice(0, 3).map((call) => {
                  const fund = funds.find(f => f.id === call.fund_id);
                  return (
                    <div key={call.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">{call.call_number}</p>
                        <p className="text-sm text-gray-600">{fund?.name || 'Unknown Fund'}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-gray-900">
                          {formatCurrency(call.total_amount)}
                        </p>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(call.status)}`}>
                          {call.status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Alerts Overview */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Active Alerts</h3>
                <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  View All Alerts →
                </button>
              </div>
              <div className="space-y-4">
                {alerts.slice(0, 3).map((alert) => {
                  const investor = investors.find(i => i.id === alert.investor_id);
                  return (
                    <div key={alert.id} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <Bell className="w-4 h-4 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900 text-sm">{alert.title}</p>
                        <p className="text-xs text-gray-600">To: {investor?.name || 'Unknown Investor'}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(alert.sent_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Quick Actions</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
              <button className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:bg-blue-50 hover:border-blue-300 transition-colors">
                <Building2 className="w-8 h-8 text-blue-600 mb-2" />
                <span className="text-sm font-medium text-gray-900">Create Fund</span>
              </button>
              <button className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:bg-green-50 hover:border-green-300 transition-colors">
                <Users className="w-8 h-8 text-green-600 mb-2" />
                <span className="text-sm font-medium text-gray-900">Add Investor</span>
              </button>
              <button className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:bg-purple-50 hover:border-purple-300 transition-colors">
                <Target className="w-8 h-8 text-purple-600 mb-2" />
                <span className="text-sm font-medium text-gray-900">New Commitment</span>
              </button>
              <button className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:bg-orange-50 hover:border-orange-300 transition-colors">
                <Send className="w-8 h-8 text-orange-600 mb-2" />
                <span className="text-sm font-medium text-gray-900">Issue Capital Call</span>
              </button>
              <button className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:bg-red-50 hover:border-red-300 transition-colors">
                <FileText className="w-8 h-8 text-red-600 mb-2" />
                <span className="text-sm font-medium text-gray-900">Generate Report</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Funds Tab */}
      {activeTab === 'funds' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">Investment Funds</h2>
            <button
              onClick={() => {
                setModalType('fund');
                setSelectedItem(null);
                setShowModal(true);
              }}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Add Fund</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {funds.map((fund) => (
              <div key={fund.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">{fund.name}</h3>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(fund.status)}`}>
                    {fund.status}
                  </span>
                </div>

                <p className="text-gray-600 text-sm mb-4">{fund.description}</p>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-gray-600">Target</p>
                    <p className="text-lg font-semibold text-gray-900">{formatCurrency(fund.target_commitment)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Committed</p>
                    <p className="text-lg font-semibold text-green-600">{formatCurrency(fund.total_committed)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Called</p>
                    <p className="text-lg font-semibold text-blue-600">{formatCurrency(fund.total_called)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Paid</p>
                    <p className="text-lg font-semibold text-purple-600">{formatCurrency(fund.total_paid)}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Manager: {fund.fund_manager}</span>
                  <div className="flex space-x-2">
                    <button className="text-blue-600 hover:text-blue-700">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button className="text-gray-600 hover:text-gray-700">
                      <Edit className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Investors Tab */}
      {activeTab === 'investors' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">Investors</h2>
            <button
              onClick={() => {
                setModalType('investor');
                setSelectedItem(null);
                setShowModal(true);
              }}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Add Investor</span>
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {investors.map((investor) => (
                  <tr key={investor.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {investor.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {investor.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {investor.phone}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(investor.status)}`}>
                        {investor.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                      <button className="text-blue-600 hover:text-blue-700">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="text-gray-600 hover:text-gray-700">
                        <Edit className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Commitments Tab */}
      {activeTab === 'commitments' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">Investor Commitments</h2>
            <button
              onClick={() => {
                setModalType('commitment');
                setSelectedItem(null);
                setShowModal(true);
              }}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Add Commitment</span>
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fund</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Investor</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {commitments.map((commitment) => {
                  const fund = funds.find(f => f.id === commitment.fund_id);
                  const investor = investors.find(i => i.id === commitment.investor_id);

                  return (
                    <tr key={commitment.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {fund?.name || 'Unknown Fund'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {investor?.name || 'Unknown Investor'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                        {formatCurrency(commitment.committed_amount)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(commitment.commitment_date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(commitment.status)}`}>
                          {commitment.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                        <button className="text-blue-600 hover:text-blue-700">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button className="text-gray-600 hover:text-gray-700">
                          <Edit className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Capital Calls Tab */}
      {activeTab === 'capital-calls' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">Capital Calls</h2>
            <button
              onClick={() => {
                setModalType('capital-call');
                setSelectedItem(null);
                setShowModal(true);
              }}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Create Capital Call</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {capitalCalls.map((call) => {
              const fund = funds.find(f => f.id === call.fund_id);

              return (
                <div key={call.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{call.call_number}</h3>
                      <p className="text-gray-600">{fund?.name || 'Unknown Fund'}</p>
                    </div>
                    <div className="flex items-center space-x-4">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(call.status)}`}>
                        {call.status}
                      </span>
                      <div className="flex space-x-2">
                        <button className="text-blue-600 hover:text-blue-700">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button className="text-green-600 hover:text-green-700">
                          <Send className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <p className="text-gray-700 mb-4">{call.description}</p>

                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-600">Total Amount</p>
                      <p className="text-xl font-semibold text-gray-900">{formatCurrency(call.total_amount)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Due Date</p>
                      <p className="text-lg font-semibold text-red-600">{new Date(call.due_date).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Issued Date</p>
                      <p className="text-lg font-semibold text-gray-900">
                        {call.issued_date ? new Date(call.issued_date).toLocaleDateString() : 'Not issued'}
                      </p>
                    </div>
                  </div>

                  {call.status === 'ISSUED' && (
                    <div className="border-t pt-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Payment Progress</span>
                        <span className="font-medium">75% paid ($750,000 / $1,000,000)</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                        <div className="bg-green-600 h-2 rounded-full" style={{ width: '75%' }}></div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Alerts Tab */}
      {activeTab === 'alerts' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">Capital Call Alerts</h2>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">{alerts.length} total alerts</span>
              <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                Send Reminder
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {alerts.map((alert) => {
              const investor = investors.find(i => i.id === alert.investor_id);

              return (
                <div key={alert.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <Bell className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{alert.title}</h3>
                        <p className="text-gray-600 text-sm">To: {investor?.name || 'Unknown Investor'}</p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(alert.status)}`}>
                      {alert.status}
                    </span>
                  </div>

                  <p className="text-gray-700 mb-4">{alert.message}</p>

                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>Sent: {new Date(alert.sent_at).toLocaleString()}</span>
                    <div className="flex space-x-2">
                      <button className="text-blue-600 hover:text-blue-700">Mark Read</button>
                      <button className="text-green-600 hover:text-green-700">Acknowledge</button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default InvestmentManagementDashboard;
