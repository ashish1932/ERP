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
  Package,
  Clock,
  DollarSign,
  X,
  Save
} from 'lucide-react';
import AbroadHouseManagerForm from '../Forms/AbroadHouseManagerForm';
import PropertiesManagement from '../Management/PropertiesManagement';
import MaintenanceManagement from '../Management/MaintenanceManagement';
import StaffManagement from '../Management/StaffManagement';
import PurchasesManagement from '../Management/PurchasesManagement';

const HouseManagementDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedLocation, setSelectedLocation] = useState('muscat');
  const [properties, setProperties] = useState([]);
  const [maintenanceTasks, setMaintenanceTasks] = useState([]);
  const [staffMembers, setStaffMembers] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAbroadManager, setShowAbroadManager] = useState(false);
  const [showPurchaseForm, setShowPurchaseForm] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [propertiesRes, maintenanceRes, staffRes, purchasesRes] = await Promise.all([
          fetch('http://localhost:8000/api/properties'),
          fetch('http://localhost:8000/api/maintenance-requests'),
          fetch('http://localhost:8000/api/abroad-staff'),
          fetch('http://localhost:8000/api/house-purchases')
        ]);

        const propertiesData = await propertiesRes.json();
        const maintenanceData = await maintenanceRes.json();
        const staffData = await staffRes.json();
        const purchasesData = await purchasesRes.json();

        setProperties(propertiesData);
        setMaintenanceTasks(maintenanceData);
        setStaffMembers(staffData);
        setPurchaseOrders(purchasesData);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);


  const houseStats = [
    {
      title: "Total Properties",
      value: properties.length.toString(),
      change: "+0",
      icon: Home,
      color: "from-blue-500 to-cyan-600"
    },
    {
      title: "Active Staff",
      value: staffMembers.filter(s => s.status === 'Active').length.toString(),
      change: "+0",
      icon: Users,
      color: "from-green-500 to-emerald-600"
    },
    {
      title: "Pending Maintenance",
      value: maintenanceTasks.filter(task => task.status !== 'Completed').length.toString(),
      change: "+0",
      icon: Wrench,
      color: "from-orange-500 to-red-600"
    },
    {
      title: "Total Purchases",
      value: purchaseOrders.length.toString(),
      change: "+0",
      icon: ShoppingCart,
      color: "from-purple-500 to-violet-600"
    }
  ];

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'properties', label: 'Properties' },
    { id: 'maintenance', label: 'Maintenance' },
    { id: 'staff', label: 'Staff' },
    { id: 'purchases', label: 'Purchases' }
  ];

  const locations = [
    { id: 'muscat', label: 'Muscat' },
    { id: 'abroad', label: 'Abroad' },
    { id: 'all', label: 'All Locations' }
  ];

  const getHeaderTitle = (tab) => {
    switch (tab) {
      case 'overview': return 'House Management Dashboard';
      case 'properties': return 'Properties Management';
      case 'maintenance': return 'Maintenance Management';
      case 'staff': return 'Staff Management';
      case 'purchases': return 'House Purchases';
      default: return 'House Management Dashboard';
    }
  };

  const getHeaderSubtitle = (tab) => {
    switch (tab) {
      case 'overview': return "Welcome back, Chairman! Here's what's happening today";
      case 'properties': return 'Manage all house properties and locations';
      case 'maintenance': return 'Oversee maintenance tasks and schedules';
      case 'staff': return 'Manage house staff and personnel';
      case 'purchases': return 'Manage all house-related purchases and orders';
      default: return "Welcome back, Chairman! Here's what's happening today";
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6 bg-white text-black min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading house management data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 bg-white text-black min-h-screen">
      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Dynamic Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {getHeaderTitle(activeTab)}
        </h1>
        <p className="text-gray-600">
          {getHeaderSubtitle(activeTab)}
        </p>
      </div>

      {/* Stats Grid - Only show for overview */}
      {activeTab === 'overview' && (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {houseStats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">
                    {stat.title}
                  </p>
                  <p className="text-2xl font-bold mt-1">
                    {stat.value}
                  </p>
                  <p className="text-sm text-green-600 mt-1">
                    {stat.change}
                  </p>
                </div>
                <div className={`w-12 h-12 bg-gradient-to-r ${stat.color} rounded-lg flex items-center justify-center`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
      )}

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <>
          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Properties */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  Properties
                </h2>
                <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  View All
                </button>
              </div>
              <div className="space-y-4">
                {properties.map((property, index) => (
                  <div key={index} className="p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-sm font-medium text-gray-900">
                        {property.name}
                      </h3>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        property.status === 'Active' ? 'bg-green-100 text-green-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {property.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs text-gray-500">
                      <div className="flex items-center space-x-1">
                        <MapPin className="w-3 h-3" />
                        <span>{property.location}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Home className="w-3 h-3" />
                        <span>{property.type}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Users className="w-3 h-3" />
                        <span>{property.staffCount} staff</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <ShoppingCart className="w-3 h-3" />
                        <span>{property.monthlyCost}/month</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Maintenance Tasks */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  Maintenance Tasks
                </h2>
                <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  View All
                </button>
              </div>
              <div className="space-y-4">
                {maintenanceTasks.slice(0, 3).map((task) => (
                  <div key={task.id} className="p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-sm font-medium text-gray-900">
                        {task.description}
                      </h3>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        task.status === 'Completed' ? 'bg-green-100 text-green-800' :
                        task.status === 'In Progress' ? 'bg-blue-100 text-blue-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {task.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Home className="w-3 h-3" />
                        <span>{task.vehicleId || 'Property'}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-3 h-3" />
                        <span>{task.requestDate}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Users className="w-3 h-3" />
                        <span>{task.requestedBy}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <ShoppingCart className="w-3 h-3" />
                        <span>${task.estimatedCost}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Staff Members */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">
                Staff Members
              </h2>
              <button
                onClick={() => setShowAbroadManager(true)}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                Manage All
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {staffMembers.slice(0, 4).map((staff, index) => (
                <div key={staff.id || index} className="p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                      <span className="text-white font-medium text-sm">
                        {staff.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-900">
                        {staff.name}
                      </h3>
                      <p className="text-xs text-gray-500">
                        {staff.role}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">Location:</span>
                      <span className="font-medium">{staff.location}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">Department:</span>
                      <span className="font-medium">{staff.department}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">Status:</span>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        staff.status === 'Active' ? 'bg-green-100 text-green-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {staff.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {activeTab === 'properties' && <PropertiesManagement />}

      {activeTab === 'maintenance' && <MaintenanceManagement />}

      {activeTab === 'staff' && <StaffManagement />}

      {activeTab === 'purchases' && <PurchasesManagement />}

      {/* Quick Actions */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors text-center">
            <Home className="w-6 h-6 text-blue-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-900">Add Property</p>
          </button>
          <button className="p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors text-center">
            <Wrench className="w-6 h-6 text-orange-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-900">Schedule Maintenance</p>
          </button>
          <button className="p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors text-center">
            <Users className="w-6 h-6 text-green-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-900">Add Staff</p>
          </button>
          <button
            onClick={() => setActiveTab('purchases')}
            className="p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors text-center"
          >
            <ShoppingCart className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-900">New Purchase</p>
          </button>
        </div>
      </div>

      {/* Abroad House Manager Modal */}
      {showAbroadManager && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white w-full h-full max-w-7xl max-h-screen overflow-hidden">
            <AbroadHouseManagerForm onBack={() => setShowAbroadManager(false)} />
          </div>
        </div>
      )}

      {/* House Purchase Form Modal */}
      {showPurchaseForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">
                Add New Purchase
              </h2>
              <button
                onClick={() => setShowPurchaseForm(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); /* handle submit */ }} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Item Name *
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent border-gray-300"
                  placeholder="Enter item name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Vendor *
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent border-gray-300"
                  placeholder="Enter vendor name"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Quantity *
                  </label>
                  <input
                    type="number"
                    min="1"
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent border-gray-300"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Price (OMR) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent border-gray-300"
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category
                  </label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                    <option value="">Select Category</option>
                    <option value="Furniture">Furniture</option>
                    <option value="Appliances">Appliances</option>
                    <option value="Security">Security</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="Decor">Decor</option>
                    <option value="Electronics">Electronics</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Payment Status
                  </label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                    <option value="Pending">Pending</option>
                    <option value="Paid">Paid</option>
                    <option value="Partial">Partial</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date *
                </label>
                <input
                  type="date"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent border-gray-300"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                <textarea
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Additional notes..."
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowPurchaseForm(false)}
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  Save Purchase
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default HouseManagementDashboard;
