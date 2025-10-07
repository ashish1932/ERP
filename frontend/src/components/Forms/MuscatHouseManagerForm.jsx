import React, { useState, useEffect } from 'react';
import {
  Plus,
  RefreshCw,
  MoreHorizontal,
  Filter,
  X,
  Search,
  ChevronDown,
  FileText,
  Eye,
  Edit,
  Trash2,
  DollarSign,
  Users,
  CheckCircle,
  Clock,
  AlertCircle,
  Calendar,
  ClipboardList,
  Settings,
  BarChart3,
  Home,
  ChefHat,
  Car,
  Wrench,
  ShoppingBag,
  UserCheck,
  Bell,
  CheckSquare,
  AlertTriangle
} from 'lucide-react';

const MuscatHouseManagerForm = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [showNewExpenditure, setShowNewExpenditure] = useState(false);
  const [showEditExpenditure, setShowEditExpenditure] = useState(false);
  const [selectedExpenditure, setSelectedExpenditure] = useState(null);
  const [showNewTask, setShowNewTask] = useState(false);
  const [showStaffReview, setShowStaffReview] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [showAddStaff, setShowAddStaff] = useState(false);
  const [showEditStaff, setShowEditStaff] = useState(false);
  const [newStaff, setNewStaff] = useState({
    name: '',
    role: '',
    department: '',
    salary: '',
    status: 'Active',
    contractEnd: '',
    performance: 'Good',
    lastReview: ''
  });
  const [showAddItem, setShowAddItem] = useState(false);
  const [showEditItem, setShowEditItem] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [newItem, setNewItem] = useState({
    name: '',
    category: '',
    quantity: 0,
    minQuantity: 0,
    maxQuantity: 0,
    supplier: '',
    partNumber: '',
    unitCost: 0,
    status: 'In Stock',
    notes: ''
  });
  const [showAddRequest, setShowAddRequest] = useState(false);
  const [showEditRequest, setShowEditRequest] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [newRequest, setNewRequest] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    estimatedCost: '',
    dueDate: '',
    category: 'Other',
    urgency: 'Normal'
  });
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
    urgency: 'Normal'
  });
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
          fetch('http://localhost:8000/api/daily-tasks/location/Muscat'),
          fetch('http://localhost:8000/api/spv-expenditures'),
          fetch('http://localhost:8000/api/abroad-staff'),
          fetch('http://localhost:8000/api/inventory/location/Muscat'),
          fetch('http://localhost:8000/api/maintenance-requests/location/Muscat')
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

  const handleAddTask = async () => {
    console.log('=== handleAddTask START ===');
    console.log('Current newTask state:', JSON.stringify(newTask, null, 2));

    // Basic validation
    if (!newTask.title || !newTask.title.trim()) {
      console.log('Validation failed: title is empty');
      alert('Please enter a task title.');
      return;
    }

    if (!newTask.assignedTo || !newTask.assignedTo.trim()) {
      console.log('Validation failed: assignedTo is empty');
      alert('Please enter who the task is assigned to.');
      return;
    }

    console.log('Validation passed, preparing to send API request');

    try {
      const taskData = {
        title: newTask.title.trim(),
        assignedTo: newTask.assignedTo.trim(),
        priority: newTask.priority,
        status: 'Pending',
        dueTime: newTask.dueTime,
        category: newTask.category,
        location: 'Muscat',
        completed: false
      };

      console.log('Final task data to send:', JSON.stringify(taskData, null, 2));

      const response = await fetch('http://localhost:8000/api/daily-tasks/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(taskData),
      });

      console.log('API Response status:', response.status);
      console.log('API Response headers:', Object.fromEntries(response.headers.entries()));

      const responseText = await response.text();
      console.log('Raw response text:', responseText);

      if (response.ok) {
        try {
          const addedTask = JSON.parse(responseText);
          console.log('Task added successfully! Response:', JSON.stringify(addedTask, null, 2));

          // Verify the task has an ID (means it was saved to DB)
          if (addedTask.id) {
            // Update local state
            setDailyTasks(prevTasks => [...prevTasks, addedTask]);

            // Reset form and close modal
            setShowNewTask(false);
            setNewTask({
              title: '',
              assignedTo: '',
              priority: 'Medium',
              dueTime: '',
              category: 'General'
            });

            alert('✅ Task added successfully to database!');
            console.log('=== handleAddTask SUCCESS ===');
          } else {
            console.error('Task saved but no ID returned');
            alert('❌ Task may not have been saved properly (no ID returned)');
          }
        } catch (parseError) {
          console.error('Error parsing response JSON:', parseError);
          alert('❌ Error parsing server response');
        }
      } else {
        console.error('API Error Response:', responseText);
        alert('❌ Error adding task: ' + responseText);
      }
    } catch (error) {
      console.error('Network/Catch Error:', error);
      alert('❌ Network error: ' + error.message);
    }

    console.log('=== handleAddTask END ===');
  };

  const handleAddExpenditure = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/spv-expenditures/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...newExpenditure,
          date: new Date().toISOString().split('T')[0],
          status: 'Pending Approval',
          spv: 'Muscat Operations',
          property: 'Muscat Villa',
          frequency: 'One-time'
        }),
      });

      if (response.ok) {
        const addedExp = await response.json();
        setExpenditures([...expenditures, addedExp]);
        setShowNewExpenditure(false);
        setNewExpenditure({
          category: '',
          amount: '',
          description: '',
          urgency: 'Normal'
        });
      }
    } catch (error) {
      console.error('Error adding expenditure:', error);
    }
  };

  const handleUpdateExpenditure = async () => {
    try {
      const response = await fetch(`http://localhost:8000/api/spv-expenditures/${selectedExpenditure.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(selectedExpenditure),
      });

      if (response.ok) {
        const updatedExp = await response.json();
        setExpenditures(expenditures.map(exp => exp.id === updatedExp.id ? updatedExp : exp));
        setShowEditExpenditure(false);
        setSelectedExpenditure(null);
      } else {
        alert('Error updating expenditure');
      }
    } catch (error) {
      console.error('Error updating expenditure:', error);
    }
  };

  const handleDeleteExpenditure = async (id) => {
    if (!confirm('Are you sure you want to delete this expenditure?')) return;

    try {
      const response = await fetch(`http://localhost:8000/api/spv-expenditures/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setExpenditures(expenditures.filter(exp => exp.id !== id));
      } else {
        alert('Error deleting expenditure');
      }
    } catch (error) {
      console.error('Error deleting expenditure:', error);
    }
  };

  const handleAddStaff = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/abroad-staff/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newStaff,
          location: 'Muscat',
          spv: 'Muscat Operations',
          lastReview: new Date().toISOString().split('T')[0],
        }),
      });

      if (response.ok) {
        const addedStaff = await response.json();
        setStaffSupervision([...staffSupervision, addedStaff]);
        setShowAddStaff(false);
        setNewStaff({
          name: '',
          role: '',
          department: '',
          salary: '',
          status: 'Active',
          contractEnd: '',
          performance: 'Good',
          lastReview: ''
        });
      }
    } catch (error) {
      console.error('Error adding staff:', error);
    }
  };

  const handleUpdateStaff = async () => {
    try {
      const response = await fetch(`http://localhost:8000/api/abroad-staff/${selectedStaff.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(selectedStaff),
      });

      if (response.ok) {
        const updatedStaff = await response.json();
        setStaffSupervision(staffSupervision.map(staff => staff.id === updatedStaff.id ? updatedStaff : staff));
        setShowEditStaff(false);
        setSelectedStaff(null);
      } else {
        alert('Error updating staff');
      }
    } catch (error) {
      console.error('Error updating staff:', error);
    }
  };

  const handleDeleteStaff = async (id) => {
    if (!confirm('Are you sure you want to delete this staff member?')) return;

    try {
      const response = await fetch(`http://localhost:8000/api/abroad-staff/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setStaffSupervision(staffSupervision.filter(staff => staff.id !== id));
      } else {
        alert('Error deleting staff');
      }
    } catch (error) {
      console.error('Error deleting staff:', error);
    }
  };

  const handleStaffReview = async (e) => {
    e.preventDefault();
    try {
      const fullStaff = staffSupervision.find(staff => staff.id === staffReview.staffId);
      if (!fullStaff) {
        alert('Staff not found');
        return;
      }
      const updatedStaff = {
        ...fullStaff,
        performance: staffReview.performance,
        lastReview: staffReview.reviewDate
      };
      const response = await fetch(`http://localhost:8000/api/abroad-staff/${fullStaff.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedStaff),
      });

      if (response.ok) {
        const result = await response.json();
        setStaffSupervision(staffSupervision.map(staff => staff.id === result.id ? result : staff));
        setShowStaffReview(false);
        setStaffReview({
          staffId: '',
          performance: 'Good',
          notes: '',
          reviewDate: new Date().toISOString().split('T')[0]
        });
      } else {
        alert('Error updating staff');
      }
    } catch (error) {
      console.error('Error updating staff:', error);
    }
  };

  const handleAddItem = async () => {
    console.log('=== handleAddItem START ===');
    console.log('Current newItem state:', JSON.stringify(newItem, null, 2));

    // Basic validation
    if (!newItem.name || !newItem.name.trim()) {
      console.log('Validation failed: name is empty');
      alert('Please enter an item name.');
      return;
    }

    if (!newItem.category || !newItem.category.trim()) {
      console.log('Validation failed: category is empty');
      alert('Please enter a category.');
      return;
    }

    if (newItem.quantity <= 0) {
      console.log('Validation failed: quantity must be greater than 0');
      alert('Please enter a valid quantity greater than 0.');
      return;
    }

    console.log('Validation passed, preparing to send API request');

    try {
      const itemData = {
        ...newItem,
        totalValue: newItem.quantity * newItem.unitCost,
        location: 'Muscat',
        lastRestocked: new Date().toISOString().split('T')[0],
      };

      console.log('Final item data to send:', JSON.stringify(itemData, null, 2));

      const response = await fetch('http://localhost:8000/api/inventory/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(itemData),
      });

      console.log('API Response status:', response.status);
      console.log('API Response headers:', Object.fromEntries(response.headers.entries()));

      const responseText = await response.text();
      console.log('Raw response text:', responseText);

      if (response.ok) {
        try {
          const addedItem = JSON.parse(responseText);
          console.log('Item added successfully! Response:', JSON.stringify(addedItem, null, 2));

          // Verify the item has an ID (means it was saved to DB)
          if (addedItem.id) {
            // Update local state
            setInventory(prevInventory => [...prevInventory, addedItem]);

            // Reset form and close modal
            setShowAddItem(false);
            setNewItem({
              name: '',
              category: '',
              quantity: 0,
              minQuantity: 0,
              maxQuantity: 0,
              supplier: '',
              partNumber: '',
              unitCost: 0,
              status: 'In Stock',
              notes: ''
            });

            alert('✅ Item added successfully to database!');
            console.log('=== handleAddItem SUCCESS ===');
          } else {
            console.error('Item saved but no ID returned');
            alert('❌ Item may not have been saved properly (no ID returned)');
          }
        } catch (parseError) {
          console.error('Error parsing response JSON:', parseError);
          alert('❌ Error parsing server response');
        }
      } else {
        console.error('API Error Response:', responseText);
        try {
          const errorData = JSON.parse(responseText);
          console.error('Parsed error data:', errorData);
          alert('❌ Error adding item: ' + (errorData.detail || responseText));
        } catch (e) {
          alert('❌ Error adding item: ' + responseText);
        }
      }
    } catch (error) {
      console.error('Network/Catch Error:', error);
      alert('❌ Network error: ' + error.message);
    }

    console.log('=== handleAddItem END ===');
  };

  const handleUpdateItem = async () => {
    try {
      const itemData = {
        ...selectedItem,
        totalValue: selectedItem.quantity * selectedItem.unitCost,
      };
      const response = await fetch(`http://localhost:8000/api/inventory/${selectedItem.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(itemData),
      });

      if (response.ok) {
        const updatedItem = await response.json();
        setInventory(inventory.map(item => item.id === updatedItem.id ? updatedItem : item));
        setShowEditItem(false);
        setSelectedItem(null);
      } else {
        alert('Error updating item');
      }
    } catch (error) {
      console.error('Error updating item:', error);
    }
  };

  const handleDeleteItem = async (id) => {
    if (!confirm('Are you sure you want to delete this item?')) return;

    try {
      const response = await fetch(`http://localhost:8000/api/inventory/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setInventory(inventory.filter(item => item.id !== id));
      } else {
        alert('Error deleting item');
      }
    } catch (error) {
      console.error('Error deleting item:', error);
    }
  };

  const handleAddRequest = async () => {
    try {
      const requestData = {
        ...newRequest,
        property: 'Muscat Villa',
        location: 'Muscat',
        status: 'Pending Approval',
        requestedDate: new Date().toISOString().split('T')[0],
        createdBy: 'House Manager',
      };
      const response = await fetch('http://localhost:8000/api/maintenance-requests/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestData),
      });

      if (response.ok) {
        const addedRequest = await response.json();
        setMaintenance([...maintenance, addedRequest]);
        setShowAddRequest(false);
        setNewRequest({
          title: '',
          description: '',
          priority: 'Medium',
          estimatedCost: '',
          dueDate: '',
          category: 'Other',
          urgency: 'Normal'
        });
      }
    } catch (error) {
      console.error('Error adding request:', error);
    }
  };

  const handleUpdateRequest = async () => {
    try {
      const response = await fetch(`http://localhost:8000/api/maintenance-requests/${selectedRequest.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(selectedRequest),
      });

      if (response.ok) {
        const updatedRequest = await response.json();
        setMaintenance(maintenance.map(req => req.id === updatedRequest.id ? updatedRequest : req));
        setShowEditRequest(false);
        setSelectedRequest(null);
      } else {
        alert('Error updating request');
      }
    } catch (error) {
      console.error('Error updating request:', error);
    }
  };

  const handleDeleteRequest = async (id) => {
    if (!confirm('Are you sure you want to delete this request?')) return;

    try {
      const response = await fetch(`http://localhost:8000/api/maintenance-requests/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setMaintenance(maintenance.filter(req => req.id !== id));
      } else {
        alert('Error deleting request');
      }
    } catch (error) {
      console.error('Error deleting request:', error);
    }
  };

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
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'Pending Approval':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'Rejected':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'High':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'Medium':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'Normal':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-white items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading Muscat house manager data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-white">
      {/* Left Sidebar */}
      <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <button
              onClick={onBack}
              className="p-1 hover:bg-gray-100 rounded"
            >
              <ChevronDown className="w-5 h-5 text-gray-600" />
            </button>
            <h1 className="text-lg font-semibold text-gray-900">Muscat House Manager</h1>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-3">Quick Actions</h3>
              <div className="space-y-2">
                <button
                  onClick={() => setShowNewExpenditure(true)}
                  className="w-full px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>New Expenditure</span>
                </button>
                <button className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center space-x-2">
                  <Users className="w-4 h-4" />
                  <span>Staff Review</span>
                </button>
                <button className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center space-x-2">
                  <FileText className="w-4 h-4" />
                  <span>Generate Report</span>
                </button>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-3">Pre-authorized Limits</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Groceries:</span>
                  <span className="font-medium text-green-600">$1,000/month</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Fuel:</span>
                  <span className="font-medium text-green-600">$500/month</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Maintenance:</span>
                  <span className="font-medium text-yellow-600">$2,000/month</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Utilities:</span>
                  <span className="font-medium text-green-600">$600/month</span>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500">Used this month:</span>
                    <span className="font-medium text-blue-600">$3,620</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500">Remaining:</span>
                    <span className="font-medium text-green-600">$1,380</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Tabs */}
        <div className="bg-white border-b border-gray-200 p-4">
          <div className="flex space-x-6">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto bg-gray-50">
          {activeTab === 'overview' && (
            <div className="p-6 space-y-6">
              {/* Daily Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Today's Tasks</p>
                      <p className="text-2xl font-bold text-gray-900">{dailyTasks.length}</p>
                      <p className="text-sm text-green-600">{dailyTasks.filter(t => t.completed).length} completed</p>
                    </div>
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <ClipboardList className="w-6 h-6 text-blue-600" />
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Staff Present</p>
                      <p className="text-2xl font-bold text-gray-900">{staffSupervision.length}/{staffSupervision.length}</p>
                      <p className="text-sm text-green-600">All on duty</p>
                    </div>
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <Users className="w-6 h-6 text-green-600" />
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Monthly Budget</p>
                      <p className="text-2xl font-bold text-gray-900">${expenditures.reduce((sum, exp) => sum + parseFloat(exp.amount.replace('$', '').replace(',', '')), 0).toFixed(0)}</p>
                      <p className="text-sm text-blue-600">${(5000 - expenditures.reduce((sum, exp) => sum + parseFloat(exp.amount.replace('$', '').replace(',', '')), 0)).toFixed(0)} remaining</p>
                    </div>
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                      <DollarSign className="w-6 h-6 text-purple-600" />
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Pending Approvals</p>
                      <p className="text-2xl font-bold text-gray-900">{expenditures.filter(exp => exp.status !== 'Paid via SPV').length}</p>
                      <p className="text-sm text-orange-600">{expenditures.filter(exp => exp.status !== 'Paid via SPV').length > 0 ? expenditures.find(exp => exp.status !== 'Paid via SPV')?.description : 'None'}</p>
                    </div>
                    <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                      <AlertTriangle className="w-6 h-6 text-orange-600" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <button
                    onClick={() => {
                      console.log('New Task button clicked');
                      setShowNewTask(true);
                    }}
                    className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 flex flex-col items-center space-y-2"
                  >
                    <ClipboardList className="w-6 h-6 text-blue-600" />
                    <span className="text-sm font-medium">New Task</span>
                  </button>
                  <button
                    onClick={() => setShowNewExpenditure(true)}
                    className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 flex flex-col items-center space-y-2"
                  >
                    <DollarSign className="w-6 h-6 text-green-600" />
                    <span className="text-sm font-medium">New Expense</span>
                  </button>
                  <button
                    onClick={() => setShowStaffReview(true)}
                    className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 flex flex-col items-center space-y-2"
                  >
                    <UserCheck className="w-6 h-6 text-purple-600" />
                    <span className="text-sm font-medium">Staff Review</span>
                  </button>
                  <button onClick={() => alert('Notifications feature coming soon!')} className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 flex flex-col items-center space-y-2">
                    <Bell className="w-6 h-6 text-orange-600" />
                    <span className="text-sm font-medium">Notifications</span>
                  </button>
                </div>
              </div>

              {/* Today's Schedule */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Today's Schedule</h3>
                <div className="space-y-3">
                  {dailyTasks.slice(0, 3).map((task) => (
                    <div key={task.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className={`w-3 h-3 rounded-full ${task.completed ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{task.title}</p>
                          <p className="text-xs text-gray-600">Assigned to: {task.assignedTo}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900">{task.dueTime}</p>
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

          {activeTab === 'tasks' && (
            <div className="p-6">
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="p-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-gray-900">Daily Task Management</h2>
                    <button
                      onClick={() => setShowNewTask(true)}
                      className="px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Task</span>
                    </button>
                  </div>
                </div>

                <div className="p-4">
                  <div className="space-y-3">
                    {dailyTasks.map((task) => (
                      <div key={task.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                        <div className="flex items-center space-x-4">
                          <button className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                            task.completed ? 'bg-green-500 border-green-500' : 'border-gray-300'
                          }`}>
                            {task.completed && <CheckCircle className="w-3 h-3 text-white" />}
                          </button>
                          <div>
                            <h3 className="text-sm font-medium text-gray-900">{task.title}</h3>
                            <p className="text-xs text-gray-600">Assigned to: {task.assignedTo}</p>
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
                          <span className="text-sm text-gray-600">{task.dueTime}</span>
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
              </div>
            </div>
          )}

          {activeTab === 'expenditures' && (
            <div className="p-6">
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="p-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-gray-900">Expenditure Management</h2>
                    <div className="flex items-center space-x-2">
                      <button className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center space-x-2">
                        <Filter className="w-4 h-4" />
                        <span>Filter</span>
                      </button>
                      <button
                        onClick={() => setShowNewExpenditure(true)}
                        className="px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
                      >
                        <Plus className="w-4 h-4" />
                        <span>New Expenditure</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="p-4">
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

                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Limit</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pre-authorized</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Approved By</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {expenditures.map((exp) => (
                        <tr key={exp.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {exp.category}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {exp.amount}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {exp.frequency === 'Monthly' ? '$1,000' : exp.frequency === 'Annual' ? '$10,000' : '$5,000'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {exp.date}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                              exp.status === 'Paid via SPV' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                            }`}>
                              {exp.status === 'Paid via SPV' ? 'Yes' : 'No'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(exp.status === 'Paid via SPV' ? 'Approved' : 'Pending Approval')}`}>
                              {exp.status === 'Paid via SPV' ? 'Approved' : 'Pending Approval'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {exp.spv || 'Pending'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            <div className="flex items-center space-x-2">
                              <button className="p-1 text-gray-600 hover:text-blue-600" onClick={() => alert(`Details: ${exp.description}`)}>
                                <Eye className="w-4 h-4" />
                              </button>
                              <button className="p-1 text-gray-600 hover:text-green-600" onClick={() => { setSelectedExpenditure(exp); setShowEditExpenditure(true); }}>
                                <Edit className="w-4 h-4" />
                              </button>
                              {exp.status !== 'Paid via SPV' && (
                                <button className="p-1 text-gray-600 hover:text-orange-600">
                                  <AlertTriangle className="w-4 h-4" />
                                </button>
                              )}
                              <button className="p-1 text-gray-600 hover:text-red-600" onClick={() => handleDeleteExpenditure(exp.id)}>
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
            </div>
          )}

          {activeTab === 'staff' && (
            <div className="p-6">
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="p-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-gray-900">Staff Supervision</h2>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setShowStaffReview(true)}
                        className="px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
                      >
                        <UserCheck className="w-4 h-4" />
                        <span>Performance Review</span>
                      </button>
                      <button onClick={() => setShowAddStaff(true)} className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center space-x-2">
                        <Plus className="w-4 h-4" />
                        <span>Add Staff</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {staffSupervision.map((staff) => (
                      <div key={staff.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex items-center space-x-3 mb-4">
                          <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                            <span className="text-white font-medium">
                              {staff.name.split(' ').map(n => n[0]).join('')}
                            </span>
                          </div>
                          <div className="flex-1">
                            <h3 className="text-sm font-medium text-gray-900">{staff.name}</h3>
                            <p className="text-xs text-gray-600">{staff.role}</p>
                            <p className="text-xs text-gray-500">{staff.department}</p>
                          </div>
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(staff.status)}`}>
                            {staff.status}
                          </span>
                        </div>

                        <div className="space-y-2 mb-4">
                          <div className="flex justify-between text-xs">
                            <span className="text-gray-600">Performance:</span>
                            <span className={`font-medium text-green-600`}>{staff.performance || 'Good'}</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span className="text-gray-600">Experience:</span>
                            <span className="font-medium">{staff.contractEnd ? '5 years' : '3 years'}</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span className="text-gray-600">Salary:</span>
                            <span className="font-medium">{staff.salary}</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span className="text-gray-600">Shift:</span>
                            <span className="font-medium">8 AM - 6 PM</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span className="text-gray-600">Contact:</span>
                            <span className="font-medium">+968-123-4567</span>
                          </div>
                        </div>

                        <div>
                          <h4 className="text-xs font-medium text-gray-700 mb-2">Key Responsibilities:</h4>
                          <div className="flex flex-wrap gap-1">
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700">
                              {staff.role} Duties
                            </span>
                          </div>
                        </div>

                        <div className="mt-4 pt-3 border-t border-gray-200">
                          <div className="flex space-x-2">
                            <button className="flex-1 px-2 py-1 text-xs bg-blue-50 text-blue-600 rounded hover:bg-blue-100 flex items-center justify-center space-x-1">
                              <Eye className="w-3 h-3" />
                              <span>View</span>
                            </button>
                            <button onClick={() => { setSelectedStaff(staff); setShowEditStaff(true); }} className="flex-1 px-2 py-1 text-xs bg-green-50 text-green-600 rounded hover:bg-green-100 flex items-center justify-center space-x-1">
                              <Edit className="w-3 h-3" />
                              <span>Edit</span>
                            </button>
                            <button className="flex-1 px-2 py-1 text-xs bg-purple-50 text-purple-600 rounded hover:bg-purple-100 flex items-center justify-center space-x-1">
                              <Calendar className="w-3 h-3" />
                              <span>Schedule</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'inventory' && (
            <div className="p-6">
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="p-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-gray-900">Inventory Management</h2>
                    <button onClick={() => setShowAddItem(true)} className="px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2">
                      <Plus className="w-4 h-4" />
                      <span>Add Item</span>
                    </button>
                  </div>
                </div>

                <div className="p-4">
                  <div className="space-y-3">
                    {inventory.map((item) => (
                      <div key={item.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div>
                            <h3 className="text-sm font-medium text-gray-900">{item.name}</h3>
                            <p className="text-xs text-gray-600">Category: {item.category}</p>
                            <p className="text-xs text-gray-600">Quantity: {item.quantity} / Min: {item.minQuantity}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-4">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                            item.status === 'In Stock' ? 'bg-green-100 text-green-800' :
                            item.status === 'Low Stock' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {item.status}
                          </span>
                          <span className="text-sm text-gray-600">${item.totalValue}</span>
                          <div className="flex space-x-2">
                            <button onClick={() => { setSelectedItem(item); setShowEditItem(true); }} className="p-1 text-gray-600 hover:text-green-600">
                              <Edit className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDeleteItem(item.id)} className="p-1 text-gray-600 hover:text-red-600">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'maintenance' && (
            <div className="p-6">
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="p-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-gray-900">Maintenance Requests</h2>
                    <button onClick={() => setShowAddRequest(true)} className="px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2">
                      <Plus className="w-4 h-4" />
                      <span>New Request</span>
                    </button>
                  </div>
                </div>

                <div className="p-4">
                  <div className="space-y-4">
                    {maintenance.map((request) => (
                      <div key={request.id} className="p-4 border border-gray-200 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-sm font-medium text-gray-900">{request.title}</h3>
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                            request.priority === 'High' ? 'bg-red-100 text-red-800' :
                            request.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {request.priority} Priority
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-xs text-gray-600">
                          <div>
                            <span className="font-medium">Location:</span> {request.location}
                          </div>
                          <div>
                            <span className="font-medium">Requested by:</span> {request.createdBy || 'Unknown'}
                          </div>
                          <div>
                            <span className="font-medium">Cost Estimate:</span> {request.estimatedCost}
                          </div>
                          <div>
                            <span className="font-medium">Status:</span> {request.status}
                          </div>
                        </div>
                        <p className="text-xs text-gray-600 mt-2">{request.description}</p>
                        <div className="flex justify-end space-x-2 mt-2">
                          <button onClick={() => { setSelectedRequest(request); setShowEditRequest(true); }} className="p-1 text-gray-600 hover:text-green-600">
                            <Edit className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDeleteRequest(request.id)} className="p-1 text-gray-600 hover:text-red-600">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  {staffSupervision.length === 0 && (
                    <p className="text-center text-slate-500 mt-4">No staff found for Muscat location. Click "Add Staff" to add new staff members.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="p-6">
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="p-4 border-b border-gray-200">
                  <h2 className="text-lg font-semibold text-gray-900">Operations Reports</h2>
                </div>

                <div className="p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-4 border border-gray-200 rounded-lg">
                      <h3 className="text-sm font-medium text-gray-900 mb-3">Monthly Expenditure Summary</h3>
                      <div className="space-y-2 text-xs">
                        {Object.entries(
                          expenditures.reduce((acc, exp) => {
                            acc[exp.category] = (acc[exp.category] || 0) + parseFloat(exp.amount.replace('$', '').replace(',', ''));
                            return acc;
                          }, {})
                        ).map(([category, amount]) => (
                          <div key={category} className="flex justify-between">
                            <span className="text-gray-600">{category}:</span>
                            <span className="font-medium">${amount.toFixed(0)}</span>
                          </div>
                        ))}
                        <div className="border-t pt-2 flex justify-between font-medium">
                          <span>Total:</span>
                          <span>${expenditures.reduce((sum, exp) => sum + parseFloat(exp.amount.replace('$', '').replace(',', '')), 0).toFixed(0)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 border border-gray-200 rounded-lg">
                      <h3 className="text-sm font-medium text-gray-900 mb-3">Staff Performance Overview</h3>
                      <div className="space-y-2 text-xs">
                        {Object.entries(
                          staffSupervision.reduce((acc, staff) => {
                            acc[staff.performance] = (acc[staff.performance] || 0) + 1;
                            return acc;
                          }, {})
                        ).map(([performance, count]) => (
                          <div key={performance} className="flex justify-between">
                            <span className="text-gray-600">{performance}:</span>
                            <span className={`font-medium ${
                              performance === 'Excellent' ? 'text-green-600' :
                              performance === 'Very Good' ? 'text-blue-600' :
                              'text-yellow-600'
                            }`}>{count} staff</span>
                          </div>
                        ))}
                        <div className="border-t pt-2 flex justify-between font-medium">
                          <span>Total Staff:</span>
                          <span>{staffSupervision.length}</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 border border-gray-200 rounded-lg">
                      <h3 className="text-sm font-medium text-gray-900 mb-3">Task Completion Rate</h3>
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Total Tasks:</span>
                          <span className="font-medium">{dailyTasks.length}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Completed:</span>
                          <span className="font-medium text-green-600">{dailyTasks.filter(t => t.completed).length}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Pending Tasks:</span>
                          <span className="font-medium text-orange-600">{dailyTasks.filter(t => !t.completed).length}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Completion Rate:</span>
                          <span className="font-medium">{dailyTasks.length > 0 ? Math.round((dailyTasks.filter(t => t.completed).length / dailyTasks.length) * 100) : 0}%</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 border border-gray-200 rounded-lg">
                      <h3 className="text-sm font-medium text-gray-900 mb-3">Maintenance Status</h3>
                      <div className="space-y-2 text-xs">
                        {Object.entries(
                          maintenance.reduce((acc, req) => {
                            acc[req.status] = (acc[req.status] || 0) + 1;
                            return acc;
                          }, {})
                        ).map(([status, count]) => (
                          <div key={status} className="flex justify-between">
                            <span className="text-gray-600">{status}:</span>
                            <span className={`font-medium ${
                              status === 'Completed' ? 'text-green-600' :
                              status === 'In Progress' ? 'text-blue-600' :
                              'text-red-600'
                            }`}>{count}</span>
                          </div>
                        ))}
                        <div className="border-t pt-2 flex justify-between font-medium">
                          <span>Total Requests:</span>
                          <span>{maintenance.length}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* New Task Modal */}
      {showNewTask && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Add New Task</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Task Title</label>
                <input
                  type="text"
                  value={newTask.title}
                  onChange={(e) => {
                    console.log('Title changed to:', e.target.value);
                    setNewTask({...newTask, title: e.target.value});
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter task title"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Assigned To</label>
                <input
                  type="text"
                  value={newTask.assignedTo}
                  onChange={(e) => {
                    console.log('AssignedTo changed to:', e.target.value);
                    setNewTask({...newTask, assignedTo: e.target.value});
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter assignee name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                <select
                  value={newTask.priority}
                  onChange={(e) => setNewTask({...newTask, priority: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Due Time</label>
                <input
                  type="time"
                  value={newTask.dueTime}
                  onChange={(e) => setNewTask({...newTask, dueTime: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={newTask.category}
                  onChange={(e) => setNewTask({...newTask, category: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Cleaning">Cleaning</option>
                  <option value="Supplies">Supplies</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="HR">HR</option>
                  <option value="General">General</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowNewTask(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  console.log('Add Task button clicked');
                  handleAddTask();
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Add Task
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Expenditure Modal */}
      {showNewExpenditure && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Add New Expenditure</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={newExpenditure.category}
                  onChange={(e) => setNewExpenditure({...newExpenditure, category: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select category</option>
                  <option value="Groceries">Groceries</option>
                  <option value="Fuel">Fuel</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Utilities">Utilities</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
                <input
                  type="text"
                  value={newExpenditure.amount}
                  onChange={(e) => setNewExpenditure({...newExpenditure, amount: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter amount (e.g., $500)"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={newExpenditure.description}
                  onChange={(e) => setNewExpenditure({...newExpenditure, description: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows="3"
                  placeholder="Enter description"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Urgency</label>
                <select
                  value={newExpenditure.urgency}
                  onChange={(e) => setNewExpenditure({...newExpenditure, urgency: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Normal">Normal</option>
                  <option value="High">High</option>
                  <option value="Low">Low</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowNewExpenditure(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleAddExpenditure}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Add Expenditure
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Expenditure Modal */}
      {showEditExpenditure && selectedExpenditure && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Edit Expenditure</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={selectedExpenditure.category || ''}
                  onChange={(e) => setSelectedExpenditure({...selectedExpenditure, category: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select category</option>
                  <option value="Groceries">Groceries</option>
                  <option value="Fuel">Fuel</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Utilities">Utilities</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
                <input
                  type="text"
                  value={selectedExpenditure.amount || ''}
                  onChange={(e) => setSelectedExpenditure({...selectedExpenditure, amount: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter amount (e.g., $500)"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={selectedExpenditure.description || ''}
                  onChange={(e) => setSelectedExpenditure({...selectedExpenditure, description: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows="3"
                  placeholder="Enter description"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Urgency</label>
                <select
                  value={selectedExpenditure.urgency || 'Normal'}
                  onChange={(e) => setSelectedExpenditure({...selectedExpenditure, urgency: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Normal">Normal</option>
                  <option value="High">High</option>
                  <option value="Low">Low</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => { setShowEditExpenditure(false); setSelectedExpenditure(null); }}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateExpenditure}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Staff Modal */}
      {showAddStaff && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Add New Staff</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={newStaff.name}
                  onChange={(e) => setNewStaff({...newStaff, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter staff name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                <input
                  type="text"
                  value={newStaff.role}
                  onChange={(e) => setNewStaff({...newStaff, role: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter role"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                <input
                  type="text"
                  value={newStaff.department}
                  onChange={(e) => setNewStaff({...newStaff, department: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter department"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Salary</label>
                <input
                  type="text"
                  value={newStaff.salary}
                  onChange={(e) => setNewStaff({...newStaff, salary: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter salary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={newStaff.status}
                  onChange={(e) => setNewStaff({...newStaff, status: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contract End</label>
                <input
                  type="date"
                  value={newStaff.contractEnd}
                  onChange={(e) => setNewStaff({...newStaff, contractEnd: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Performance</label>
                <select
                  value={newStaff.performance}
                  onChange={(e) => setNewStaff({...newStaff, performance: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Excellent">Excellent</option>
                  <option value="Very Good">Very Good</option>
                  <option value="Good">Good</option>
                  <option value="Needs Improvement">Needs Improvement</option>
                  <option value="Poor">Poor</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowAddStaff(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleAddStaff}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Add Staff
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Staff Modal */}
      {showEditStaff && selectedStaff && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Edit Staff</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={selectedStaff.name || ''}
                  onChange={(e) => setSelectedStaff({...selectedStaff, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter staff name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                <input
                  type="text"
                  value={selectedStaff.role || ''}
                  onChange={(e) => setSelectedStaff({...selectedStaff, role: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter role"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                <input
                  type="text"
                  value={selectedStaff.department || ''}
                  onChange={(e) => setSelectedStaff({...selectedStaff, department: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter department"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Salary</label>
                <input
                  type="text"
                  value={selectedStaff.salary || ''}
                  onChange={(e) => setSelectedStaff({...selectedStaff, salary: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter salary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={selectedStaff.status || 'Active'}
                  onChange={(e) => setSelectedStaff({...selectedStaff, status: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contract End</label>
                <input
                  type="date"
                  value={selectedStaff.contractEnd || ''}
                  onChange={(e) => setSelectedStaff({...selectedStaff, contractEnd: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Performance</label>
                <select
                  value={selectedStaff.performance || 'Good'}
                  onChange={(e) => setSelectedStaff({...selectedStaff, performance: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Excellent">Excellent</option>
                  <option value="Very Good">Very Good</option>
                  <option value="Good">Good</option>
                  <option value="Needs Improvement">Needs Improvement</option>
                  <option value="Poor">Poor</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => { setShowEditStaff(false); setSelectedStaff(null); }}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateStaff}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Staff Modal */}
      {showAddStaff && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Add New Staff</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={newStaff.name}
                  onChange={(e) => setNewStaff({...newStaff, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                <input
                  type="text"
                  value={newStaff.role}
                  onChange={(e) => setNewStaff({...newStaff, role: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter role"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                <input
                  type="text"
                  value={newStaff.department}
                  onChange={(e) => setNewStaff({...newStaff, department: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter department"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Salary</label>
                <input
                  type="text"
                  value={newStaff.salary}
                  onChange={(e) => setNewStaff({...newStaff, salary: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter salary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={newStaff.status}
                  onChange={(e) => setNewStaff({...newStaff, status: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contract End</label>
                <input
                  type="date"
                  value={newStaff.contractEnd}
                  onChange={(e) => setNewStaff({...newStaff, contractEnd: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Performance</label>
                <select
                  value={newStaff.performance}
                  onChange={(e) => setNewStaff({...newStaff, performance: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Excellent">Excellent</option>
                  <option value="Very Good">Very Good</option>
                  <option value="Good">Good</option>
                  <option value="Poor">Poor</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowAddStaff(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleAddStaff}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Add Staff
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Staff Modal */}
      {showEditStaff && selectedStaff && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Edit Staff</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={selectedStaff.name || ''}
                  onChange={(e) => setSelectedStaff({...selectedStaff, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                <input
                  type="text"
                  value={selectedStaff.role || ''}
                  onChange={(e) => setSelectedStaff({...selectedStaff, role: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter role"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                <input
                  type="text"
                  value={selectedStaff.department || ''}
                  onChange={(e) => setSelectedStaff({...selectedStaff, department: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter department"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Salary</label>
                <input
                  type="text"
                  value={selectedStaff.salary || ''}
                  onChange={(e) => setSelectedStaff({...selectedStaff, salary: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter salary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={selectedStaff.status || 'Active'}
                  onChange={(e) => setSelectedStaff({...selectedStaff, status: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contract End</label>
                <input
                  type="date"
                  value={selectedStaff.contractEnd || ''}
                  onChange={(e) => setSelectedStaff({...selectedStaff, contractEnd: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Performance</label>
                <select
                  value={selectedStaff.performance || 'Good'}
                  onChange={(e) => setSelectedStaff({...selectedStaff, performance: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Excellent">Excellent</option>
                  <option value="Very Good">Very Good</option>
                  <option value="Good">Good</option>
                  <option value="Poor">Poor</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => { setShowEditStaff(false); setSelectedStaff(null); }}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateStaff}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Item Modal */}
      {showAddItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Add Inventory Item</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={newItem.name}
                  onChange={(e) => setNewItem({...newItem, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter item name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <input
                  type="text"
                  value={newItem.category}
                  onChange={(e) => setNewItem({...newItem, category: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter category"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                <input
                  type="number"
                  value={newItem.quantity}
                  onChange={(e) => setNewItem({...newItem, quantity: parseFloat(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Min Quantity</label>
                <input
                  type="number"
                  value={newItem.minQuantity}
                  onChange={(e) => setNewItem({...newItem, minQuantity: parseFloat(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Max Quantity</label>
                <input
                  type="number"
                  value={newItem.maxQuantity}
                  onChange={(e) => setNewItem({...newItem, maxQuantity: parseFloat(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Part Number</label>
                <input
                  type="text"
                  value={newItem.partNumber}
                  onChange={(e) => setNewItem({...newItem, partNumber: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter part number"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Supplier</label>
                <input
                  type="text"
                  value={newItem.supplier}
                  onChange={(e) => setNewItem({...newItem, supplier: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter supplier"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Unit Cost</label>
                <input
                  type="number"
                  value={newItem.unitCost}
                  onChange={(e) => setNewItem({...newItem, unitCost: parseFloat(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea
                  value={newItem.notes}
                  onChange={(e) => setNewItem({...newItem, notes: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows="2"
                  placeholder="Enter notes (optional)"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={newItem.status}
                  onChange={(e) => setNewItem({...newItem, status: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="In Stock">In Stock</option>
                  <option value="Low Stock">Low Stock</option>
                  <option value="Out of Stock">Out of Stock</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowAddItem(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleAddItem}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Add Item
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Item Modal */}
      {showEditItem && selectedItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Edit Inventory Item</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={selectedItem.name || ''}
                  onChange={(e) => setSelectedItem({...selectedItem, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter item name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <input
                  type="text"
                  value={selectedItem.category || ''}
                  onChange={(e) => setSelectedItem({...selectedItem, category: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter category"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                <input
                  type="number"
                  value={selectedItem.quantity || 0}
                  onChange={(e) => setSelectedItem({...selectedItem, quantity: parseFloat(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Min Quantity</label>
                <input
                  type="number"
                  value={selectedItem.minQuantity || 0}
                  onChange={(e) => setSelectedItem({...selectedItem, minQuantity: parseFloat(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Max Quantity</label>
                <input
                  type="number"
                  value={selectedItem.maxQuantity || 0}
                  onChange={(e) => setSelectedItem({...selectedItem, maxQuantity: parseFloat(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Part Number</label>
                <input
                  type="text"
                  value={selectedItem.partNumber || ''}
                  onChange={(e) => setSelectedItem({...selectedItem, partNumber: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter part number"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Supplier</label>
                <input
                  type="text"
                  value={selectedItem.supplier || ''}
                  onChange={(e) => setSelectedItem({...selectedItem, supplier: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter supplier"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Unit Cost</label>
                <input
                  type="number"
                  value={selectedItem.unitCost || 0}
                  onChange={(e) => setSelectedItem({...selectedItem, unitCost: parseFloat(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea
                  value={selectedItem.notes || ''}
                  onChange={(e) => setSelectedItem({...selectedItem, notes: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows="2"
                  placeholder="Enter notes (optional)"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={selectedItem.status || 'In Stock'}
                  onChange={(e) => setSelectedItem({...selectedItem, status: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="In Stock">In Stock</option>
                  <option value="Low Stock">Low Stock</option>
                  <option value="Out of Stock">Out of Stock</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => { setShowEditItem(false); setSelectedItem(null); }}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateItem}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Request Modal */}
      {showAddRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Add Maintenance Request</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input
                  type="text"
                  value={newRequest.title}
                  onChange={(e) => setNewRequest({...newRequest, title: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter request title"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={newRequest.description}
                  onChange={(e) => setNewRequest({...newRequest, description: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows="3"
                  placeholder="Enter description"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                <select
                  value={newRequest.priority}
                  onChange={(e) => setNewRequest({...newRequest, priority: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Estimated Cost</label>
                <input
                  type="text"
                  value={newRequest.estimatedCost}
                  onChange={(e) => setNewRequest({...newRequest, estimatedCost: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter estimated cost"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                <input
                  type="date"
                  value={newRequest.dueDate}
                  onChange={(e) => setNewRequest({...newRequest, dueDate: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={newRequest.category}
                  onChange={(e) => setNewRequest({...newRequest, category: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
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
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Urgency</label>
                <select
                  value={newRequest.urgency}
                  onChange={(e) => setNewRequest({...newRequest, urgency: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Routine">Routine</option>
                  <option value="Normal">Normal</option>
                  <option value="Important">Important</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowAddRequest(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleAddRequest}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Add Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Request Modal */}
      {showEditRequest && selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Edit Maintenance Request</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input
                  type="text"
                  value={selectedRequest.title || ''}
                  onChange={(e) => setSelectedRequest({...selectedRequest, title: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter request title"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={selectedRequest.description || ''}
                  onChange={(e) => setSelectedRequest({...selectedRequest, description: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows="3"
                  placeholder="Enter description"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                <select
                  value={selectedRequest.priority || 'Medium'}
                  onChange={(e) => setSelectedRequest({...selectedRequest, priority: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Estimated Cost</label>
                <input
                  type="text"
                  value={selectedRequest.estimatedCost || ''}
                  onChange={(e) => setSelectedRequest({...selectedRequest, estimatedCost: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter estimated cost"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                <input
                  type="date"
                  value={selectedRequest.dueDate || ''}
                  onChange={(e) => setSelectedRequest({...selectedRequest, dueDate: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={selectedRequest.category || 'Other'}
                  onChange={(e) => setSelectedRequest({...selectedRequest, category: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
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
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Urgency</label>
                <select
                  value={selectedRequest.urgency || 'Normal'}
                  onChange={(e) => setSelectedRequest({...selectedRequest, urgency: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Routine">Routine</option>
                  <option value="Normal">Normal</option>
                  <option value="Important">Important</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => { setShowEditRequest(false); setSelectedRequest(null); }}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateRequest}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MuscatHouseManagerForm;
