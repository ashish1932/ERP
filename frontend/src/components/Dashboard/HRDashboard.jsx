import React, { useState, useEffect } from 'react';
import {
  Users, UserPlus, Calendar, Clock, MapPin, Plane, Home, Car,
  CheckCircle, AlertCircle, Plus, Eye, Edit, Trash2, Search,
  Filter, MoreHorizontal, RefreshCw, ArrowLeft, X, Save,
  FileText, Upload, Download, Bell, Settings, ChevronDown,
  Building, Globe, Phone, Mail, CreditCard, Briefcase
} from 'lucide-react';

// Employee Form Component
const EmployeeForm = ({ employee = null, onSave, onCancel }) => {
  const [formData, setFormData] = useState(employee || {
    name: '',
    employeeId: '',
    designation: '',
    department: '',
    location: '',
    country: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
    address: '',
    emergencyContact: '',
    emergencyPhone: '',
    salary: '',
    bankAccount: '',
    contractStart: '',
    contractEnd: '',
    reportingManager: '',
    status: 'Active'
  });

  const handleSubmit = (e) => {
    e.preventDefault();

    // Map form data to backend model
    const employeeData = {
      name: formData.name,
      employeeId: formData.employeeId,
      designation: formData.designation, // designation field for backend
      department: formData.department,
      location: formData.location,
      country: formData.country,
      email: formData.email,
      phone: formData.phone,
      dateOfBirth: formData.dateOfBirth,
      gender: formData.gender,
      address: formData.address,
      emergencyContact: formData.emergencyContact,
      emergencyPhone: formData.emergencyPhone,
      salary: formData.salary,
      bankAccount: formData.bankAccount,
      contractStart: formData.contractStart,
      contractEnd: formData.contractEnd,
      reportingManager: formData.reportingManager,
      status: formData.status,
      avatar: formData.name.split(' ').map(n => n[0]).join('').toUpperCase(),
      id: employee?.id // Keep existing ID for updates
    };

    onSave(employeeData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-5xl max-h-[95vh] overflow-y-auto shadow-2xl">
        <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
           <div className="flex items-center justify-between">
             <div className="flex items-center space-x-3">
               <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                 <UserPlus className="w-5 h-5 text-blue-600" />
               </div>
               <div>
                 <h2 className="text-xl font-semibold text-gray-900">
                   {employee ? 'Edit Employee' : 'Add New Employee'}
                 </h2>
                 <p className="text-sm text-gray-600">
                   {employee ? 'Update employee information' : 'Create a new employee record'}
                 </p>
               </div>
             </div>
             <button onClick={onCancel} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
               <X className="w-5 h-5 text-gray-500" />
             </button>
           </div>
         </div>

        <div className="p-6 space-y-8">
          {/* Basic Information Section */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
              Basic Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter full name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Employee ID *
                </label>
                <input
                  type="text"
                  value={formData.employeeId}
                  onChange={(e) => setFormData({...formData, employeeId: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="EMP001"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Designation *
                </label>
                <input
                  type="text"
                  value={formData.designation}
                  onChange={(e) => setFormData({...formData, designation: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Job title"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Department *
                </label>
                <select
                  value={formData.department}
                  onChange={(e) => setFormData({...formData, department: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">Select Department</option>
                  <option value="Financial">Financial</option>
                  <option value="PA to Chairman">PA to Chairman</option>
                  <option value="House Management">House Management</option>
                  <option value="Fleet Management">Fleet Management</option>
                  <option value="HR">HR</option>
                  <option value="IT">IT</option>
                </select>
              </div>
            </div>
          </div>

          {/* Location & Contact Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
              Location & Contact
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Location *
                </label>
                <select
                  value={formData.location}
                  onChange={(e) => setFormData({...formData, location: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">Select Location</option>
                  <option value="Muscat">Muscat</option>
                  <option value="Dubai">Dubai</option>
                  <option value="London">London</option>
                  <option value="Monaco">Monaco</option>
                  <option value="Abroad">Abroad</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Country
                </label>
                <input
                  type="text"
                  value={formData.country}
                  onChange={(e) => setFormData({...formData, country: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Country name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="email@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="+971 XX XXX XXXX"
                />
              </div>
            </div>
          </div>

          {/* Personal Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
              Personal Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => setFormData({...formData, dateOfBirth: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Gender
                </label>
                <select
                  value={formData.gender}
                  onChange={(e) => setFormData({...formData, gender: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Employment Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({...formData, status: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="On Leave">On Leave</option>
                  <option value="Terminated">Terminated</option>
                </select>
              </div>
            </div>
          </div>

          {/* Employment Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
              Employment Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Contract Start Date
                </label>
                <input
                  type="date"
                  value={formData.contractStart}
                  onChange={(e) => setFormData({...formData, contractStart: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reporting Manager
                </label>
                <input
                  type="text"
                  value={formData.reportingManager}
                  onChange={(e) => setFormData({...formData, reportingManager: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Manager's name"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200 bg-gray-50 -mx-6 -mb-6 px-6 py-4 rounded-b-lg">
             <button
               type="button"
               onClick={onCancel}
               className="px-6 py-2.5 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-colors font-medium"
             >
               Cancel
             </button>
             <button
               onClick={handleSubmit}
               className="px-8 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors font-medium flex items-center space-x-2"
             >
               <Save className="w-4 h-4" />
               <span>{employee ? 'Update Employee' : 'Save Employee'}</span>
             </button>
           </div>
        </div>
      </div>
    </div>
  );
};

// Leave Request Form Component
const LeaveRequestForm = ({ request = null, onSave, onCancel }) => {
  const [formData, setFormData] = useState(request || {
    employee: '',
    type: '',
    startDate: '',
    endDate: '',
    reason: '',
    status: 'Pending'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const startDate = new Date(formData.startDate);
    const endDate = new Date(formData.endDate);
    const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;

    // Map to backend model
    const leaveData = {
      employee: formData.employee,
      type: formData.type,
      startDate: formData.startDate,
      endDate: formData.endDate,
      reason: formData.reason,
      status: formData.status,
      days: days,
      id: request?.id // Keep existing ID for updates
    };

    onSave(leaveData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-2xl">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">
              {request ? 'Edit Leave Request' : 'New Leave Request'}
            </h2>
            <button onClick={onCancel} className="p-2 hover:bg-gray-100 rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Employee *
              </label>
              <input
                type="text"
                value={formData.employee}
                onChange={(e) => setFormData({...formData, employee: e.target.value})}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Leave Type *
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({...formData, type: e.target.value})}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Select Type</option>
                <option value="Annual Leave">Annual Leave</option>
                <option value="Sick Leave">Sick Leave</option>
                <option value="Personal Leave">Personal Leave</option>
                <option value="Maternity Leave">Maternity Leave</option>
                <option value="Emergency Leave">Emergency Leave</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Start Date *
              </label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                End Date *
              </label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Reason *
            </label>
            <textarea
              value={formData.reason}
              onChange={(e) => setFormData({...formData, reason: e.target.value})}
              rows="3"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Submit Request
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Travel Request Form Component
const TravelRequestForm = ({ request = null, onSave, onCancel }) => {
  const [formData, setFormData] = useState(request || {
    employee: '',
    destination: '',
    purpose: '',
    departure: '',
    returnDate: '',
    type: 'Business',
    flightRequired: false,
    hotelRequired: false,
    visaRequired: false,
    status: 'Pending'
  });

  const handleSubmit = (e) => {
    e.preventDefault();

    // Validate required fields
    if (!formData.employee || !formData.destination || !formData.purpose || !formData.departure || !formData.returnDate) {
      alert('Please fill in all required fields');
      return;
    }

    // Ensure boolean fields are properly set
    const travelData = {
      employee: formData.employee,
      destination: formData.destination,
      purpose: formData.purpose,
      departure: formData.departure,
      returnDate: formData.returnDate,
      type: formData.type || 'Business',
      flightRequired: formData.flightRequired || false,
      hotelRequired: formData.hotelRequired || false,
      visaRequired: formData.visaRequired || false,
      status: formData.status || 'Pending',
      id: request?.id // Keep existing ID for updates, don't generate new one
    };

    onSave(travelData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-2xl">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">
              {request ? 'Edit Travel Request' : 'New Travel Request'}
            </h2>
            <button onClick={onCancel} className="p-2 hover:bg-gray-100 rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Employee *
              </label>
              <input
                type="text"
                value={formData.employee}
                onChange={(e) => setFormData({...formData, employee: e.target.value})}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Destination *
              </label>
              <input
                type="text"
                value={formData.destination}
                onChange={(e) => setFormData({...formData, destination: e.target.value})}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Travel Type *
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({...formData, type: e.target.value})}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="Business">Business</option>
                <option value="Transfer">Transfer</option>
                <option value="Training">Training</option>
                <option value="Personal">Personal</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Purpose *
              </label>
              <input
                type="text"
                value={formData.purpose}
                onChange={(e) => setFormData({...formData, purpose: e.target.value})}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Departure Date *
              </label>
              <input
                type="date"
                value={formData.departure}
                onChange={(e) => setFormData({...formData, departure: e.target.value})}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Return Date *
              </label>
              <input
                type="date"
                value={formData.returnDate}
                onChange={(e) => setFormData({...formData, returnDate: e.target.value})}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">Services Required</label>
            <div className="grid grid-cols-3 gap-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.flightRequired}
                  onChange={(e) => setFormData({...formData, flightRequired: e.target.checked})}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-700">Flight Booking</span>
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.hotelRequired}
                  onChange={(e) => setFormData({...formData, hotelRequired: e.target.checked})}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-700">Hotel Booking</span>
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.visaRequired}
                  onChange={(e) => setFormData({...formData, visaRequired: e.target.checked})}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-700">Visa Assistance</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Submit Request
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Employee Management Page
const EmployeeManagement = ({ employees, onAddEmployee, onEditEmployee, onDeleteEmployee }) => {
  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [viewingEmployee, setViewingEmployee] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('');
  const [filterLocation, setFilterLocation] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [employeesPerPage] = useState(10);

  const filteredEmployees = employees.filter(employee => {
    return (
      employee.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (filterDepartment === '' || employee.department === filterDepartment) &&
      (filterLocation === '' || employee.location === filterLocation)
    );
  });

  // Pagination
  const indexOfLastEmployee = currentPage * employeesPerPage;
  const indexOfFirstEmployee = indexOfLastEmployee - employeesPerPage;
  const currentEmployees = filteredEmployees.slice(indexOfFirstEmployee, indexOfLastEmployee);
  const totalPages = Math.ceil(filteredEmployees.length / employeesPerPage);

  const handleSaveEmployee = async (employeeData) => {
    try {
      if (editingEmployee) {
        await onEditEmployee(employeeData);
      } else {
        await onAddEmployee(employeeData);
      }
      setShowForm(false);
      setEditingEmployee(null);
    } catch (error) {
      console.error('Error saving employee:', error);
      alert('Error saving employee. Please try again.');
    }
  };

  const handleDeleteEmployee = async (employeeId) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        await onDeleteEmployee(employeeId);
      } catch (error) {
        console.error('Error deleting employee:', error);
        alert('Error deleting employee. Please try again.');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Employee Management</h2>
          <p className="text-gray-600">Manage staff across multiple properties</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add Employee</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search employees..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={filterDepartment}
            onChange={(e) => setFilterDepartment(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Departments</option>
            <option value="Financial">Financial</option>
            <option value="PA to Chairman">PA to Chairman</option>
            <option value="House Management">House Management</option>
            <option value="Fleet Management">Fleet Management</option>
          </select>
          <select
            value={filterLocation}
            onChange={(e) => setFilterLocation(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Locations</option>
            <option value="Muscat">Muscat</option>
            <option value="Dubai">Dubai</option>
            <option value="London">London</option>
            <option value="Abroad">Abroad</option>
          </select>
          <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 flex items-center space-x-2">
            <Filter className="w-4 h-4" />
            <span>More Filters</span>
          </button>
        </div>
      </div>

      {/* Employee Directory */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900">Employee Directory</h3>
            <span className="text-sm text-gray-500">{filteredEmployees.length} employees</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Employee
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Employee ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Department
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {currentEmployees.length > 0 ? currentEmployees.map((employee) => (
                <tr key={employee.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                        <span className="text-white font-medium text-sm">
                          {employee.avatar || employee.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                        </span>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">
                          {employee.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {employee.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {employee.employeeId || `EMP-${employee.id}`}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {employee.department}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {employee.role || employee.designation}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      employee.status === 'Active' ? 'bg-green-100 text-green-800' :
                      employee.status === 'On Leave' ? 'bg-yellow-100 text-yellow-800' :
                      employee.status === 'Inactive' ? 'bg-gray-100 text-gray-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {employee.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setViewingEmployee(employee)}
                        className="p-1 text-gray-600 hover:text-blue-600"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setEditingEmployee(employee);
                          setShowForm(true);
                        }}
                        className="p-1 text-gray-600 hover:text-green-600"
                        title="Edit Employee"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteEmployee(employee.id)}
                        className="p-1 text-gray-600 hover:text-red-600"
                        title="Delete Employee"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                    No employees found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-3 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Showing {indexOfFirstEmployee + 1} to {Math.min(indexOfLastEmployee, filteredEmployees.length)} of {filteredEmployees.length} employees
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <span className="text-sm text-gray-700">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {showForm && (
        <EmployeeForm
          employee={editingEmployee}
          onSave={handleSaveEmployee}
          onCancel={() => {
            setShowForm(false);
            setEditingEmployee(null);
          }}
        />
      )}

      {/* View Employee Details Modal */}
      {viewingEmployee && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-medium text-lg">
                      {viewingEmployee.avatar || viewingEmployee.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">
                      {viewingEmployee.name}
                    </h2>
                    <p className="text-sm text-gray-600">
                      {viewingEmployee.role || viewingEmployee.designation} • {viewingEmployee.department}
                    </p>
                  </div>
                </div>
                <button onClick={() => setViewingEmployee(null)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Employee ID
                  </label>
                  <p className="text-sm text-gray-900 bg-gray-50 px-3 py-2 rounded-lg">
                    {viewingEmployee.employeeId || `EMP-${viewingEmployee.id}`}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status
                  </label>
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                    viewingEmployee.status === 'Active' ? 'bg-green-100 text-green-800' :
                    viewingEmployee.status === 'On Leave' ? 'bg-yellow-100 text-yellow-800' :
                    viewingEmployee.status === 'Inactive' ? 'bg-gray-100 text-gray-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {viewingEmployee.status}
                  </span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email
                  </label>
                  <p className="text-sm text-gray-900 bg-gray-50 px-3 py-2 rounded-lg">
                    {viewingEmployee.email || 'Not provided'}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone
                  </label>
                  <p className="text-sm text-gray-900 bg-gray-50 px-3 py-2 rounded-lg">
                    {viewingEmployee.phone || 'Not provided'}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Department
                  </label>
                  <p className="text-sm text-gray-900 bg-gray-50 px-3 py-2 rounded-lg">
                    {viewingEmployee.department}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Location
                  </label>
                  <p className="text-sm text-gray-900 bg-gray-50 px-3 py-2 rounded-lg">
                    {viewingEmployee.location}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Joining Date
                  </label>
                  <p className="text-sm text-gray-900 bg-gray-50 px-3 py-2 rounded-lg">
                    {viewingEmployee.joinDate || viewingEmployee.contractStart || 'Not specified'}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Reporting Manager
                  </label>
                  <p className="text-sm text-gray-900 bg-gray-50 px-3 py-2 rounded-lg">
                    {viewingEmployee.reportingManager || 'Not assigned'}
                  </p>
                </div>
              </div>

              {/* Additional Information */}
              {(viewingEmployee.dateOfBirth || viewingEmployee.gender || viewingEmployee.address) && (
                <div className="border-t pt-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Additional Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {viewingEmployee.dateOfBirth && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Date of Birth
                        </label>
                        <p className="text-sm text-gray-900 bg-gray-50 px-3 py-2 rounded-lg">
                          {viewingEmployee.dateOfBirth}
                        </p>
                      </div>
                    )}
                    {viewingEmployee.gender && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Gender
                        </label>
                        <p className="text-sm text-gray-900 bg-gray-50 px-3 py-2 rounded-lg">
                          {viewingEmployee.gender}
                        </p>
                      </div>
                    )}
                    {viewingEmployee.address && (
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Address
                        </label>
                        <p className="text-sm text-gray-900 bg-gray-50 px-3 py-2 rounded-lg">
                          {viewingEmployee.address}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end space-x-3 p-6 border-t border-gray-200 bg-gray-50 -mx-6 -mb-6 rounded-b-xl">
              <button
                onClick={() => setViewingEmployee(null)}
                className="px-6 py-2.5 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setEditingEmployee(viewingEmployee);
                  setViewingEmployee(null);
                  setShowForm(true);
                }}
                className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors font-medium"
              >
                Edit Employee
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

// Leave Management Page
const LeaveManagement = ({ leaveRequests, onAddRequest, onEditRequest, onDeleteRequest, onApproveRequest }) => {
  const [showForm, setShowForm] = useState(false);
  const [editingRequest, setEditingRequest] = useState(null);
  const [viewingRequest, setViewingRequest] = useState(null);
  const [loadingView, setLoadingView] = useState(false);
  const [activeView, setActiveView] = useState('dashboard');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const handleSaveRequest = async (requestData) => {
    try {
      if (editingRequest) {
        await onEditRequest(requestData);
      } else {
        await onAddRequest(requestData);
      }
      setShowForm(false);
      setEditingRequest(null);
    } catch (error) {
      console.error('Error saving leave request:', error);
      alert('Error saving leave request. Please try again.');
    }
  };

  const handleApprove = async (requestId, status) => {
    try {
      await onApproveRequest(requestId, status);
    } catch (error) {
      console.error('Error approving leave request:', error);
      alert('Error updating leave request. Please try again.');
    }
  };

  const handleDelete = async (requestId) => {
    if (window.confirm('Are you sure you want to delete this leave request?')) {
      try {
        await onDeleteRequest(requestId);
      } catch (error) {
        console.error('Error deleting leave request:', error);
        alert('Error deleting leave request. Please try again.');
      }
    }
  };

  const handleViewRequest = async (requestId) => {
    setLoadingView(true);
    try {
      const response = await fetch(`http://localhost:8000/api/leave-requests/${requestId}`);
      if (response.ok) {
        const requestData = await response.json();
        setViewingRequest(requestData);
      } else {
        console.error('Failed to fetch leave request details');
        alert('Failed to load leave request details. Please try again.');
      }
    } catch (error) {
      console.error('Error fetching leave request:', error);
      alert('Error loading leave request details. Please check your connection.');
    } finally {
      setLoadingView(false);
    }
  };

  const pendingRequests = leaveRequests.filter(req => req.status === 'Pending');
  const approvedRequests = leaveRequests.filter(req => req.status === 'Approved');

  // Calendar view data
  const getDaysInMonth = (month, year) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getLeaveRequestsForDate = (date) => {
    return leaveRequests.filter(req => {
      const startDate = new Date(req.startDate);
      const endDate = new Date(req.endDate);
      return date >= startDate && date <= endDate;
    });
  };

  const renderCalendar = () => {
    const daysInMonth = getDaysInMonth(selectedMonth, selectedYear);
    const firstDay = new Date(selectedYear, selectedMonth, 1).getDay();
    const days = [];

    // Empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-20 border border-gray-200"></div>);
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(selectedYear, selectedMonth, day);
      const leaveRequestsForDay = getLeaveRequestsForDate(date);

      days.push(
        <div key={day} className="h-20 border border-gray-200 p-1 overflow-hidden">
          <div className="text-xs font-medium text-gray-700 mb-1">{day}</div>
          <div className="space-y-1">
            {leaveRequestsForDay.slice(0, 2).map((req, index) => (
              <div
                key={req.id}
                className={`text-xs p-1 rounded truncate ${
                  req.status === 'Approved' ? 'bg-green-100 text-green-800' :
                  req.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}
                title={`${req.employee}: ${req.type}`}
              >
                {req.employee.split(' ')[0]}
              </div>
            ))}
            {leaveRequestsForDay.length > 2 && (
              <div className="text-xs text-gray-500">+{leaveRequestsForDay.length - 2} more</div>
            )}
          </div>
        </div>
      );
    }

    return days;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Leave Management</h2>
          <p className="text-gray-600">Handle leave requests and approvals</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setActiveView(activeView === 'calendar' ? 'dashboard' : 'calendar')}
            className={`px-4 py-2 border rounded-lg flex items-center space-x-2 ${
              activeView === 'calendar'
                ? 'border-blue-500 bg-blue-50 text-blue-700'
                : 'border-gray-300 hover:bg-gray-50'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>{activeView === 'calendar' ? 'List View' : 'Calendar View'}</span>
          </button>
          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>New Leave Request</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Calendar className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Requests</p>
              <p className="text-2xl font-bold text-gray-900">{leaveRequests.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-gray-900">{pendingRequests.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Approved</p>
              <p className="text-2xl font-bold text-gray-900">{approvedRequests.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg">
              <AlertCircle className="w-6 h-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Rejected</p>
              <p className="text-2xl font-bold text-gray-900">
                {leaveRequests.filter(req => req.status === 'Rejected').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {activeView === 'dashboard' ? (
        <>
          {/* Pending Approvals */}
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="p-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Pending Approvals</h3>
            </div>
            <div className="p-4 space-y-4">
              {pendingRequests.map((request) => (
                <div key={request.id} className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-sm font-medium text-gray-900">{request.employee}</h4>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                          {request.status}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-xs text-gray-500">
                        <div className="flex items-center space-x-1">
                          <Calendar className="w-3 h-3" />
                          <span>{request.startDate} - {request.endDate}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="w-3 h-3" />
                          <span>{request.days || Math.ceil((new Date(request.endDate) - new Date(request.startDate)) / (1000 * 60 * 60 * 24)) + 1} days</span>
                        </div>
                        <div className="col-span-2">
                          <span className="text-gray-900">{request.type}</span>
                          <p className="text-gray-500 mt-1">{request.reason}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 ml-4">
                      <button
                        onClick={() => handleApprove(request.id, 'Approved')}
                        className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleApprove(request.id, 'Rejected')}
                        className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {pendingRequests.length === 0 && (
                <p className="text-center text-gray-500 py-8">No pending requests</p>
              )}
            </div>
          </div>
        </>
      ) : (
        /* Calendar View */
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Leave Calendar</h3>
              <div className="flex items-center space-x-4">
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                  className="px-3 py-2 border border-gray-200 rounded-lg"
                >
                  {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((month, index) => (
                    <option key={month} value={index}>{month}</option>
                  ))}
                </select>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                  className="px-3 py-2 border border-gray-200 rounded-lg"
                >
                  {[2023, 2024, 2025, 2026].map(year => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          <div className="p-4">
            {/* Calendar Header */}
            <div className="grid grid-cols-7 gap-1 mb-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="p-2 text-center text-sm font-medium text-gray-700">
                  {day}
                </div>
              ))}
            </div>
            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1">
              {renderCalendar()}
            </div>
          </div>
        </div>
      )}

      {/* All Leave Requests */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">All Leave Requests</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Employee
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Duration
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Days
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {leaveRequests.map((request) => (
                <tr key={request.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {request.employee}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {request.type}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {request.startDate} - {request.endDate}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {request.days}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      request.status === 'Approved' ? 'bg-green-100 text-green-800' :
                      request.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {request.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleViewRequest(request.id)}
                        className="p-1 text-gray-600 hover:text-blue-600"
                        title="View Details"
                        disabled={loadingView}
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setEditingRequest(request);
                          setShowForm(true);
                        }}
                        className="p-1 text-gray-600 hover:text-green-600"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(request.id)}
                        className="p-1 text-gray-600 hover:text-red-600"
                        title="Delete Request"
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

      {showForm && (
        <LeaveRequestForm
          request={editingRequest}
          onSave={handleSaveRequest}
          onCancel={() => {
            setShowForm(false);
            setEditingRequest(null);
          }}
        />
      )}
    </div>
  );
};

// Travel Desk Page
const TravelDesk = ({ travelRequests, onAddRequest, onEditRequest, onDeleteRequest }) => {
  const [showForm, setShowForm] = useState(false);
  const [editingRequest, setEditingRequest] = useState(null);
  const [viewingRequest, setViewingRequest] = useState(null);
  const [showReport, setShowReport] = useState(false);

  const handleSaveRequest = async (requestData) => {
    try {
      if (editingRequest) {
        await onEditRequest(requestData);
      } else {
        await onAddRequest(requestData);
      }
      setShowForm(false);
      setEditingRequest(null);
      // The parent component will handle state updates
    } catch (error) {
      console.error('Error saving travel request:', error);
      alert('Error saving travel request. Please try again.');
    }
  };

  const handleProcessRequest = async (requestId, status) => {
    try {
      // Find the existing request
      const existingRequest = travelRequests.find(req => req.id === requestId);
      if (!existingRequest) return;

      // Update with processing info
      const updatedRequest = {
        ...existingRequest,
        status: status,
        processedBy: 'Travel Coordinator', // In a real app, this would be the current user
        processedDate: new Date().toISOString().split('T')[0]
      };

      const response = await fetch(`http://localhost:8000/api/travel-requests/${requestId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedRequest)
      });
      if (response.ok) {
        // Update local state
        const updatedRequests = travelRequests.map(req =>
          req.id === requestId ? updatedRequest : req
        );
        // Since we don't have direct access to setTravelRequests, we'll need to trigger a refetch
        window.location.reload(); // Temporary solution - in a real app, you'd use a proper state management
      }
    } catch (error) {
      console.error('Error processing travel request:', error);
      alert('Error processing travel request. Please try again.');
    }
  };

  const handleDelete = async (requestId) => {
    if (window.confirm('Are you sure you want to delete this travel request?')) {
      try {
        await onDeleteRequest(requestId);
      } catch (error) {
        console.error('Error deleting travel request:', error);
        alert('Error deleting travel request. Please try again.');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Travel Desk</h2>
          <p className="text-gray-600">Manage travel requests and bookings</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowReport(true)}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center space-x-2"
          >
            <FileText className="w-4 h-4" />
            <span>Reports</span>
          </button>
          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
          >
            <Plane className="w-4 h-4" />
            <span>New Travel Request</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Plane className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Requests</p>
              <p className="text-2xl font-bold text-gray-900">{travelRequests.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-gray-900">
                {travelRequests.filter(req => req.status === 'Pending').length}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Confirmed</p>
              <p className="text-2xl font-bold text-gray-900">
                {travelRequests.filter(req => req.status === 'Confirmed').length}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Globe className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Countries</p>
              <p className="text-2xl font-bold text-gray-900">
                {new Set(travelRequests.map(req => req.destination)).size}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Travel Requests Grid */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Travel Requests</h3>
        </div>
        <div className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {travelRequests.map((request) => (
              <div key={request.id} className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-medium text-gray-900">{request.employee}</h4>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                    request.status === 'Confirmed' ? 'bg-green-100 text-green-800' :
                    request.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {request.status}
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-900">{request.destination}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-900">
                      {request.departure} - {request.returnDate}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Briefcase className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-900">{request.type}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">{request.purpose}</p>
                </div>
                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setViewingRequest(request)}
                      className="p-1 text-gray-600 hover:text-blue-600"
                      title="View Details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        setEditingRequest(request);
                        setShowForm(true);
                      }}
                      className="p-1 text-gray-600 hover:text-green-600"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(request.id)}
                      className="p-1 text-gray-600 hover:text-red-600"
                      title="Delete Request"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  {request.status === 'Pending' && (
                    <div className="flex space-x-1">
                      <button
                        onClick={() => handleProcessRequest(request.id, 'Confirmed')}
                        className="px-2 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700"
                      >
                        Confirm
                      </button>
                      <button
                        onClick={() => handleProcessRequest(request.id, 'Cancelled')}
                        className="px-2 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
          {travelRequests.length === 0 && (
            <div className="text-center py-12">
              <Plane className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Travel Requests</h3>
              <p className="text-gray-500">Get started by creating your first travel request</p>
            </div>
          )}
        </div>
      </div>

      {showForm && (
        <TravelRequestForm
          request={editingRequest}
          onSave={handleSaveRequest}
          onCancel={() => {
            setShowForm(false);
            setEditingRequest(null);
          }}
        />
      )}

      {/* View Travel Request Modal */}
      {viewingRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-pink-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full flex items-center justify-center">
                    <Plane className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">
                      Travel Request Details
                    </h2>
                    <p className="text-sm text-gray-600">
                      Request ID: {viewingRequest.id}
                    </p>
                  </div>
                </div>
                <button onClick={() => setViewingRequest(null)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Employee Name
                  </label>
                  <p className="text-lg text-gray-900 bg-gray-50 px-3 py-2 rounded-lg">
                    {viewingRequest.employee}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Travel Type
                  </label>
                  <p className="text-lg text-gray-900 bg-gray-50 px-3 py-2 rounded-lg">
                    {viewingRequest.type}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Destination
                  </label>
                  <p className="text-sm text-gray-900 bg-gray-50 px-3 py-2 rounded-lg">
                    {viewingRequest.destination}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Purpose
                  </label>
                  <p className="text-sm text-gray-900 bg-gray-50 px-3 py-2 rounded-lg">
                    {viewingRequest.purpose}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Departure Date
                  </label>
                  <p className="text-sm text-gray-900 bg-gray-50 px-3 py-2 rounded-lg">
                    {viewingRequest.departure}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Return Date
                  </label>
                  <p className="text-sm text-gray-900 bg-gray-50 px-3 py-2 rounded-lg">
                    {viewingRequest.returnDate}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status
                  </label>
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                    viewingRequest.status === 'Confirmed' ? 'bg-green-100 text-green-800' :
                    viewingRequest.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {viewingRequest.status}
                  </span>
                </div>
              </div>

              {/* Services Required */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Services Required
                </label>
                <div className="grid grid-cols-3 gap-4">
                  <div className={`p-3 rounded-lg border-2 ${
                    viewingRequest.flightRequired ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-gray-50'
                  }`}>
                    <div className="flex items-center space-x-2">
                      <div className={`w-4 h-4 rounded ${
                        viewingRequest.flightRequired ? 'bg-green-500' : 'bg-gray-300'
                      }`}></div>
                      <span className="text-sm font-medium">Flight Booking</span>
                    </div>
                  </div>
                  <div className={`p-3 rounded-lg border-2 ${
                    viewingRequest.hotelRequired ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-gray-50'
                  }`}>
                    <div className="flex items-center space-x-2">
                      <div className={`w-4 h-4 rounded ${
                        viewingRequest.hotelRequired ? 'bg-green-500' : 'bg-gray-300'
                      }`}></div>
                      <span className="text-sm font-medium">Hotel Booking</span>
                    </div>
                  </div>
                  <div className={`p-3 rounded-lg border-2 ${
                    viewingRequest.visaRequired ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-gray-50'
                  }`}>
                    <div className="flex items-center space-x-2">
                      <div className={`w-4 h-4 rounded ${
                        viewingRequest.visaRequired ? 'bg-green-500' : 'bg-gray-300'
                      }`}></div>
                      <span className="text-sm font-medium">Visa Assistance</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Processing Information */}
              {(viewingRequest.processedBy || viewingRequest.processedDate) && (
                <div className="border-t pt-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Processing Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {viewingRequest.processedBy && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Processed By
                        </label>
                        <p className="text-sm text-gray-900 bg-gray-50 px-3 py-2 rounded-lg">
                          {viewingRequest.processedBy}
                        </p>
                      </div>
                    )}
                    {viewingRequest.processedDate && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Processed Date
                        </label>
                        <p className="text-sm text-gray-900 bg-gray-50 px-3 py-2 rounded-lg">
                          {viewingRequest.processedDate}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end space-x-3 p-6 border-t border-gray-200 bg-gray-50 -mx-6 -mb-6 rounded-b-xl">
              <button
                onClick={() => setViewingRequest(null)}
                className="px-6 py-2.5 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setEditingRequest(viewingRequest);
                  setViewingRequest(null);
                  setShowForm(true);
                }}
                className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors font-medium"
              >
                Edit Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Travel Report Modal */}
      {showReport && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-pink-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full flex items-center justify-center">
                    <FileText className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">
                      Travel Report Summary
                    </h2>
                    <p className="text-sm text-gray-600">
                      Generated on {new Date().toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <button onClick={() => setShowReport(false)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Summary Statistics */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-gradient-to-r from-purple-500 to-pink-600 rounded-lg p-4 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-purple-100 text-sm">Total Requests</p>
                      <p className="text-2xl font-bold">{travelRequests.length}</p>
                    </div>
                    <Plane className="w-8 h-8 text-purple-200" />
                  </div>
                </div>
                <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-lg p-4 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-green-100 text-sm">Confirmed</p>
                      <p className="text-2xl font-bold">
                        {travelRequests.filter(req => req.status === 'Confirmed').length}
                      </p>
                    </div>
                    <CheckCircle className="w-8 h-8 text-green-200" />
                  </div>
                </div>
                <div className="bg-gradient-to-r from-yellow-500 to-orange-600 rounded-lg p-4 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-yellow-100 text-sm">Pending</p>
                      <p className="text-2xl font-bold">
                        {travelRequests.filter(req => req.status === 'Pending').length}
                      </p>
                    </div>
                    <Clock className="w-8 h-8 text-yellow-200" />
                  </div>
                </div>
                <div className="bg-gradient-to-r from-blue-500 to-cyan-600 rounded-lg p-4 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-100 text-sm">Destinations</p>
                      <p className="text-2xl font-bold">
                        {new Set(travelRequests.map(req => req.destination)).size}
                      </p>
                    </div>
                    <Globe className="w-8 h-8 text-blue-200" />
                  </div>
                </div>
              </div>

              {/* Upcoming Trips */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Upcoming Trips</h3>
                <div className="space-y-3">
                  {travelRequests
                    .filter(req => req.status === 'Confirmed' && new Date(req.departure) > new Date())
                    .sort((a, b) => new Date(a.departure) - new Date(b.departure))
                    .slice(0, 5)
                    .map((request) => (
                      <div key={request.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                            <Plane className="w-4 h-4 text-purple-600" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {request.employee} - {request.destination}
                            </p>
                            <p className="text-xs text-gray-500">
                              {request.departure} to {request.returnDate}
                            </p>
                          </div>
                        </div>
                        <span className="text-sm text-gray-600">{request.type}</span>
                      </div>
                    ))}
                  {travelRequests.filter(req => req.status === 'Confirmed' && new Date(req.departure) > new Date()).length === 0 && (
                    <p className="text-center text-gray-500 py-4">No upcoming trips</p>
                  )}
                </div>
              </div>

              {/* Recent Activity */}
              <div className="bg-white border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
                <div className="space-y-3">
                  {travelRequests
                    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
                    .slice(0, 10)
                    .map((request) => (
                      <div key={request.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                            request.status === 'Confirmed' ? 'bg-green-100' :
                            request.status === 'Pending' ? 'bg-yellow-100' : 'bg-red-100'
                          }`}>
                            <Plane className={`w-4 h-4 ${
                              request.status === 'Confirmed' ? 'text-green-600' :
                              request.status === 'Pending' ? 'text-yellow-600' : 'text-red-600'
                            }`} />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {request.employee} - {request.destination}
                            </p>
                            <p className="text-xs text-gray-500">
                              {request.purpose} • {request.status}
                            </p>
                          </div>
                        </div>
                        <span className="text-xs text-gray-400">
                          {request.createdAt ? new Date(request.createdAt).toLocaleDateString() : 'N/A'}
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 p-6 border-t border-gray-200 bg-gray-50 -mx-6 -mb-6 rounded-b-xl">
              <button
                onClick={() => setShowReport(false)}
                className="px-6 py-2.5 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                Close
              </button>
              <button
                onClick={() => {
                  // In a real app, this would generate and download a PDF/Excel report
                  alert('Report download feature would be implemented here');
                }}
                className="px-6 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-colors font-medium flex items-center space-x-2"
              >
                <Download className="w-4 h-4" />
                <span>Download Report</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Main HR Dashboard Component
const HRDashboard = ({ activeDashboard }) => {
  const getInitialTab = () => {
    switch (activeDashboard) {
      case 'employee-management':
        return 'employees';
      case 'leave-management':
        return 'leave';
      case 'travel-desk':
        return 'travel';
      default:
        return 'overview';
    }
  };

  const [activeTab, setActiveTab] = useState(getInitialTab());
  const [loading, setLoading] = useState(true);

  // Data states
  const [employees, setEmployees] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [travelRequests, setTravelRequests] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [employeesRes, leaveRes, travelRes] = await Promise.all([
          fetch('http://localhost:8000/api/employees/'),
          fetch('http://localhost:8000/api/leave-requests/'),
          fetch('http://localhost:8000/api/travel-requests/')
        ]);

        const employeesData = await employeesRes.json();
        const leaveData = await leaveRes.json();
        const travelData = await travelRes.json();

        setEmployees(employeesData);
        setLeaveRequests(leaveData);
        setTravelRequests(travelData);
      } catch (error) {
        console.error('Error fetching data:', error);
        // Set empty arrays on error to prevent blank page
        setEmployees([]);
        setLeaveRequests([]);
        setTravelRequests([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    setActiveTab(getInitialTab());
  }, [activeDashboard]);




  // CRUD Operations
  const handleAddEmployee = async (employeeData) => {
    try {
      const response = await fetch('http://localhost:8000/api/employees/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(employeeData)
      });
      if (response.ok) {
        const newEmployee = await response.json();
        setEmployees([...employees, newEmployee]);
      }
    } catch (error) {
      console.error('Error adding employee:', error);
    }
  };

  const handleEditEmployee = async (employeeData) => {
    try {
      const response = await fetch(`http://localhost:8000/api/employees/${employeeData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(employeeData)
      });
      if (response.ok) {
        setEmployees(employees.map(emp => emp.id === employeeData.id ? employeeData : emp));
      }
    } catch (error) {
      console.error('Error updating employee:', error);
    }
  };

  const handleDeleteEmployee = async (employeeId) => {
    try {
      const response = await fetch(`http://localhost:8000/api/employees/${employeeId}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        setEmployees(employees.filter(emp => emp.id !== employeeId));
      }
    } catch (error) {
      console.error('Error deleting employee:', error);
    }
  };

  const handleAddLeaveRequest = async (requestData) => {
    try {
      const response = await fetch('http://localhost:8000/api/leave-requests/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestData)
      });
      if (response.ok) {
        const newRequest = await response.json();
        setLeaveRequests([...leaveRequests, newRequest]);
      }
    } catch (error) {
      console.error('Error adding leave request:', error);
    }
  };

  const handleEditLeaveRequest = async (requestData) => {
    try {
      const response = await fetch(`http://localhost:8000/api/leave-requests/${requestData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestData)
      });
      if (response.ok) {
        setLeaveRequests(leaveRequests.map(req => req.id === requestData.id ? requestData : req));
      }
    } catch (error) {
      console.error('Error updating leave request:', error);
    }
  };

  const handleDeleteLeaveRequest = async (requestId) => {
    try {
      const response = await fetch(`http://localhost:8000/api/leave-requests/${requestId}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        setLeaveRequests(leaveRequests.filter(req => req.id !== requestId));
      }
    } catch (error) {
      console.error('Error deleting leave request:', error);
    }
  };

  const handleApproveLeaveRequest = async (requestId, status) => {
    try {
      // Find the existing request to get all data
      const existingRequest = leaveRequests.find(req => req.id === requestId);
      if (!existingRequest) return;

      // Update with approval info
      const updatedRequest = {
        ...existingRequest,
        status: status,
        approvedBy: 'Manager', // In a real app, this would be the current user
        approvedDate: new Date().toISOString().split('T')[0]
      };

      const response = await fetch(`http://localhost:8000/api/leave-requests/${requestId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedRequest)
      });
      if (response.ok) {
        setLeaveRequests(leaveRequests.map(req =>
          req.id === requestId ? updatedRequest : req
        ));
      }
    } catch (error) {
      console.error('Error approving leave request:', error);
    }
  };

  const handleAddTravelRequest = async (requestData) => {
    try {
      const response = await fetch('http://localhost:8000/api/travel-requests/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestData)
      });
      if (response.ok) {
        const newRequest = await response.json();
        setTravelRequests([...travelRequests, newRequest]);
      }
    } catch (error) {
      console.error('Error adding travel request:', error);
    }
  };

  const handleEditTravelRequest = async (requestData) => {
    try {
      const response = await fetch(`http://localhost:8000/api/travel-requests/${requestData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestData)
      });
      if (response.ok) {
        setTravelRequests(travelRequests.map(req => req.id === requestData.id ? requestData : req));
      }
    } catch (error) {
      console.error('Error updating travel request:', error);
    }
  };

  const handleDeleteTravelRequest = async (requestId) => {
    try {
      const response = await fetch(`http://localhost:8000/api/travel-requests/${requestId}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        setTravelRequests(travelRequests.filter(req => req.id !== requestId));
      }
    } catch (error) {
      console.error('Error deleting travel request:', error);
    }
  };

  const hrStats = [
    {
      title: "Total Employees",
      value: employees.length.toString(),
      change: "+3",
      icon: Users,
      color: "from-blue-500 to-cyan-600"
    },
    {
      title: "Active Leave",
      value: leaveRequests.filter(req => req.status === 'Approved').length.toString(),
      change: "-2",
      icon: Calendar,
      color: "from-green-500 to-emerald-600"
    },
    {
      title: "Travel Bookings",
      value: travelRequests.length.toString(),
      change: "+4",
      icon: Plane,
      color: "from-purple-500 to-violet-600"
    },
    {
      title: "Office Support",
      value: "8",
      change: "+1",
      icon: Home,
      color: "from-orange-500 to-red-600"
    }
  ];

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'employees', label: 'Employee Management' },
    { id: 'leave', label: 'Leave Management' },
    { id: 'travel', label: 'Travel Desk' }
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'employees':
        return (
          <EmployeeManagement
            employees={employees}
            onAddEmployee={handleAddEmployee}
            onEditEmployee={handleEditEmployee}
            onDeleteEmployee={handleDeleteEmployee}
          />
        );
      case 'leave':
        return (
          <LeaveManagement
            leaveRequests={leaveRequests}
            onAddRequest={handleAddLeaveRequest}
            onEditRequest={handleEditLeaveRequest}
            onDeleteRequest={handleDeleteLeaveRequest}
            onApproveRequest={handleApproveLeaveRequest}
          />
        );
      case 'travel':
        return (
          <TravelDesk
            travelRequests={travelRequests}
            onAddRequest={handleAddTravelRequest}
            onEditRequest={handleEditTravelRequest}
            onDeleteRequest={handleDeleteTravelRequest}
          />
        );
      default:
        return (
          <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {hrStats.map((stat, index) => {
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

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Employee Overview */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Recent Employees
                  </h2>
                  <button 
                    onClick={() => setActiveTab('employees')}
                    className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                  >
                    View All
                  </button>
                </div>
                <div className="space-y-4">
                  {employees.slice(0, 3).map((employee) => (
                    <div key={employee.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                          <span className="text-white font-medium text-sm">
                            {employee.avatar}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {employee.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {employee.position} • {employee.department}
                          </p>
                        </div>
                      </div>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        employee.status === 'Active' ? 'bg-green-100 text-green-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {employee.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Leave Overview */}
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Recent Leave Requests
                  </h2>
                  <button 
                    onClick={() => setActiveTab('leave')}
                    className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                  >
                    View All
                  </button>
                </div>
                <div className="space-y-4">
                  {leaveRequests.slice(0, 3).map((request) => (
                    <div key={request.id} className="p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-sm font-medium text-gray-900">
                          {request.employee}
                        </h3>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                          request.status === 'Approved' ? 'bg-green-100 text-green-800' :
                          request.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {request.status}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500">{request.type} • {request.days} days</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Quick Actions
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <button 
                  onClick={() => setActiveTab('employees')}
                  className="p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors text-center"
                >
                  <UserPlus className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-900">Add Employee</p>
                </button>
                <button 
                  onClick={() => setActiveTab('leave')}
                  className="p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors text-center"
                >
                  <Calendar className="w-6 h-6 text-green-600 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-900">Process Leave</p>
                </button>
                <button 
                  onClick={() => setActiveTab('travel')}
                  className="p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors text-center"
                >
                  <Plane className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-900">Book Travel</p>
                </button>
                <button className="p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors text-center">
                  <Home className="w-6 h-6 text-orange-600 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-900">Office Support</p>
                </button>
              </div>
            </div>
          </div>
        );
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6 bg-gray-50 text-black min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading HR Dashboard...</p>
        </div>
      </div>
    );
  }

  // Dynamic header content based on active tab
  const getHeaderContent = () => {
    switch (activeTab) {
      case 'employees':
        return {
          title: 'Employee Management',
          subtitle: 'Manage staff across multiple properties'
        };
      case 'leave':
        return {
          title: 'Leave Management',
          subtitle: 'Handle leave requests and approvals'
        };
      case 'travel':
        return {
          title: 'Travel Desk',
          subtitle: 'Manage travel requests and bookings'
        };
      default:
        return {
          title: 'HR & Office Support Dashboard',
          subtitle: 'Welcome back, Chairman! Here\'s what\'s happening today'
        };
    }
  };

  const headerContent = getHeaderContent();

  return (
    <div className="min-h-screen bg-gray-50 text-black">
      {/* Header Section - Only show for submenus */}
      {activeDashboard !== 'hr-office' && (
        <div className="bg-white border-b border-gray-200 px-6 py-6">
          <div className="max-w-7xl mx-auto">
            <h1 className="text-3xl font-black text-gray-900">{headerContent.title}</h1>
            <p className="text-gray-600 mt-1">{headerContent.subtitle}</p>
          </div>
        </div>
      )}

      <div className="p-6 space-y-6">
        {/* Tabs */}
        <div className="border-b border-gray-200 bg-white rounded-lg">
          <nav className="flex space-x-8 px-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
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

        {/* Main Content */}
        {renderContent()}
      </div>
    </div>
  );
};

export default HRDashboard;
