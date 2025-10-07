import React, { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  Save,
  X,
  Users,
  MapPin,
  Calendar,
  DollarSign,
  CheckCircle,
  AlertCircle,
  Home,
  Phone,
  Mail
} from 'lucide-react';
import Modal from '../UI/Modal';
import ToastContainer from '../UI/ToastContainer';

const StaffManagement = () => {
  const [staffMembers, setStaffMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [toasts, setToasts] = useState([]);

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    role: '',
    location: '',
    department: '',
    salary: '',
    status: 'Active',
    contractEnd: '',
    contact: '',
    email: '',
    tasks: '',
    performance: 'Good',
    lastReview: '',
    spv: ''
  });
  const [formErrors, setFormErrors] = useState({});

  // Load staff members
  useEffect(() => {
    loadStaffMembers();
  }, []);

  const loadStaffMembers = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:8000/api/abroad-staff');
      if (response.ok) {
        const data = await response.json();
        setStaffMembers(Array.isArray(data) ? data : []);
      } else {
        showToast('Failed to load staff members', 'error');
      }
    } catch (error) {
      console.error('Error loading staff members:', error);
      showToast('Error loading staff members', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  const filteredStaff = staffMembers.filter(staff => {
    const matchesSearch = !searchTerm ||
      staff.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      staff.role?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      staff.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      staff.department?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = !statusFilter || staff.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = 'Name is required';
    if (!formData.role.trim()) errors.role = 'Role is required';
    if (!formData.location.trim()) errors.location = 'Location is required';
    if (!formData.department.trim()) errors.department = 'Department is required';
    if (!formData.contact.trim()) errors.contact = 'Contact number is required';
    if (!formData.performance.trim()) errors.performance = 'Performance is required';
    if (!formData.lastReview.trim()) errors.lastReview = 'Last review date is required';
    if (!formData.spv.trim()) errors.spv = 'SPV is required';
    if (formData.salary && parseFloat(formData.salary) <= 0) {
      errors.salary = 'Salary must be greater than 0';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      const staffData = {
        ...formData,
        salary: formData.salary ? formData.salary.toString() : "0",
        tasks: formData.tasks ? formData.tasks.split(',').map(task => task.trim()) : []
      };

      let response;
      if (selectedStaff && selectedStaff.id) {
        response = await fetch(`http://localhost:8000/api/abroad-staff/${selectedStaff.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(staffData)
        });
      } else {
        response = await fetch('http://localhost:8000/api/abroad-staff', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(staffData)
        });
      }

      if (response.ok) {
        const savedStaff = await response.json();
        if (selectedStaff && selectedStaff.id) {
          setStaffMembers(prev => prev.map(s => s.id === selectedStaff.id ? savedStaff : s));
          showToast('Staff member updated successfully');
        } else {
          setStaffMembers(prev => [...prev, savedStaff]);
          showToast('Staff member added successfully');
        }
        handleCloseModal();
      } else {
        const errorData = await response.json().catch(() => ({}));
        showToast(`Failed to save staff member: ${errorData.detail || 'Unknown error'}`, 'error');
      }
    } catch (error) {
      console.error('Error saving staff member:', error);
      showToast('Error saving staff member', 'error');
    }
  };

  const handleEdit = (staff) => {
    setSelectedStaff(staff);
    setFormData({
      name: staff.name || '',
      role: staff.role || '',
      location: staff.location || '',
      department: staff.department || '',
      salary: staff.salary || '',
      status: staff.status || 'Active',
      contractEnd: staff.contractEnd || '',
      contact: staff.contact || '',
      email: staff.email || '',
      tasks: Array.isArray(staff.tasks) ? staff.tasks.join(', ') : (staff.tasks || ''),
      performance: staff.performance || 'Good',
      lastReview: staff.lastReview || '',
      spv: staff.spv || ''
    });
    setShowEditModal(true);
  };

  const handleView = (staff) => {
    setSelectedStaff(staff);
    setShowViewModal(true);
  };

  const handleDelete = (staff) => {
    setSelectedStaff(staff);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!selectedStaff || !selectedStaff.id) {
      showToast('Invalid staff member selected', 'error');
      return;
    }

    try {
      const response = await fetch(`http://localhost:8000/api/abroad-staff/${selectedStaff.id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setStaffMembers(prev => prev.filter(s => s.id !== selectedStaff.id));
        showToast('Staff member deleted successfully');
        handleCloseModal();
      } else {
        const errorData = await response.json().catch(() => ({}));
        showToast(`Failed to delete staff member: ${errorData.detail || 'Unknown error'}`, 'error');
      }
    } catch (error) {
      console.error('Error deleting staff member:', error);
      showToast('Error deleting staff member', 'error');
    }
  };

  const handleCloseModal = () => {
    setShowAddModal(false);
    setShowEditModal(false);
    setShowViewModal(false);
    setShowDeleteModal(false);
    setSelectedStaff(null);
    setFormData({
      name: '',
      role: '',
      location: '',
      department: '',
      salary: '',
      status: 'Active',
      contractEnd: '',
      contact: '',
      email: '',
      tasks: '',
      performance: 'Good',
      lastReview: '',
      spv: ''
    });
    setFormErrors({});
  };

  const openAddModal = () => {
    setFormData({
      name: '',
      role: '',
      location: '',
      department: '',
      salary: '',
      status: 'Active',
      contractEnd: '',
      contact: '',
      email: '',
      tasks: '',
      performance: 'Good',
      lastReview: '',
      spv: ''
    });
    setShowAddModal(true);
  };

  const getStatusColor = (status) => {
    return status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800';
  };

  const getInitials = (name) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading staff members...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Staff Management</h1>
          <p className="text-gray-600">Manage house staff and personnel</p>
        </div>
        <button
          onClick={openAddModal}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 transition-colors duration-200"
        >
          <Plus className="w-4 h-4" />
          Add Staff Member
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search staff by name, role, location, or department..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
          >
            <option value="">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Staff Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredStaff.map((staff) => (
          <div key={staff.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200">
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <span className="text-white font-medium text-sm">
                  {getInitials(staff.name)}
                </span>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900">{staff.name}</h3>
                <p className="text-gray-600 text-sm">{staff.role}</p>
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium mt-1 ${getStatusColor(staff.status)}`}>
                  {staff.status}
                </span>
              </div>
            </div>

            <div className="space-y-3 text-sm text-gray-600 mb-4">
              <div className="flex items-center space-x-2">
                <MapPin className="w-4 h-4" />
                <span>{staff.location}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Home className="w-4 h-4" />
                <span>{staff.department}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4" />
                <span>Contract: {staff.contractEnd}</span>
              </div>
              <div className="flex items-center space-x-2">
                <DollarSign className="w-4 h-4" />
                <span>{staff.salary}/month</span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => handleView(staff)}
                className="flex-1 px-3 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 text-sm flex items-center justify-center gap-1 transition-colors duration-200"
              >
                <Eye className="w-4 h-4" />
                View
              </button>
              <button
                onClick={() => handleEdit(staff)}
                className="flex-1 px-3 py-2 text-green-600 border border-green-600 rounded-lg hover:bg-green-50 text-sm flex items-center justify-center gap-1 transition-colors duration-200"
              >
                <Edit className="w-4 h-4" />
                Edit
              </button>
              <button
                onClick={() => handleDelete(staff)}
                className="px-3 py-2 text-red-600 border border-red-600 rounded-lg hover:bg-red-50 text-sm flex items-center justify-center transition-colors duration-200"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredStaff.length === 0 && (
        <div className="text-center py-12">
          <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {staffMembers.length === 0 ? 'No staff members found' : 'No staff members match your filters'}
          </h3>
          <p className="text-gray-500 mb-4">
            {staffMembers.length === 0 ? 'Get started by adding your first staff member.' : 'Try adjusting your search criteria.'}
          </p>
          {staffMembers.length === 0 && (
            <button
              onClick={openAddModal}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
            >
              <Plus className="w-4 h-4" />
              Add First Staff Member
            </button>
          )}
        </div>
      )}

      {/* Add Staff Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={handleCloseModal}
        title="Add New Staff Member"
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                  formErrors.name ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Enter full name"
              />
              {formErrors.name && <p className="text-red-500 text-xs mt-1">{formErrors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Role *
              </label>
              <input
                type="text"
                value={formData.role}
                onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                  formErrors.role ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Enter role"
              />
              {formErrors.role && <p className="text-red-500 text-xs mt-1">{formErrors.role}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location *
              </label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                  formErrors.location ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Enter location"
              />
              {formErrors.location && <p className="text-red-500 text-xs mt-1">{formErrors.location}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Department *
              </label>
              <select
                value={formData.department}
                onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                  formErrors.department ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option value="">Select Department</option>
                <option value="Operations">Operations</option>
                <option value="Housekeeping">Housekeeping</option>
                <option value="Security">Security</option>
                <option value="Administration">Administration</option>
                <option value="Maintenance">Maintenance</option>
              </select>
              {formErrors.department && <p className="text-red-500 text-xs mt-1">{formErrors.department}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Monthly Salary
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.salary}
                onChange={(e) => setFormData(prev => ({ ...prev, salary: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                  formErrors.salary ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="0.00"
              />
              {formErrors.salary && <p className="text-red-500 text-xs mt-1">{formErrors.salary}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Contact Number *
              </label>
              <input
                type="text"
                value={formData.contact}
                onChange={(e) => setFormData(prev => ({ ...prev, contact: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                  formErrors.contact ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Enter contact number"
              />
              {formErrors.contact && <p className="text-red-500 text-xs mt-1">{formErrors.contact}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
                placeholder="Enter email address"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Contract End Date
              </label>
              <input
                type="date"
                value={formData.contractEnd}
                onChange={(e) => setFormData(prev => ({ ...prev, contractEnd: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Performance *
              </label>
              <select
                value={formData.performance}
                onChange={(e) => setFormData(prev => ({ ...prev, performance: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                  formErrors.performance ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option value="Excellent">Excellent</option>
                <option value="Very Good">Very Good</option>
                <option value="Good">Good</option>
                <option value="Satisfactory">Satisfactory</option>
                <option value="Needs Improvement">Needs Improvement</option>
              </select>
              {formErrors.performance && <p className="text-red-500 text-xs mt-1">{formErrors.performance}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Last Review Date *
              </label>
              <input
                type="date"
                value={formData.lastReview}
                onChange={(e) => setFormData(prev => ({ ...prev, lastReview: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                  formErrors.lastReview ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {formErrors.lastReview && <p className="text-red-500 text-xs mt-1">{formErrors.lastReview}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                SPV *
              </label>
              <select
                value={formData.spv}
                onChange={(e) => setFormData(prev => ({ ...prev, spv: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                  formErrors.spv ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option value="">Select SPV</option>
                <option value="Matrix Holdings Ltd">Matrix Holdings Ltd</option>
                <option value="Racing Ventures LLC">Racing Ventures LLC</option>
                <option value="Muscat Operations SPV">Muscat Operations SPV</option>
              </select>
              {formErrors.spv && <p className="text-red-500 text-xs mt-1">{formErrors.spv}</p>}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Assigned Tasks
              </label>
              <textarea
                value={formData.tasks}
                onChange={(e) => setFormData(prev => ({ ...prev, tasks: e.target.value }))}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
                placeholder="Enter tasks separated by commas"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={handleCloseModal}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              Add Staff Member
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Staff Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={handleCloseModal}
        title="Edit Staff Member"
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                  formErrors.name ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Enter full name"
              />
              {formErrors.name && <p className="text-red-500 text-xs mt-1">{formErrors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Role *
              </label>
              <input
                type="text"
                value={formData.role}
                onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                  formErrors.role ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Enter role"
              />
              {formErrors.role && <p className="text-red-500 text-xs mt-1">{formErrors.role}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location *
              </label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                  formErrors.location ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Enter location"
              />
              {formErrors.location && <p className="text-red-500 text-xs mt-1">{formErrors.location}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Department *
              </label>
              <select
                value={formData.department}
                onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                  formErrors.department ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option value="">Select Department</option>
                <option value="Operations">Operations</option>
                <option value="Housekeeping">Housekeeping</option>
                <option value="Security">Security</option>
                <option value="Administration">Administration</option>
                <option value="Maintenance">Maintenance</option>
              </select>
              {formErrors.department && <p className="text-red-500 text-xs mt-1">{formErrors.department}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Monthly Salary
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.salary}
                onChange={(e) => setFormData(prev => ({ ...prev, salary: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                  formErrors.salary ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="0.00"
              />
              {formErrors.salary && <p className="text-red-500 text-xs mt-1">{formErrors.salary}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Contact Number *
              </label>
              <input
                type="text"
                value={formData.contact}
                onChange={(e) => setFormData(prev => ({ ...prev, contact: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                  formErrors.contact ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Enter contact number"
              />
              {formErrors.contact && <p className="text-red-500 text-xs mt-1">{formErrors.contact}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
                placeholder="Enter email address"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Contract End Date
              </label>
              <input
                type="date"
                value={formData.contractEnd}
                onChange={(e) => setFormData(prev => ({ ...prev, contractEnd: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Performance *
              </label>
              <select
                value={formData.performance}
                onChange={(e) => setFormData(prev => ({ ...prev, performance: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                  formErrors.performance ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option value="Excellent">Excellent</option>
                <option value="Very Good">Very Good</option>
                <option value="Good">Good</option>
                <option value="Satisfactory">Satisfactory</option>
                <option value="Needs Improvement">Needs Improvement</option>
              </select>
              {formErrors.performance && <p className="text-red-500 text-xs mt-1">{formErrors.performance}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Last Review Date *
              </label>
              <input
                type="date"
                value={formData.lastReview}
                onChange={(e) => setFormData(prev => ({ ...prev, lastReview: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                  formErrors.lastReview ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {formErrors.lastReview && <p className="text-red-500 text-xs mt-1">{formErrors.lastReview}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                SPV *
              </label>
              <select
                value={formData.spv}
                onChange={(e) => setFormData(prev => ({ ...prev, spv: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                  formErrors.spv ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option value="">Select SPV</option>
                <option value="Matrix Holdings Ltd">Matrix Holdings Ltd</option>
                <option value="Racing Ventures LLC">Racing Ventures LLC</option>
                <option value="Muscat Operations SPV">Muscat Operations SPV</option>
              </select>
              {formErrors.spv && <p className="text-red-500 text-xs mt-1">{formErrors.spv}</p>}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Assigned Tasks
              </label>
              <textarea
                value={formData.tasks}
                onChange={(e) => setFormData(prev => ({ ...prev, tasks: e.target.value }))}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
                placeholder="Enter tasks separated by commas"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={handleCloseModal}
              className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              Update Staff Member
            </button>
          </div>
        </form>
      </Modal>

      {/* View Staff Modal */}
      <Modal
        isOpen={showViewModal}
        onClose={handleCloseModal}
        title="Staff Member Details"
        size="lg"
      >
        {selectedStaff && (
          <div className="space-y-6">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-xl">
                  {getInitials(selectedStaff.name)}
                </span>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900">{selectedStaff.name}</h3>
                <p className="text-gray-600">{selectedStaff.role}</p>
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium mt-2 ${getStatusColor(selectedStaff.status)}`}>
                  {selectedStaff.status}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-gray-900">Personal Information</h4>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <MapPin className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-600">Location: {selectedStaff.location}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Home className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-600">Department: {selectedStaff.department}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Phone className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-600">Contact: {selectedStaff.contact}</span>
                  </div>
                  {selectedStaff.email && (
                    <div className="flex items-center space-x-3">
                      <Mail className="w-5 h-5 text-gray-400" />
                      <span className="text-gray-600">Email: {selectedStaff.email}</span>
                    </div>
                  )}
                  <div className="flex items-center space-x-3">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-600">Contract End: {selectedStaff.contractEnd}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <DollarSign className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-600">Salary: {selectedStaff.salary}/month</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-lg font-semibold text-gray-900">Assigned Tasks</h4>
                <div className="bg-gray-50 rounded-lg p-4 mt-4">
                  {selectedStaff.tasks && selectedStaff.tasks.length > 0 ? (
                    <ul className="space-y-2">
                      {Array.isArray(selectedStaff.tasks) ? selectedStaff.tasks.map((task, index) => (
                        <li key={index} className="flex items-center space-x-2">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          <span className="text-gray-700">{task}</span>
                        </li>
                      )) : (
                        <p className="text-gray-700">{selectedStaff.tasks}</p>
                      )}
                    </ul>
                  ) : (
                    <p className="text-gray-500">No tasks assigned.</p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-6 border-t border-gray-200">
              <button
                onClick={() => {
                  handleCloseModal();
                  handleEdit(selectedStaff);
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center gap-2"
              >
                <Edit className="w-4 h-4" />
                Edit Staff Member
              </button>
              <button
                onClick={() => {
                  handleCloseModal();
                  handleDelete(selectedStaff);
                }}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200 flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Delete Staff Member
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={handleCloseModal}
        title="Delete Staff Member"
        size="sm"
      >
        {selectedStaff && (
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Delete Staff Member</h3>
                <p className="text-gray-600">Are you sure you want to delete "{selectedStaff.name}"?</p>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <AlertCircle className="w-5 h-5 text-yellow-600" />
                <p className="text-sm text-yellow-800">
                  This action cannot be undone. All associated data will be permanently removed.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={handleCloseModal}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200 flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Delete Staff Member
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onRemoveToast={removeToast} />
    </div>
  );
};

export default StaffManagement;
