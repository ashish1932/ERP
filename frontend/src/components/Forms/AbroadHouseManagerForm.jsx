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
  Users,
  DollarSign,
  Building2,
  Calendar,
  MapPin,
  CheckCircle,
  Clock,
  AlertCircle,
  Briefcase,
  UserCheck
} from 'lucide-react';

const AbroadHouseManagerForm = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState('hr');
  const [showNewEmployee, setShowNewEmployee] = useState(false);
  const [showEditEmployee, setShowEditEmployee] = useState(false);
  const [showPerformanceReview, setShowPerformanceReview] = useState(false);
  const [showNewExpenditure, setShowNewExpenditure] = useState(false);
  const [showEditExpenditure, setShowEditExpenditure] = useState(false);
  const [showNewSPV, setShowNewSPV] = useState(false);
  const [showEditSPV, setShowEditSPV] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [reviewingEmployee, setReviewingEmployee] = useState(null);
  const [editingExpenditure, setEditingExpenditure] = useState(null);
  const [editingSPV, setEditingSPV] = useState(null);
  const [newEmployee, setNewEmployee] = useState({
    name: '',
    role: '',
    location: '',
    department: '',
    salary: '',
    contractEnd: '',
    spv: ''
  });
  const [editEmployee, setEditEmployee] = useState({
    name: '',
    role: '',
    location: '',
    department: '',
    salary: '',
    contractEnd: '',
    spv: ''
  });
  const [performanceReview, setPerformanceReview] = useState({
    staffName: '',
    performance: 'Good',
    lastReview: ''
  });
  const [newExpenditure, setNewExpenditure] = useState({
    category: '',
    amount: '',
    property: '',
    spv: '',
    description: '',
    frequency: 'One-time'
  });
  const [editExpenditure, setEditExpenditure] = useState({
    category: '',
    amount: '',
    property: '',
    spv: '',
    description: '',
    frequency: 'One-time'
  });
  const [newSPV, setNewSPV] = useState({
    name: '',
    type: '',
    location: '',
    totalAssets: '',
    managedProperties: ''
  });
  const [editSPV, setEditSPV] = useState({
    name: '',
    type: '',
    location: '',
    totalAssets: '',
    managedProperties: ''
  });
  const [abroadStaff, setAbroadStaff] = useState([]);
  const [spvExpenditures, setSpvExpenditures] = useState([]);
  const [spvCompanies, setSpvCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch data for abroad locations (London, Monaco)
        const [londonTasksRes, monacoTasksRes, londonInventoryRes, monacoInventoryRes, londonMaintenanceRes, monacoMaintenanceRes, staffRes, expendituresRes, companiesRes] = await Promise.all([
          fetch('http://localhost:8000/api/daily-tasks/location/London'),
          fetch('http://localhost:8000/api/daily-tasks/location/Monaco'),
          fetch('http://localhost:8000/api/inventory/location/London'),
          fetch('http://localhost:8000/api/inventory/location/Monaco'),
          fetch('http://localhost:8000/api/maintenance-requests/location/London'),
          fetch('http://localhost:8000/api/maintenance-requests/location/Monaco'),
          fetch('http://localhost:8000/api/abroad-staff'),
          fetch('http://localhost:8000/api/spv-expenditures'),
          fetch('http://localhost:8000/api/spv-companies')
        ]);

        const londonTasksData = await londonTasksRes.json();
        const monacoTasksData = await monacoTasksRes.json();
        const londonInventoryData = await londonInventoryRes.json();
        const monacoInventoryData = await monacoInventoryRes.json();
        const londonMaintenanceData = await londonMaintenanceRes.json();
        const monacoMaintenanceData = await monacoMaintenanceRes.json();
        const staffData = await staffRes.json();
        const expendituresData = await expendituresRes.json();
        const companiesData = await companiesRes.json();

        // Combine abroad location data
        const abroadTasks = [...londonTasksData, ...monacoTasksData];
        const abroadInventory = [...londonInventoryData, ...monacoInventoryData];
        const abroadMaintenance = [...londonMaintenanceData, ...monacoMaintenanceData];

        setAbroadStaff(staffData);
        setSpvExpenditures(expendituresData);
        setSpvCompanies(companiesData);
        // Note: AbroadHouseManagerForm doesn't currently display tasks/inventory/maintenance,
        // but the data is available if needed for future tabs
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleAddEmployee = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/abroad-staff/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...newEmployee,
          status: 'Active',
          performance: 'Good',
          lastReview: new Date().toISOString().split('T')[0],
          experience: '2 years',
          shift: 'Day',
          contact: '+968-XXXX-XXXX',
          tasks: ['General duties', 'Housekeeping']
        }),
      });

      if (response.ok) {
        const addedEmployee = await response.json();
        setAbroadStaff([...abroadStaff, addedEmployee]);
        setShowNewEmployee(false);
        setNewEmployee({
          name: '',
          role: '',
          location: '',
          department: '',
          salary: '',
          contractEnd: '',
          spv: ''
        });
        alert('Employee added successfully!');
      } else {
        const errorData = await response.json();
        alert('Error adding employee: ' + (errorData.detail || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error adding employee:', error);
      alert('Error adding employee: ' + error.message);
    }
  };

  const handleEditEmployee = (employee) => {
    setEditingEmployee(employee);
    setEditEmployee({
      name: employee.name,
      role: employee.role,
      location: employee.location,
      department: employee.department,
      salary: employee.salary,
      contractEnd: employee.contractEnd,
      spv: employee.spv
    });
    setShowEditEmployee(true);
  };

  const handleUpdateEmployee = async () => {
    try {
      const response = await fetch(`http://localhost:8000/api/abroad-staff/${editingEmployee.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...editEmployee,
          experience: editEmployee.experience || '2 years',
          shift: editEmployee.shift || 'Day',
          contact: editEmployee.contact || '+968-XXXX-XXXX',
          tasks: editEmployee.tasks || ['General duties', 'Housekeeping']
        }),
      });

      if (response.ok) {
        const updatedEmployee = await response.json();
        setAbroadStaff(abroadStaff.map(emp => emp.id === editingEmployee.id ? updatedEmployee : emp));
        setShowEditEmployee(false);
        setEditingEmployee(null);
        alert('Employee updated successfully!');
      } else {
        const errorData = await response.json();
        alert('Error updating employee: ' + (errorData.detail || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error updating employee:', error);
      alert('Error updating employee: ' + error.message);
    }
  };

  const handleDeleteEmployee = async (employeeId) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        const response = await fetch(`http://localhost:8000/api/abroad-staff/${employeeId}`, {
          method: 'DELETE',
        });

        if (response.ok) {
          setAbroadStaff(abroadStaff.filter(emp => emp.id !== employeeId));
          alert('Employee deleted successfully!');
        } else {
          alert('Error deleting employee');
        }
      } catch (error) {
        console.error('Error deleting employee:', error);
        alert('Error deleting employee: ' + error.message);
      }
    }
  };

  const handlePerformanceReview = (employee) => {
    setReviewingEmployee(employee);
    setPerformanceReview({
      staffName: employee.name,
      performance: employee.performance || 'Good',
      lastReview: employee.lastReview || new Date().toISOString().split('T')[0]
    });
    setShowPerformanceReview(true);
  };

  const handleUpdatePerformanceReview = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/abroad-staff/performance-review', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(performanceReview),
      });

      if (response.ok) {
        const updatedEmployee = await response.json();
        setAbroadStaff(abroadStaff.map(emp => emp.id === updatedEmployee.id ? updatedEmployee : emp));
        setShowPerformanceReview(false);
        setReviewingEmployee(null);
        alert('Performance review updated successfully!');
      } else {
        const errorData = await response.json();
        alert('Error updating performance review: ' + (errorData.detail || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error updating performance review:', error);
      alert('Error updating performance review: ' + error.message);
    }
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
          status: 'Pending SPV Approval'
        }),
      });

      if (response.ok) {
        const addedExpenditure = await response.json();
        setSpvExpenditures([...spvExpenditures, addedExpenditure]);
        setShowNewExpenditure(false);
        setNewExpenditure({
          category: '',
          amount: '',
          property: '',
          spv: '',
          description: '',
          frequency: 'One-time'
        });
      }
    } catch (error) {
      console.error('Error adding expenditure:', error);
    }
  };

  const handleEditExpenditure = (expenditure) => {
    setEditingExpenditure(expenditure);
    setEditExpenditure({
      category: expenditure.category,
      amount: expenditure.amount,
      property: expenditure.property,
      spv: expenditure.spv,
      description: expenditure.description,
      frequency: expenditure.frequency
    });
    setShowEditExpenditure(true);
  };

  const handleUpdateExpenditure = async () => {
    try {
      const response = await fetch(`http://localhost:8000/api/spv-expenditures/${editingExpenditure.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editExpenditure),
      });

      if (response.ok) {
        const updatedExpenditure = await response.json();
        setSpvExpenditures(spvExpenditures.map(exp => exp.id === editingExpenditure.id ? updatedExpenditure : exp));
        setShowEditExpenditure(false);
        setEditingExpenditure(null);
      }
    } catch (error) {
      console.error('Error updating expenditure:', error);
    }
  };

  const handleDeleteExpenditure = async (expenditureId) => {
    if (window.confirm('Are you sure you want to delete this expenditure?')) {
      try {
        const response = await fetch(`http://localhost:8000/api/spv-expenditures/${expenditureId}`, {
          method: 'DELETE',
        });

        if (response.ok) {
          setSpvExpenditures(spvExpenditures.filter(exp => exp.id !== expenditureId));
        }
      } catch (error) {
        console.error('Error deleting expenditure:', error);
      }
    }
  };

  const handleAddSPV = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/spv-companies/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: newSPV.name,
          type: newSPV.type,
          location: newSPV.location,
          status: 'Active',
          totalAssets: newSPV.totalAssets,
          managedProperties: newSPV.managedProperties ? newSPV.managedProperties.split(',').map(p => p.trim()) : [],
          lastTransaction: new Date().toISOString().split('T')[0]
        }),
      });

      if (response.ok) {
        const addedSPV = await response.json();
        setSpvCompanies([...spvCompanies, addedSPV]);
        setShowNewSPV(false);
        setNewSPV({
          name: '',
          type: '',
          location: '',
          totalAssets: '',
          managedProperties: ''
        });
        alert('SPV company added successfully!');
      } else {
        const errorData = await response.json();
        alert('Error adding SPV company: ' + (errorData.detail || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error adding SPV company:', error);
      alert('Error adding SPV company: ' + error.message);
    }
  };

  const handleEditSPV = (spv) => {
    setEditingSPV(spv);
    setShowEditSPV(true);
  };

  const handleUpdateSPV = async () => {
    try {
      const response = await fetch(`http://localhost:8000/api/spv-companies/${editingSPV.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: editSPV.name,
          type: editSPV.type,
          location: editSPV.location,
          status: editingSPV.status || 'Active',
          totalAssets: editSPV.totalAssets,
          managedProperties: editSPV.managedProperties ? editSPV.managedProperties.split(',').map(p => p.trim()) : editingSPV.managedProperties || [],
          lastTransaction: editingSPV.lastTransaction || new Date().toISOString().split('T')[0]
        }),
      });

      if (response.ok) {
        const updatedSPV = await response.json();
        setSpvCompanies(spvCompanies.map(spv => spv.id === editingSPV.id ? updatedSPV : spv));
        setShowEditSPV(false);
        setEditingSPV(null);
        alert('SPV company updated successfully!');
      } else {
        const errorData = await response.json();
        alert('Error updating SPV company: ' + (errorData.detail || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error updating SPV company:', error);
      alert('Error updating SPV company: ' + error.message);
    }
  };

  const handleDeleteSPV = async (spvId) => {
    if (window.confirm('Are you sure you want to delete this SPV company?')) {
      try {
        const response = await fetch(`http://localhost:8000/api/spv-companies/${spvId}`, {
          method: 'DELETE',
        });

        if (response.ok) {
          setSpvCompanies(spvCompanies.filter(spv => spv.id !== spvId));
          alert('SPV company deleted successfully!');
        } else {
          alert('Error deleting SPV company');
        }
      } catch (error) {
        console.error('Error deleting SPV company:', error);
        alert('Error deleting SPV company: ' + error.message);
      }
    }
  };


  const tabs = [
    { id: 'hr', label: 'HR Management', icon: Users },
    { id: 'spv', label: 'SPV Financial', icon: Building2 },
    { id: 'expenditures', label: 'Expenditures', icon: DollarSign }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'Pending SPV Approval':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'Paid via SPV':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'Inactive':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  const getPerformanceColor = (performance) => {
    switch (performance) {
      case 'Excellent':
        return 'text-green-600';
      case 'Good':
        return 'text-blue-600';
      case 'Needs Review':
        return 'text-yellow-600';
      case 'Poor':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-white items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading abroad house manager data...</p>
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
            <h1 className="text-lg font-semibold text-gray-900">Abroad House Manager</h1>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-3">Quick Actions</h3>
              <div className="space-y-2">
                <button
                  onClick={() => setShowNewEmployee(true)}
                  className="w-full px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Employee</span>
                </button>
                <button
                  onClick={() => setShowNewExpenditure(true)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center space-x-2"
                >
                  <DollarSign className="w-4 h-4" />
                  <span>Request Funds</span>
                </button>
                <button className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center space-x-2">
                  <Building2 className="w-4 h-4" />
                  <span>SPV Report</span>
                </button>
                <button className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center space-x-2">
                  <FileText className="w-4 h-4" />
                  <span>Generate Report</span>
                </button>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-3">Managed Locations</h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">London:</span>
                  <span className="font-medium">{abroadStaff.filter(staff => staff.location === 'London').length} staff</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Monaco:</span>
                  <span className="font-medium">{abroadStaff.filter(staff => staff.location === 'Monaco').length} staff</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Total Abroad:</span>
                  <span className="font-medium">{abroadStaff.length} staff</span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-3">SPV Overview</h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Active SPVs:</span>
                  <span className="font-medium">{spvCompanies.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Monthly Budget:</span>
                  <span className="font-medium">
                    ${spvExpenditures.reduce((total, exp) => {
                      if (exp.frequency === 'Monthly') {
                        const amount = parseFloat(exp.amount.replace(/[$,]/g, '')) || 0;
                        return total + amount;
                      }
                      return total;
                    }, 0).toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Pending Approvals:</span>
                  <span className="font-medium text-orange-600">
                    {spvExpenditures.filter(exp => exp.status === 'Pending SPV Approval').length}
                  </span>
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
          {activeTab === 'hr' && (
            <div className="p-6">
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="p-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-gray-900">HR Management</h2>
                    <button
                      onClick={() => setShowNewEmployee(true)}
                      className="px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Employee</span>
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Salary</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contract End</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {abroadStaff.map((staff) => (
                        <tr key={staff.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900">{staff.name}</div>
                              <div className="text-sm text-gray-500">{staff.spv}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {staff.role}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {staff.location}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {staff.department}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                            {staff.salary}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(staff.status)}`}>
                              {staff.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {staff.contractEnd}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            <div className="flex items-center space-x-2">
                              <button className="p-1 text-gray-600 hover:text-blue-600">
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleEditEmployee(staff)}
                                className="p-1 text-gray-600 hover:text-green-600"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handlePerformanceReview(staff)}
                                className="p-1 text-gray-600 hover:text-purple-600"
                              >
                                <UserCheck className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteEmployee(staff.id)}
                                className="p-1 text-gray-600 hover:text-red-600"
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
            </div>
          )}

          {activeTab === 'spv' && (
            <div className="p-6">
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="p-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-gray-900">SPV Companies</h2>
                    <button
                      onClick={() => setShowNewSPV(true)}
                      className="px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
                    >
                      <Plus className="w-4 h-4" />
                      <span>New SPV</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
                  {spvCompanies.map((spv) => (
                    <div key={spv.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-medium text-gray-900">{spv.name}</h3>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(spv.status)}`}>
                          {spv.status}
                        </span>
                      </div>

                      <div className="space-y-2 mb-4">
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-600">Type:</span>
                          <span className="font-medium">{spv.type}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-600">Location:</span>
                          <span className="font-medium">{spv.location}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-600">Total Assets:</span>
                          <span className="font-medium">{spv.totalAssets}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-600">Properties:</span>
                          <span className="font-medium">{spv.managedProperties?.length || 0}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-600">Last Transaction:</span>
                          <span className="font-medium">{spv.lastTransaction}</span>
                        </div>
                      </div>

                      <div>
                        <h4 className="text-xs font-medium text-gray-700 mb-2">Managed Properties:</h4>
                        <div className="flex flex-wrap gap-1">
                          {spv.managedProperties?.map((property, index) => (
                            <span key={index} className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700">
                              {property}
                            </span>
                          )) || <span className="text-xs text-gray-500">None</span>}
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 mt-4">
                        <button
                          onClick={() => {
                            setEditingSPV(spv);
                            setEditSPV({
                              name: spv.name,
                              type: spv.type,
                              location: spv.location,
                              totalAssets: spv.totalAssets,
                              managedProperties: spv.managedProperties?.join(', ') || ''
                            });
                            setShowEditSPV(true);
                          }}
                          className="p-1 text-gray-600 hover:text-green-600"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteSPV(spv.id)}
                          className="p-1 text-gray-600 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'expenditures' && (
            <div className="p-6">
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="p-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-gray-900">SPV Expenditures</h2>
                    <button
                      onClick={() => setShowNewExpenditure(true)}
                      className="px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Request Funds</span>
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Property</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SPV</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Frequency</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {spvExpenditures.map((exp) => (
                        <tr key={exp.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {exp.category}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {exp.property}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-medium">
                            {exp.amount}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {exp.spv}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {exp.frequency}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(exp.status)}`}>
                              {exp.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {exp.date}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            <div className="flex items-center space-x-2">
                              <button className="p-1 text-gray-600 hover:text-blue-600">
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleEditExpenditure(exp)}
                                className="p-1 text-gray-600 hover:text-green-600"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteExpenditure(exp.id)}
                                className="p-1 text-gray-600 hover:text-red-600"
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
            </div>
          )}


        </div>
      </div>

      {/* New Employee Modal */}
      {showNewEmployee && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Add New Employee</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={newEmployee.name}
                  onChange={(e) => setNewEmployee({...newEmployee, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter employee name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                <input
                  type="text"
                  value={newEmployee.role}
                  onChange={(e) => setNewEmployee({...newEmployee, role: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter role"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <select
                  value={newEmployee.location}
                  onChange={(e) => setNewEmployee({...newEmployee, location: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select location</option>
                  <option value="London">London</option>
                  <option value="Monaco">Monaco</option>
                  <option value="Muscat">Muscat</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                <input
                  type="text"
                  value={newEmployee.department}
                  onChange={(e) => setNewEmployee({...newEmployee, department: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter department"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Salary</label>
                <input
                  type="text"
                  value={newEmployee.salary}
                  onChange={(e) => setNewEmployee({...newEmployee, salary: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter salary (e.g., $5,000)"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contract End Date</label>
                <input
                  type="date"
                  value={newEmployee.contractEnd}
                  onChange={(e) => setNewEmployee({...newEmployee, contractEnd: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">SPV Company</label>
                <input
                  type="text"
                  value={newEmployee.spv}
                  onChange={(e) => setNewEmployee({...newEmployee, spv: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter SPV company"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowNewEmployee(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleAddEmployee}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Add Employee
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Employee Modal */}
      {showEditEmployee && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Edit Employee</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={editEmployee.name}
                  onChange={(e) => setEditEmployee({...editEmployee, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter employee name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                <input
                  type="text"
                  value={editEmployee.role}
                  onChange={(e) => setEditEmployee({...editEmployee, role: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter role"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <select
                  value={editEmployee.location}
                  onChange={(e) => setEditEmployee({...editEmployee, location: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select location</option>
                  <option value="London">London</option>
                  <option value="Monaco">Monaco</option>
                  <option value="Muscat">Muscat</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                <input
                  type="text"
                  value={editEmployee.department}
                  onChange={(e) => setEditEmployee({...editEmployee, department: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter department"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Salary</label>
                <input
                  type="text"
                  value={editEmployee.salary}
                  onChange={(e) => setEditEmployee({...editEmployee, salary: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter salary (e.g., $5,000)"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contract End Date</label>
                <input
                  type="date"
                  value={editEmployee.contractEnd}
                  onChange={(e) => setEditEmployee({...editEmployee, contractEnd: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">SPV Company</label>
                <input
                  type="text"
                  value={editEmployee.spv}
                  onChange={(e) => setEditEmployee({...editEmployee, spv: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter SPV company"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowEditEmployee(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateEmployee}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Update Employee
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Performance Review Modal */}
      {showPerformanceReview && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Performance Review</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Employee Name</label>
                <input
                  type="text"
                  value={performanceReview.staffName}
                  readOnly
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Performance Rating</label>
                <select
                  value={performanceReview.performance}
                  onChange={(e) => setPerformanceReview({...performanceReview, performance: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Excellent">Excellent</option>
                  <option value="Good">Good</option>
                  <option value="Needs Review">Needs Review</option>
                  <option value="Poor">Poor</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Last Review Date</label>
                <input
                  type="date"
                  value={performanceReview.lastReview}
                  onChange={(e) => setPerformanceReview({...performanceReview, lastReview: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowPerformanceReview(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdatePerformanceReview}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
              >
                Update Review
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Expenditure Modal */}
      {showNewExpenditure && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Request Funds</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={newExpenditure.category}
                  onChange={(e) => setNewExpenditure({...newExpenditure, category: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select Category</option>
                  <option value="Property Tax">Property Tax</option>
                  <option value="Utilities">Utilities</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Insurance">Insurance</option>
                  <option value="Renovation">Renovation</option>
                  <option value="Supplies">Supplies</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
                <input
                  type="text"
                  value={newExpenditure.amount}
                  onChange={(e) => setNewExpenditure({...newExpenditure, amount: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="$5,000"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Property</label>
                <select
                  value={newExpenditure.property}
                  onChange={(e) => setNewExpenditure({...newExpenditure, property: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select Property</option>
                  <option value="London Apartment">London Apartment</option>
                  <option value="Monaco Penthouse">Monaco Penthouse</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">SPV Company</label>
                <select
                  value={newExpenditure.spv}
                  onChange={(e) => setNewExpenditure({...newExpenditure, spv: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select SPV</option>
                  <option value="Matrix Holdings Ltd">Matrix Holdings Ltd</option>
                  <option value="Racing Ventures LLC">Racing Ventures LLC</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Frequency</label>
                <select
                  value={newExpenditure.frequency}
                  onChange={(e) => setNewExpenditure({...newExpenditure, frequency: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="One-time">One-time</option>
                  <option value="Monthly">Monthly</option>
                  <option value="Quarterly">Quarterly</option>
                  <option value="Annual">Annual</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={newExpenditure.description}
                  onChange={(e) => setNewExpenditure({...newExpenditure, description: e.target.value})}
                  rows={3}
                  placeholder="Describe the purpose of this fund request..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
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
                Submit Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Expenditure Modal */}
      {showEditExpenditure && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Edit Expenditure</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={editExpenditure.category}
                  onChange={(e) => setEditExpenditure({...editExpenditure, category: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select Category</option>
                  <option value="Property Tax">Property Tax</option>
                  <option value="Utilities">Utilities</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Insurance">Insurance</option>
                  <option value="Renovation">Renovation</option>
                  <option value="Supplies">Supplies</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
                <input
                  type="text"
                  value={editExpenditure.amount}
                  onChange={(e) => setEditExpenditure({...editExpenditure, amount: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="$5,000"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Property</label>
                <select
                  value={editExpenditure.property}
                  onChange={(e) => setEditExpenditure({...editExpenditure, property: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select Property</option>
                  <option value="London Apartment">London Apartment</option>
                  <option value="Monaco Penthouse">Monaco Penthouse</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">SPV Company</label>
                <select
                  value={editExpenditure.spv}
                  onChange={(e) => setEditExpenditure({...editExpenditure, spv: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select SPV</option>
                  <option value="Matrix Holdings Ltd">Matrix Holdings Ltd</option>
                  <option value="Racing Ventures LLC">Racing Ventures LLC</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Frequency</label>
                <select
                  value={editExpenditure.frequency}
                  onChange={(e) => setEditExpenditure({...editExpenditure, frequency: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="One-time">One-time</option>
                  <option value="Monthly">Monthly</option>
                  <option value="Quarterly">Quarterly</option>
                  <option value="Annual">Annual</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={editExpenditure.description}
                  onChange={(e) => setEditExpenditure({...editExpenditure, description: e.target.value})}
                  rows={3}
                  placeholder="Describe the purpose of this fund request..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowEditExpenditure(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateExpenditure}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Update Expenditure
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New SPV Modal */}
      {showNewSPV && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Add New SPV Company</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={newSPV.name}
                  onChange={(e) => setNewSPV({...newSPV, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter SPV company name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <select
                  value={newSPV.type}
                  onChange={(e) => setNewSPV({...newSPV, type: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select type</option>
                  <option value="Property Management SPV">Property Management SPV</option>
                  <option value="Luxury Properties SPV">Luxury Properties SPV</option>
                  <option value="Operations SPV">Operations SPV</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <select
                  value={newSPV.location}
                  onChange={(e) => setNewSPV({...newSPV, location: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select location</option>
                  <option value="London">London</option>
                  <option value="Monaco">Monaco</option>
                  <option value="Muscat">Muscat</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Total Assets</label>
                <input
                  type="text"
                  value={newSPV.totalAssets}
                  onChange={(e) => setNewSPV({...newSPV, totalAssets: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., $25,000,000"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Managed Properties</label>
                <input
                  type="text"
                  value={newSPV.managedProperties}
                  onChange={(e) => setNewSPV({...newSPV, managedProperties: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Comma-separated property names"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowNewSPV(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleAddSPV}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Add SPV
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit SPV Modal */}
      {showEditSPV && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Edit SPV Company</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={editSPV.name}
                  onChange={(e) => setEditSPV({...editSPV, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter SPV company name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                <select
                  value={editSPV.type}
                  onChange={(e) => setEditSPV({...editSPV, type: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select type</option>
                  <option value="Property Management SPV">Property Management SPV</option>
                  <option value="Luxury Properties SPV">Luxury Properties SPV</option>
                  <option value="Operations SPV">Operations SPV</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <select
                  value={editSPV.location}
                  onChange={(e) => setEditSPV({...editSPV, location: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select location</option>
                  <option value="London">London</option>
                  <option value="Monaco">Monaco</option>
                  <option value="Muscat">Muscat</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Total Assets</label>
                <input
                  type="text"
                  value={editSPV.totalAssets}
                  onChange={(e) => setEditSPV({...editSPV, totalAssets: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., $25,000,000"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Managed Properties</label>
                <input
                  type="text"
                  value={editSPV.managedProperties}
                  onChange={(e) => setEditSPV({...editSPV, managedProperties: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Comma-separated property names"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowEditSPV(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateSPV}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Update SPV
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AbroadHouseManagerForm;
