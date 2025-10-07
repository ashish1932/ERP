import React, { useState, useEffect } from 'react';
import {
  Home,
  Wrench,
  ShoppingCart,
  Users,
  ChefHat,
  Car,
  MapPin,
  Calendar,
  CheckCircle,
  AlertCircle,
  Plus,
  Eye,
  Edit,
  Trash2,
  DollarSign,
  ClipboardList,
  Settings,
  BarChart3,
  ShoppingBag,
  UserCheck,
  Bell,
  AlertTriangle,
  ChevronDown,
  X,
  Save
} from 'lucide-react';

const MuscatHouseDashboard = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [showNewExpenditure, setShowNewExpenditure] = useState(false);
  const [showNewTask, setShowNewTask] = useState(false);
  const [showStaffReview, setShowStaffReview] = useState(false);
  const [showAddItem, setShowAddItem] = useState(false);
  const [showNewRequest, setShowNewRequest] = useState(false);
  const [dailyTasks, setDailyTasks] = useState([]);
  const [expenditures, setExpenditures] = useState([]);
  const [staffSupervision, setStaffSupervision] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tasksRes, expendituresRes, staffRes, inventoryRes, maintenanceRes] = await Promise.all([
          fetch('http://localhost:8000/api/daily-tasks'),
          fetch('http://localhost:8000/api/spv-expenditures'),
          fetch('http://localhost:8000/api/abroad-staff'),
          fetch('http://localhost:8000/api/inventory'),
          fetch('http://localhost:8000/api/maintenance-requests')
        ]);

        const tasksData = await tasksRes.json();
        const expendituresData = await expendituresRes.json();
        const staffData = await staffRes.json();
        const inventoryData = await inventoryRes.json();
        const maintenanceData = await maintenanceRes.json();

        setDailyTasks(tasksData);
        setExpenditures(expendituresData);
        setStaffSupervision(staffData.filter(staff => staff.location === 'Muscat'));
        setInventory(inventoryData);
        setMaintenance(maintenanceData);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Form states
  const [newTask, setNewTask] = useState({
    title: '',
    assignedTo: '',
    priority: 'Medium',
    dueTime: '',
    category: 'General'
  });

  const [newExpenditure, setNewExpenditure] = useState({
    category: '',
    amount: '',
    description: '',
    urgency: 'Normal',
    preAuthorized: false
  });

  const [staffReview, setStaffReview] = useState({
    staffName: '',
    performance: 'Good',
    notes: '',
    reviewDate: new Date().toISOString().split('T')[0]
  });

  const [editingExpenditure, setEditingExpenditure] = useState(null);
  const [viewingExpenditure, setViewingExpenditure] = useState(null);
  const [viewingStaff, setViewingStaff] = useState(null);
  const [editingStaff, setEditingStaff] = useState(null);
  const [schedulingStaff, setSchedulingStaff] = useState(null);

  const [newItem, setNewItem] = useState({
    name: '',
    category: 'Kitchen Supplies',
    quantity: '',
    unit: 'pieces',
    supplier: '',
    cost: ''
  });

  const [newRequest, setNewRequest] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    estimatedCost: '',
    dueDate: '',
    category: 'Other',
    urgency: 'Normal'
  });

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Home },
    { id: 'tasks', label: 'Daily Tasks', icon: ClipboardList },
    { id: 'expenditures', label: 'Expenditures', icon: DollarSign },
    { id: 'staff', label: 'Staff Supervision', icon: Users },
    { id: 'inventory', label: 'Inventory', icon: ShoppingBag },
    { id: 'maintenance', label: 'Maintenance', icon: Wrench },
    { id: 'reports', label: 'Reports', icon: BarChart3 }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'Approved':
        return 'bg-green-100 text-green-800';
      case 'Pending Approval':
        return 'bg-yellow-100 text-yellow-800';
      case 'Rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'High':
        return 'bg-red-100 text-red-800';
      case 'Medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'Normal':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Handler functions
  const handleNewTask = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:8000/api/daily-tasks/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTask.title,
          assignedTo: newTask.assignedTo,
          priority: newTask.priority,
          status: 'Pending',
          dueTime: newTask.dueTime,
          category: newTask.category,
          completed: false
        }),
      });
      if (response.ok) {
        const addedTask = await response.json();
        setDailyTasks(prev => [...prev, addedTask]);
        setShowNewTask(false);
        setNewTask({
          title: '',
          assignedTo: '',
          priority: 'Medium',
          dueTime: '',
          category: 'General'
        });
      }
    } catch (error) {
      console.error('Error adding task:', error);
    }
  };

  const handleNewExpenditure = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:8000/api/spv-expenditures/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: newExpenditure.category,
          amount: newExpenditure.amount,
          date: new Date().toISOString().split('T')[0],
          status: 'Pending Approval',
          description: newExpenditure.description,
          approvedBy: null,
          urgency: newExpenditure.urgency,
          preAuthorized: newExpenditure.preAuthorized,
          spv: 'Muscat Operations',
          property: 'Muscat Villa',
          frequency: 'One-time'
        }),
      });
      if (response.ok) {
        const addedExp = await response.json();
        setExpenditures(prev => [...prev, addedExp]);
        setShowNewExpenditure(false);
        setNewExpenditure({
          category: '',
          amount: '',
          description: '',
          urgency: 'Normal',
          preAuthorized: false
        });
      }
    } catch (error) {
      console.error('Error adding expenditure:', error);
    }
  };

  const handleStaffReview = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:8000/api/abroad-staff/performance-review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          staffName: staffReview.staffName,
          performance: staffReview.performance,
          lastReview: staffReview.reviewDate
        }),
      });
      if (response.ok) {
        const updatedStaff = await response.json();
        setStaffSupervision(staffSupervision.map(staff => staff.name === updatedStaff.name ? updatedStaff : staff));
        setShowStaffReview(false);
        setStaffReview({
          staffName: '',
          performance: 'Good',
          notes: '',
          reviewDate: new Date().toISOString().split('T')[0]
        });
      } else {
        console.error('Failed to submit review:', response.status, response.statusText);
        alert('Failed to submit review. Please try again.');
      }
    } catch (error) {
      console.error('Error updating staff:', error);
      alert('Error submitting review. Please check your connection and try again.');
    }
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    try {
      // Map simple form fields to backend expected format
      const itemData = {
        name: newItem.name,
        category: newItem.category,
        quantity: parseFloat(newItem.quantity) || 0,
        minQuantity: 0, // Default value
        maxQuantity: 100, // Default value
        location: 'Muscat',
        supplier: newItem.supplier,
        partNumber: '', // Default empty
        unitCost: parseFloat(newItem.cost) || 0,
        totalValue: (parseFloat(newItem.quantity) || 0) * (parseFloat(newItem.cost) || 0),
        status: 'In Stock', // Default status
        notes: '', // Default empty
        lastRestocked: new Date().toISOString().split('T')[0],
      };
      const response = await fetch('http://localhost:8000/api/inventory/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(itemData),
      });
      if (response.ok) {
        const addedItem = await response.json();
        setInventory(prev => [...prev, addedItem]);
        setShowAddItem(false);
        setNewItem({
          name: '',
          category: 'Kitchen Supplies',
          quantity: '',
          unit: 'pieces',
          supplier: '',
          cost: ''
        });
      } else {
        console.error('API Error Response:', response.status, response.statusText);
        const errorText = await response.text();
        console.error('Error details:', errorText);
        alert('Error adding item: ' + errorText);
      }
    } catch (error) {
      console.error('Error adding item:', error);
      alert('Network error: ' + error.message);
    }
  };

  const handleNewRequest = async (e) => {
    e.preventDefault();
    try {
      const requestData = {
        property: 'Muscat Villa',
        location: 'Muscat',
        title: newRequest.title,
        description: newRequest.description,
        priority: newRequest.priority,
        status: 'Pending Approval',
        estimatedCost: newRequest.estimatedCost,
        requestedDate: new Date().toISOString().split('T')[0],
        dueDate: newRequest.dueDate,
        category: newRequest.category,
        urgency: newRequest.urgency,
        type: 'house',
        createdBy: 'House Manager'
      };
      const response = await fetch('http://localhost:8000/api/maintenance-requests/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestData),
      });
      if (response.ok) {
        const addedRequest = await response.json();
        setMaintenance(prev => [...prev, addedRequest]);
        setShowNewRequest(false);
        setNewRequest({
          title: '',
          description: '',
          priority: 'Medium',
          estimatedCost: '',
          dueDate: '',
          category: 'Other',
          urgency: 'Normal'
        });
      } else {
        console.error('API Error Response:', response.status, response.statusText);
        const errorText = await response.text();
        console.error('Error details:', errorText);
        alert('Error adding maintenance request: ' + errorText);
      }
    } catch (error) {
      console.error('Error adding maintenance request:', error);
      alert('Network error: ' + error.message);
    }
  };

  const handleEditExpenditure = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`http://localhost:8000/api/spv-expenditures/${editingExpenditure.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingExpenditure),
      });
      if (response.ok) {
        const updatedExp = await response.json();
        setExpenditures(expenditures.map(exp => exp.id === updatedExp.id ? updatedExp : exp));
        setEditingExpenditure(null);
      } else {
        console.error('Failed to update expenditure:', response.status, response.statusText);
        alert('Failed to update expenditure. Please try again.');
      }
    } catch (error) {
      console.error('Error updating expenditure:', error);
      alert('Error updating expenditure. Please check your connection and try again.');
    }
  };

  const handleDeleteExpenditure = async (expenditureId) => {
    if (!confirm('Are you sure you want to delete this expenditure?')) return;

    try {
      const response = await fetch(`http://localhost:8000/api/spv-expenditures/${expenditureId}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        setExpenditures(expenditures.filter(exp => exp.id !== expenditureId));
      } else {
        console.error('Failed to delete expenditure:', response.status, response.statusText);
        alert('Failed to delete expenditure. Please try again.');
      }
    } catch (error) {
      console.error('Error deleting expenditure:', error);
      alert('Error deleting expenditure. Please check your connection and try again.');
    }
  };

  return (
    <div className="p-6 space-y-6 bg-white min-h-full">
      {/* Tabs */}
      <div className="border-b border-slate-200">
        <nav className="flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Daily Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Today's Tasks</p>
                  <p className="text-2xl font-bold text-slate-800">{dailyTasks.length}</p>
                  <p className="text-sm text-green-600">{dailyTasks.filter(t => t.completed).length} completed</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <ClipboardList className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Staff Present</p>
                  <p className="text-2xl font-bold text-slate-800">{staffSupervision.length}/{staffSupervision.length}</p>
                  <p className="text-sm text-green-600">All on duty</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Monthly Budget</p>
                  <p className="text-2xl font-bold text-slate-800">${expenditures.reduce((sum, exp) => sum + parseFloat(exp.amount.replace('$', '').replace(',', '')), 0).toFixed(0)}</p>
                  <p className="text-sm text-blue-600">${(5000 - expenditures.reduce((sum, exp) => sum + parseFloat(exp.amount.replace('$', '').replace(',', '')), 0)).toFixed(0)} remaining</p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Pending Approvals</p>
                  <p className="text-2xl font-bold text-slate-800">{expenditures.filter(exp => exp.status !== 'Paid via SPV').length}</p>
                  <p className="text-sm text-orange-600">{expenditures.filter(exp => exp.status !== 'Paid via SPV').length > 0 ? expenditures.find(exp => exp.status !== 'Paid via SPV')?.description : 'None'}</p>
                </div>
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-orange-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <button
                onClick={() => setShowNewTask(true)}
                className="p-4 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors text-center"
              >
                <ClipboardList className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                <p className="text-sm font-medium text-slate-800">New Task</p>
              </button>
              <button
                onClick={() => setShowNewExpenditure(true)}
                className="p-4 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors text-center"
              >
                <DollarSign className="w-6 h-6 text-green-600 mx-auto mb-2" />
                <p className="text-sm font-medium text-slate-800">New Expense</p>
              </button>
              <button
                onClick={() => setShowStaffReview(true)}
                className="p-4 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors text-center"
              >
                <UserCheck className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                <p className="text-sm font-medium text-slate-800">Staff Review</p>
              </button>
              <button className="p-4 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors text-center">
                <Bell className="w-6 h-6 text-orange-600 mx-auto mb-2" />
                <p className="text-sm font-medium text-slate-800">Notifications</p>
              </button>
            </div>
          </div>

          {/* Today's Schedule */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Today's Schedule</h3>
            <div className="space-y-3">
              {dailyTasks.slice(0, 3).map((task) => (
                <div key={task.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${task.completed ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                    <div>
                      <p className="text-sm font-medium text-slate-800">{task.title}</p>
                      <p className="text-xs text-slate-600">Assigned to: {task.assignedTo}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-slate-800">{task.dueTime}</p>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                      task.priority === 'High' ? 'bg-red-100 text-red-800' :
                      task.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {task.priority}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Daily Tasks Tab */}
      {activeTab === 'tasks' && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-800">Daily Task Management</h2>
            <button
              onClick={() => setShowNewTask(true)}
              className="px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Add Task</span>
            </button>
          </div>
          <div className="space-y-3">
            {dailyTasks.map((task) => (
              <div key={task.id} className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                <div className="flex items-center space-x-4">
                  <button className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                    task.completed ? 'bg-green-500 border-green-500' : 'border-slate-300'
                  }`}>
                    {task.completed && <CheckCircle className="w-3 h-3 text-white" />}
                  </button>
                  <div>
                    <h3 className="text-sm font-medium text-slate-800">{task.title}</h3>
                    <p className="text-xs text-slate-600">Assigned to: {task.assignedTo}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                    task.priority === 'High' ? 'bg-red-100 text-red-800' :
                    task.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {task.priority}
                  </span>
                  <span className="text-sm text-slate-600">{task.dueTime}</span>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                    task.status === 'Completed' ? 'bg-green-100 text-green-800' :
                    task.status === 'In Progress' ? 'bg-blue-100 text-blue-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {task.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Expenditures Tab */}
      {activeTab === 'expenditures' && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-800">Expenditure Management</h2>
            <button
              onClick={() => setShowNewExpenditure(true)}
              className="px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>New Expenditure</span>
            </button>
          </div>
          {/* Pre-authorized Limits Summary */}
          <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h3 className="text-sm font-medium text-blue-900 mb-3">Pre-authorized Expenditure Limits</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
              <div className="flex justify-between">
                <span className="text-blue-700">Groceries:</span>
                <span className="font-medium text-blue-900">$1,000/month</span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-700">Fuel:</span>
                <span className="font-medium text-blue-900">$500/month</span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-700">Maintenance:</span>
                <span className="font-medium text-blue-900">$2,000/month</span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-700">Utilities:</span>
                <span className="font-medium text-blue-900">$600/month</span>
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Category</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Amount</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Limit</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Date</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Pre-authorized</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Status</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Approved By</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-slate-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {expenditures.map((exp) => (
                  <tr key={exp.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3 px-4 text-sm text-slate-800">{exp.category}</td>
                    <td className="py-3 px-4 text-sm text-slate-800 font-medium">{exp.amount}</td>
                    <td className="py-3 px-4 text-sm text-slate-600">{exp.limit}</td>
                    <td className="py-3 px-4 text-sm text-slate-600">{exp.date}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        exp.preAuthorized ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {exp.preAuthorized ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(exp.status)}`}>
                        {exp.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-600">{exp.approvedBy || 'Pending'}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => setViewingExpenditure(exp)}
                          className="p-1 text-slate-600 hover:text-blue-600"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setEditingExpenditure(exp)}
                          className="p-1 text-slate-600 hover:text-green-600"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        {exp.requiresApproval && (
                          <button className="p-1 text-slate-600 hover:text-orange-600">
                            <AlertTriangle className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteExpenditure(exp.id)}
                          className="p-1 text-slate-600 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Staff Supervision Tab */}
      {activeTab === 'staff' && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-800">Staff Supervision</h2>
            <button
              onClick={() => setShowStaffReview(true)}
              className="px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
            >
              <UserCheck className="w-4 h-4" />
              <span>Performance Review</span>
            </button>
          </div>
          {staffSupervision.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {staffSupervision.map((staff) => (
                <div key={staff.id} className="p-4 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                      <span className="text-white font-medium text-sm">
                        {staff.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-slate-800">{staff.name}</h3>
                      <p className="text-xs text-slate-500">{staff.role}</p>
                      <p className="text-xs text-slate-500">{staff.department}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">Performance:</span>
                      <span className={`font-medium ${
                        staff.performance === 'Excellent' ? 'text-green-600' :
                        staff.performance === 'Very Good' ? 'text-blue-600' :
                        'text-yellow-600'
                      }`}>{staff.performance}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">Experience:</span>
                      <span className="text-slate-800 font-medium">{staff.experience}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">Salary:</span>
                      <span className="text-slate-800 font-medium">{staff.salary}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">Shift:</span>
                      <span className="text-slate-800 font-medium">{staff.shift}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">Contact:</span>
                      <span className="text-slate-800 font-medium">{staff.contact}</span>
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xs font-medium text-slate-700 mb-2">Key Responsibilities:</h4>
                    <div className="flex flex-wrap gap-1">
                      {staff.tasks.map((task, index) => (
                        <span key={index} className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-slate-100 text-slate-700">
                          {task}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-200">
                    <div className="flex space-x-2">
                        <button
                          onClick={() => setViewingStaff(staff)}
                          className="flex-1 px-2 py-1 text-xs bg-blue-50 text-blue-600 rounded hover:bg-blue-100 flex items-center justify-center space-x-1"
                        >
                          <Eye className="w-3 h-3" />
                          <span>View</span>
                        </button>
                        <button
                          onClick={() => setEditingStaff(staff)}
                          className="flex-1 px-2 py-1 text-xs bg-green-50 text-green-600 rounded hover:bg-green-100 flex items-center justify-center space-x-1"
                        >
                          <Edit className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => setSchedulingStaff(staff)}
                          className="flex-1 px-2 py-1 text-xs bg-purple-50 text-purple-600 rounded hover:bg-purple-100 flex items-center justify-center space-x-1"
                        >
                          <Calendar className="w-3 h-3" />
                          <span>Schedule</span>
                        </button>
                      </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="max-w-md mx-auto">
                <div className="bg-slate-50 rounded-lg p-8 border border-slate-200">
                  <Users className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-slate-800 mb-2">No Staff Members Found</h3>
                  <p className="text-slate-500 mb-4">There are currently no staff members assigned to the Muscat location.</p>
                  <p className="text-sm text-slate-400">Please add staff members to begin supervision and management.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Inventory Tab */}
      {activeTab === 'inventory' && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-800">Inventory Management</h2>
            <button
              onClick={() => setShowAddItem(true)}
              className="px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Add Item</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {inventory.map((item) => (
              <div key={item.id} className="p-4 border border-slate-200 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium text-slate-800">{item.name}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    item.quantity > 10 ? 'bg-green-100 text-green-800' :
                    item.quantity > 5 ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {item.quantity > 10 ? 'Well Stocked' :
                     item.quantity > 5 ? 'Low Stock' : 'Reorder Soon'}
                  </span>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Category:</span>
                    <span className="font-medium">{item.category}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Quantity:</span>
                    <span className="font-medium">{item.quantity} {item.unit || 'pieces'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Supplier:</span>
                    <span className="font-medium">{item.supplier || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Cost:</span>
                    <span className="font-medium">{item.cost || item.unitCost ? `$${item.cost || item.unitCost}` : 'N/A'}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Maintenance Tab */}
      {activeTab === 'maintenance' && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-800">Maintenance Requests</h2>
            <button
              onClick={() => setShowNewRequest(true)}
              className="px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>New Request</span>
            </button>
          </div>
          <div className="space-y-4">
            {maintenance.map((request) => (
              <div key={request.id} className="p-4 border border-slate-200 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-medium text-slate-800">{request.title || 'Maintenance Request'}</h3>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                    request.priority === 'High' ? 'bg-red-100 text-red-800' :
                    request.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {request.priority || 'Low'} Priority
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4 text-xs text-slate-600">
                  <div>
                    <span className="font-medium">Location:</span> {request.location || 'N/A'}
                  </div>
                  <div>
                    <span className="font-medium">Requested by:</span> {request.requestedBy || 'N/A'}
                  </div>
                  <div>
                    <span className="font-medium">Cost Estimate:</span> {request.costEstimate || 'N/A'}
                  </div>
                  <div>
                    <span className="font-medium">Status:</span> {request.status || 'Pending'}
                  </div>
                </div>
                <p className="text-xs text-slate-600 mt-2">{request.description || 'No description'}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reports Tab */}
      {activeTab === 'reports' && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <h2 className="text-lg font-semibold text-slate-800 mb-4">Operations Reports</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-4 border border-slate-200 rounded-lg">
              <h3 className="text-sm font-medium text-slate-800 mb-3">Monthly Expenditure Summary</h3>
              <div className="space-y-2 text-xs">
                {['Groceries', 'Fuel', 'Maintenance', 'Utilities'].map(category => {
                  const total = expenditures.filter(exp => exp.category === category).reduce((sum, exp) => sum + parseFloat(exp.amount.replace('$', '').replace(',', '')), 0);
                  return (
                    <div key={category} className="flex justify-between">
                      <span className="text-slate-600">{category}:</span>
                      <span className="font-medium">${total.toFixed(0)}</span>
                    </div>
                  );
                })}
                <div className="border-t pt-2 flex justify-between font-medium">
                  <span>Total:</span>
                  <span>${expenditures.reduce((sum, exp) => sum + parseFloat(exp.amount.replace('$', '').replace(',', '')), 0).toFixed(0)}</span>
                </div>
              </div>
            </div>
            <div className="p-4 border border-slate-200 rounded-lg">
              <h3 className="text-sm font-medium text-slate-800 mb-3">Staff Performance Overview</h3>
              <div className="space-y-2 text-xs">
                {['Excellent', 'Very Good', 'Good', 'Needs Improvement', 'Poor'].map(perf => {
                  const count = staffSupervision.filter(staff => staff.performance === perf).length;
                  return (
                    <div key={perf} className="flex justify-between">
                      <span className="text-slate-600">{perf}:</span>
                      <span className={`font-medium ${
                        perf === 'Excellent' ? 'text-green-600' :
                        perf === 'Very Good' ? 'text-blue-600' :
                        perf === 'Good' ? 'text-yellow-600' :
                        'text-red-600'
                      }`}>{count} staff</span>
                    </div>
                  );
                })}
                <div className="border-t pt-2 flex justify-between font-medium">
                  <span>Total Staff:</span>
                  <span>{staffSupervision.length}</span>
                </div>
              </div>
            </div>
            <div className="p-4 border border-slate-200 rounded-lg">
              <h3 className="text-sm font-medium text-slate-800 mb-3">Task Completion Rate</h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600">Completed:</span>
                  <span className="font-medium">{dailyTasks.filter(t => t.completed).length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Total Tasks:</span>
                  <span className="font-medium">{dailyTasks.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Completion Rate:</span>
                  <span className="font-medium">{dailyTasks.length > 0 ? Math.round((dailyTasks.filter(t => t.completed).length / dailyTasks.length) * 100) : 0}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Pending Tasks:</span>
                  <span className="font-medium text-orange-600">{dailyTasks.filter(t => !t.completed).length}</span>
                </div>
              </div>
            </div>
            <div className="p-4 border border-slate-200 rounded-lg">
              <h3 className="text-sm font-medium text-slate-800 mb-3">Maintenance Status</h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600">Completed:</span>
                  <span className="font-medium text-green-600">{maintenance.filter(m => m.status === 'Completed').length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">In Progress:</span>
                  <span className="font-medium text-blue-600">{maintenance.filter(m => m.status === 'In Progress').length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Pending:</span>
                  <span className="font-medium text-red-600">{maintenance.filter(m => m.status === 'Pending').length}</span>
                </div>
                <div className="border-t pt-2 flex justify-between font-medium">
                  <span>Total Requests:</span>
                  <span>{maintenance.length}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Task Modal */}
      {showNewTask && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-800">Add New Task</h3>
              <button
                onClick={() => setShowNewTask(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleNewTask}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Task Title
                  </label>
                  <input
                    type="text"
                    value={newTask.title}
                    onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Assigned To
                  </label>
                  <select
                    value={newTask.assignedTo}
                    onChange={(e) => setNewTask({...newTask, assignedTo: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                    required
                  >
                    <option value="">Select Staff Member</option>
                    <option value="Maria Rodriguez">Maria Rodriguez</option>
                    <option value="Ahmed Al-Mansouri">Ahmed Al-Mansouri</option>
                    <option value="Fatima Al-Zahra">Fatima Al-Zahra</option>
                    <option value="Omar Al-Rashid">Omar Al-Rashid</option>
                    <option value="Sarah Johnson">Sarah Johnson</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Priority
                  </label>
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask({...newTask, priority: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Due Time
                  </label>
                  <input
                    type="time"
                    value={newTask.dueTime}
                    onChange={(e) => setNewTask({...newTask, dueTime: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    value={newTask.category}
                    onChange={(e) => setNewTask({...newTask, category: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                  >
                    <option value="General">General</option>
                    <option value="Cleaning">Cleaning</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="Supplies">Supplies</option>
                    <option value="HR">HR</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowNewTask(false)}
                  className="px-4 py-2 text-sm border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
                >
                  <Save className="w-4 h-4" />
                  <span>Add Task</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Expenditure Modal */}
      {showNewExpenditure && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-800">Add New Expenditure</h3>
              <button
                onClick={() => setShowNewExpenditure(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleNewExpenditure}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    value={newExpenditure.category}
                    onChange={(e) => setNewExpenditure({...newExpenditure, category: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                    required
                  >
                    <option value="">Select Category</option>
                    <option value="Groceries">Groceries</option>
                    <option value="Fuel">Fuel</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="Utilities">Utilities</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Amount
                  </label>
                  <input
                    type="text"
                    value={newExpenditure.amount}
                    onChange={(e) => setNewExpenditure({...newExpenditure, amount: e.target.value})}
                    placeholder="$0.00"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={newExpenditure.description}
                    onChange={(e) => setNewExpenditure({...newExpenditure, description: e.target.value})}
                    rows={3}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Urgency
                  </label>
                  <select
                    value={newExpenditure.urgency}
                    onChange={(e) => setNewExpenditure({...newExpenditure, urgency: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                  >
                    <option value="Normal">Normal</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="preAuthorized"
                    checked={newExpenditure.preAuthorized}
                    onChange={(e) => setNewExpenditure({...newExpenditure, preAuthorized: e.target.checked})}
                    className="mr-2"
                  />
                  <label htmlFor="preAuthorized" className="text-sm text-slate-700">
                    Pre-authorized expenditure
                  </label>
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowNewExpenditure(false)}
                  className="px-4 py-2 text-sm border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center space-x-2"
                >
                  <Save className="w-4 h-4" />
                  <span>Add Expenditure</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Staff Review Modal */}
      {showStaffReview && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-800">Staff Performance Review</h3>
              <button
                onClick={() => setShowStaffReview(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleStaffReview}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Staff Member
                  </label>
                  <select
                    value={staffReview.staffName}
                    onChange={(e) => setStaffReview({...staffReview, staffName: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                    required
                  >
                    <option value="">Select Staff Member</option>
                    {staffSupervision.map((staff) => (
                      <option key={staff.name} value={staff.name}>{staff.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Performance Rating
                  </label>
                  <select
                    value={staffReview.performance}
                    onChange={(e) => setStaffReview({...staffReview, performance: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                  >
                    <option value="Poor">Poor</option>
                    <option value="Needs Improvement">Needs Improvement</option>
                    <option value="Good">Good</option>
                    <option value="Very Good">Very Good</option>
                    <option value="Excellent">Excellent</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Review Date
                  </label>
                  <input
                    type="date"
                    value={staffReview.reviewDate}
                    onChange={(e) => setStaffReview({...staffReview, reviewDate: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Notes
                  </label>
                  <textarea
                    value={staffReview.notes}
                    onChange={(e) => setStaffReview({...staffReview, notes: e.target.value})}
                    rows={4}
                    placeholder="Enter performance review notes..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowStaffReview(false)}
                  className="px-4 py-2 text-sm border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center space-x-2"
                >
                  <Save className="w-4 h-4" />
                  <span>Submit Review</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Expenditure Modal */}
      {editingExpenditure && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-800">Edit Expenditure</h3>
              <button
                onClick={() => setEditingExpenditure(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEditExpenditure}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    value={editingExpenditure.category}
                    onChange={(e) => setEditingExpenditure({...editingExpenditure, category: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                    required
                  >
                    <option value="">Select Category</option>
                    <option value="Groceries">Groceries</option>
                    <option value="Fuel">Fuel</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="Utilities">Utilities</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Amount
                  </label>
                  <input
                    type="text"
                    value={editingExpenditure.amount}
                    onChange={(e) => setEditingExpenditure({...editingExpenditure, amount: e.target.value})}
                    placeholder="$0.00"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={editingExpenditure.description}
                    onChange={(e) => setEditingExpenditure({...editingExpenditure, description: e.target.value})}
                    rows={3}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Status
                  </label>
                  <select
                    value={editingExpenditure.status}
                    onChange={(e) => setEditingExpenditure({...editingExpenditure, status: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                  >
                    <option value="Pending Approval">Pending Approval</option>
                    <option value="Approved">Approved</option>
                    <option value="Paid via SPV">Paid via SPV</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setEditingExpenditure(null)}
                  className="px-4 py-2 text-sm border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
                >
                  <Save className="w-4 h-4" />
                  <span>Update Expenditure</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Expenditure Modal */}
      {viewingExpenditure && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-800">Expenditure Details</h3>
              <button
                onClick={() => setViewingExpenditure(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Category
                  </label>
                  <p className="text-sm text-slate-800 bg-slate-50 px-3 py-2 rounded-lg">
                    {viewingExpenditure.category}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Amount
                  </label>
                  <p className="text-sm text-slate-800 bg-slate-50 px-3 py-2 rounded-lg">
                    {viewingExpenditure.amount}
                  </p>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Description
                </label>
                <p className="text-sm text-slate-800 bg-slate-50 px-3 py-2 rounded-lg">
                  {viewingExpenditure.description}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Date
                  </label>
                  <p className="text-sm text-slate-800 bg-slate-50 px-3 py-2 rounded-lg">
                    {viewingExpenditure.date}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Status
                  </label>
                  <p className="text-sm text-slate-800 bg-slate-50 px-3 py-2 rounded-lg">
                    {viewingExpenditure.status}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    SPV
                  </label>
                  <p className="text-sm text-slate-800 bg-slate-50 px-3 py-2 rounded-lg">
                    {viewingExpenditure.spv}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Property
                  </label>
                  <p className="text-sm text-slate-800 bg-slate-50 px-3 py-2 rounded-lg">
                    {viewingExpenditure.property}
                  </p>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Frequency
                </label>
                <p className="text-sm text-slate-800 bg-slate-50 px-3 py-2 rounded-lg">
                  {viewingExpenditure.frequency}
                </p>
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setViewingExpenditure(null)}
                className="px-4 py-2 text-sm border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Staff Modal */}
      {viewingStaff && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-800">Staff Details</h3>
              <button
                onClick={() => setViewingStaff(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-medium text-lg">
                    {viewingStaff.name.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
                <div>
                  <h4 className="text-lg font-medium text-slate-800">{viewingStaff.name}</h4>
                  <p className="text-sm text-slate-500">{viewingStaff.role}</p>
                  <p className="text-sm text-slate-500">{viewingStaff.department}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Performance
                  </label>
                  <p className="text-sm text-slate-800 bg-slate-50 px-3 py-2 rounded-lg">
                    {viewingStaff.performance}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Experience
                  </label>
                  <p className="text-sm text-slate-800 bg-slate-50 px-3 py-2 rounded-lg">
                    {viewingStaff.experience}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Salary
                  </label>
                  <p className="text-sm text-slate-800 bg-slate-50 px-3 py-2 rounded-lg">
                    {viewingStaff.salary}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Shift
                  </label>
                  <p className="text-sm text-slate-800 bg-slate-50 px-3 py-2 rounded-lg">
                    {viewingStaff.shift}
                  </p>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Contact
                </label>
                <p className="text-sm text-slate-800 bg-slate-50 px-3 py-2 rounded-lg">
                  {viewingStaff.contact}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Last Review
                </label>
                <p className="text-sm text-slate-800 bg-slate-50 px-3 py-2 rounded-lg">
                  {viewingStaff.lastReview}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Key Responsibilities
                </label>
                <div className="flex flex-wrap gap-1">
                  {viewingStaff.tasks.map((task, index) => (
                    <span key={index} className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-slate-100 text-slate-700">
                      {task}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setViewingStaff(null)}
                className="px-4 py-2 text-sm border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Staff Modal */}
      {editingStaff && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-800">Edit Staff Member</h3>
              <button
                onClick={() => setEditingStaff(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Name
                  </label>
                  <input
                    type="text"
                    value={editingStaff.name}
                    onChange={(e) => setEditingStaff({...editingStaff, name: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Role
                  </label>
                  <input
                    type="text"
                    value={editingStaff.role}
                    onChange={(e) => setEditingStaff({...editingStaff, role: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Department
                  </label>
                  <input
                    type="text"
                    value={editingStaff.department}
                    onChange={(e) => setEditingStaff({...editingStaff, department: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Salary
                    </label>
                    <input
                      type="text"
                      value={editingStaff.salary}
                      onChange={(e) => setEditingStaff({...editingStaff, salary: e.target.value})}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Performance
                    </label>
                    <select
                      value={editingStaff.performance}
                      onChange={(e) => setEditingStaff({...editingStaff, performance: e.target.value})}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                    >
                      <option value="Poor">Poor</option>
                      <option value="Needs Improvement">Needs Improvement</option>
                      <option value="Good">Good</option>
                      <option value="Very Good">Very Good</option>
                      <option value="Excellent">Excellent</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Contact
                  </label>
                  <input
                    type="text"
                    value={editingStaff.contact}
                    onChange={(e) => setEditingStaff({...editingStaff, contact: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                    required
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setEditingStaff(null)}
                  className="px-4 py-2 text-sm border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
                >
                  <Save className="w-4 h-4" />
                  <span>Update Staff</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Schedule Staff Modal */}
      {schedulingStaff && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-800">Schedule Staff Member</h3>
              <button
                onClick={() => setSchedulingStaff(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-medium text-sm">
                    {schedulingStaff.name.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-slate-800">{schedulingStaff.name}</h4>
                  <p className="text-xs text-slate-500">{schedulingStaff.role}</p>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Current Shift
                </label>
                <p className="text-sm text-slate-800 bg-slate-50 px-3 py-2 rounded-lg">
                  {schedulingStaff.shift}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Schedule Notes
                </label>
                <textarea
                  placeholder="Enter scheduling notes, shift changes, or special arrangements..."
                  rows={4}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setSchedulingStaff(null)}
                className="px-4 py-2 text-sm border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-700"
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 text-sm bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center space-x-2"
              >
                <Calendar className="w-4 h-4" />
                <span>Update Schedule</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Item Modal */}
      {showAddItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-800">Add New Item</h3>
              <button
                onClick={() => setShowAddItem(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddItem}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Item Name
                  </label>
                  <input
                    type="text"
                    value={newItem.name}
                    onChange={(e) => setNewItem({...newItem, name: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    value={newItem.category}
                    onChange={(e) => setNewItem({...newItem, category: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                  >
                    <option value="Kitchen Supplies">Kitchen Supplies</option>
                    <option value="Cleaning Supplies">Cleaning Supplies</option>
                    <option value="Maintenance Items">Maintenance Items</option>
                    <option value="Office Supplies">Office Supplies</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Quantity
                    </label>
                    <input
                      type="number"
                      value={newItem.quantity}
                      onChange={(e) => setNewItem({...newItem, quantity: e.target.value})}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Unit
                    </label>
                    <input
                      type="text"
                      value={newItem.unit}
                      onChange={(e) => setNewItem({...newItem, unit: e.target.value})}
                      placeholder="pieces"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Supplier
                  </label>
                  <input
                    type="text"
                    value={newItem.supplier}
                    onChange={(e) => setNewItem({...newItem, supplier: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Cost
                  </label>
                  <input
                    type="text"
                    value={newItem.cost}
                    onChange={(e) => setNewItem({...newItem, cost: e.target.value})}
                    placeholder="$0.00"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowAddItem(false)}
                  className="px-4 py-2 text-sm border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
                >
                  <Save className="w-4 h-4" />
                  <span>Add Item</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Request Modal */}
      {showNewRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-800">Add Maintenance Request</h3>
              <button
                onClick={() => setShowNewRequest(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleNewRequest}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Title
                  </label>
                  <input
                    type="text"
                    value={newRequest.title}
                    onChange={(e) => setNewRequest({...newRequest, title: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                    required
                    placeholder="Enter request title"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={newRequest.description}
                    onChange={(e) => setNewRequest({...newRequest, description: e.target.value})}
                    rows={3}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                    required
                    placeholder="Describe the maintenance issue"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Priority
                    </label>
                    <select
                      value={newRequest.priority}
                      onChange={(e) => setNewRequest({...newRequest, priority: e.target.value})}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Urgency
                    </label>
                    <select
                      value={newRequest.urgency}
                      onChange={(e) => setNewRequest({...newRequest, urgency: e.target.value})}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                    >
                      <option value="Routine">Routine</option>
                      <option value="Normal">Normal</option>
                      <option value="Important">Important</option>
                      <option value="Critical">Critical</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Estimated Cost
                    </label>
                    <input
                      type="text"
                      value={newRequest.estimatedCost}
                      onChange={(e) => setNewRequest({...newRequest, estimatedCost: e.target.value})}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                      placeholder="$0.00"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Due Date
                    </label>
                    <input
                      type="date"
                      value={newRequest.dueDate}
                      onChange={(e) => setNewRequest({...newRequest, dueDate: e.target.value})}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    value={newRequest.category}
                    onChange={(e) => setNewRequest({...newRequest, category: e.target.value})}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800"
                  >
                    <option value="HVAC">HVAC</option>
                    <option value="Electrical">Electrical</option>
                    <option value="Plumbing">Plumbing</option>
                    <option value="Cleaning">Cleaning</option>
                    <option value="Landscaping">Landscaping</option>
                    <option value="Security">Security</option>
                    <option value="Renovation">Renovation</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowNewRequest(false)}
                  className="px-4 py-2 text-sm border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
                >
                  <Save className="w-4 h-4" />
                  <span>Add Request</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MuscatHouseDashboard;
