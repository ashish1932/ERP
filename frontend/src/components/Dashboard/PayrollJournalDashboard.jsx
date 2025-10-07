import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  FileText,
  Plus,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  RefreshCw,
  BarChart3,
  Users,
  DollarSign,
  Calendar,
  Settings,
  Eye,
  Edit,
  Trash2,
  Download,
  Upload,
  Filter,
  TrendingUp,
  TrendingDown,
  Activity,
  Zap,
  Target,
  Shield,
  PieChart,
  LineChart,
  Database,
  Loader2,
  AlertCircle,
  Check,
  X,
  MoreHorizontal,
  Search,
  SortAsc,
  SortDesc
} from 'lucide-react';
import CreateJournalForm from '../Forms/CreateJournalForm';
import EditJournalForm from '../Forms/EditJournalForm';
import CSVJournalUpload from '../Forms/CSVJournalUpload';

const PayrollJournalDashboard = ({ onNavigate, activeSection }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [cache, setCache] = useState({});

  // Map submenu IDs to tab IDs
  const getInitialTab = useCallback(() => {
    switch (activeSection) {
      case 'payroll-mappings':
        return 'mappings';
      case 'payroll-journals':
        return 'journals';
      case 'payroll-runs':
        return 'runs';
      default:
        return 'overview';
    }
  }, [activeSection]);

  const [activeTab, setActiveTab] = useState(getInitialTab());

  // Payroll data states with loading states
  const [payrollRuns, setPayrollRuns] = useState([]);
  const [journalHistory, setJournalHistory] = useState([]);
  const [accountMappings, setAccountMappings] = useState([]);
  const [dashboardSummary, setDashboardSummary] = useState(null);
  const [dataLoading, setDataLoading] = useState({
    runs: false,
    journals: false,
    mappings: false,
    summary: false,
    journalStats: false,
    journalList: false
  });

  // Form states
  const [showCreateRunModal, setShowCreateRunModal] = useState(false);
  const [showJournalModal, setShowJournalModal] = useState(false);
  const [showCreateMappingModal, setShowCreateMappingModal] = useState(false);
  const [showEditMappingModal, setShowEditMappingModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [createJournalTab, setCreateJournalTab] = useState('manual');
  const [showCreateJournalModal, setShowCreateJournalModal] = useState(false);
  const [showEditJournalModal, setShowEditJournalModal] = useState(false);
  const [selectedJournal, setSelectedJournal] = useState(null);
  const [selectedMapping, setSelectedMapping] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Journal management states
  const [journalEntries, setJournalEntries] = useState([]);
  const [journalStatistics, setJournalStatistics] = useState(null);
  const [currentJournalPage, setCurrentJournalPage] = useState(1);
  const [journalPageSize, setJournalPageSize] = useState(10);
  const [journalSortConfig, setJournalSortConfig] = useState({ key: 'postingDate', direction: 'desc' });
  const [journalFilters, setJournalFilters] = useState({
    status: '',
    type: '', // manual or auto
    dateFrom: '',
    dateTo: '',
    search: ''
  });
  const [filters, setFilters] = useState({
    status: '',
    period: '',
    department: '',
    search: ''
  });
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: 'asc'
  });

  // Cache management
  const getCachedData = useCallback((key) => {
    const cached = cache[key];
    if (cached && Date.now() - cached.timestamp < 300000) { // 5 minutes cache
      return cached.data;
    }
    return null;
  }, [cache]);

  const setCachedData = useCallback((key, data) => {
    setCache(prev => ({
      ...prev,
      [key]: {
        data,
        timestamp: Date.now()
      }
    }));
  }, []);

  // Enhanced data fetching with caching and error handling
  const fetchPayrollData = useCallback(async (forceRefresh = false) => {
    try {
      setError(null);

      const endpoints = [
        { key: 'runs', url: 'http://localhost:8000/api/payroll/runs', setter: setPayrollRuns },
        { key: 'journals', url: 'http://localhost:8000/api/payroll/journal-history', setter: (data) => setJournalHistory(data.journals || []) },
        { key: 'mappings', url: 'http://localhost:8000/api/payroll/account-mappings', setter: setAccountMappings },
        { key: 'summary', url: 'http://localhost:8000/api/payroll/dashboard-summary', setter: setDashboardSummary }
      ];

      const promises = endpoints.map(async ({ key, url, setter }) => {
        // Check cache first
        if (!forceRefresh) {
          const cached = getCachedData(key);
          if (cached) {
            setter(cached);
            return;
          }
        }

        setDataLoading(prev => ({ ...prev, [key]: true }));

        try {
          const response = await fetch(url);
          if (response.ok) {
            const data = await response.json();
            setter(data);
            setCachedData(key, data);
          } else {
            console.warn(`Failed to fetch ${key}: ${response.status}`);
          }
        } catch (err) {
          console.error(`Error fetching ${key}:`, err);
        } finally {
          setDataLoading(prev => ({ ...prev, [key]: false }));
        }
      });

      await Promise.all(promises);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error fetching payroll data:', error);
      setError('Failed to load payroll data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [getCachedData, setCachedData]);

  // API call functions
  const createPayrollRun = useCallback(async (runData) => {
    try {
      const response = await fetch('http://localhost:8000/api/payroll/runs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(runData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to create payroll run');
      }

      const newRun = await response.json();
      setPayrollRuns(prev => [newRun, ...prev]);
      return newRun;
    } catch (error) {
      console.error('Error creating payroll run:', error);
      throw error;
    }
  }, []);

  const finalizePayrollRun = useCallback(async (runId) => {
    try {
      const response = await fetch(`http://localhost:8000/api/payroll/runs/${runId}/finalize`, {
        method: 'PUT',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to finalize payroll run');
      }

      // Update the run in the local state
      setPayrollRuns(prev => prev.map(run =>
        run._id === runId ? { ...run, status: 'Finalized' } : run
      ));

      return await response.json();
    } catch (error) {
      console.error('Error finalizing payroll run:', error);
      throw error;
    }
  }, []);

  const postPayrollJournal = useCallback(async (runId) => {
    try {
      const response = await fetch(`http://localhost:8000/api/payroll/runs/${runId}/post-journal`, {
        method: 'PUT',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to post payroll journal');
      }

      const journalData = await response.json();

      // Update the run in the local state
      setPayrollRuns(prev => prev.map(run =>
        run._id === runId ? { ...run, status: 'Posted', journalId: journalData._id } : run
      ));

      // Add the new journal to the history
      setJournalHistory(prev => [journalData, ...prev]);

      return journalData;
    } catch (error) {
      console.error('Error posting payroll journal:', error);
      throw error;
    }
  }, []);

  const reverseJournalEntry = useCallback(async (journalId, reason) => {
    try {
      const response = await fetch(`http://localhost:8000/api/payroll/journals/${journalId}/reverse?reason=${encodeURIComponent(reason)}`, {
        method: 'PUT',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to reverse journal entry');
      }

      const reversalData = await response.json();

      // Update the journal in the local state
      setJournalHistory(prev => prev.map(journal =>
        journal._id === journalId ? { ...journal, status: 'Reversed', reversalId: reversalData._id } : journal
      ));

      // Add the reversal journal to the history
      setJournalHistory(prev => [reversalData, ...prev]);

      return reversalData;
    } catch (error) {
      console.error('Error reversing journal entry:', error);
      throw error;
    }
  }, []);

  const createAccountMapping = useCallback(async (mappingData) => {
    try {
      const response = await fetch('http://localhost:8000/api/payroll/account-mappings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(mappingData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to create account mapping');
      }

      const newMapping = await response.json();
      setAccountMappings(prev => [...prev, newMapping]);
      return newMapping;
    } catch (error) {
      console.error('Error creating account mapping:', error);
      throw error;
    }
  }, []);

  const updateAccountMapping = useCallback(async (mappingId, updateData) => {
    try {
      const response = await fetch(`http://localhost:8000/api/payroll/account-mappings/${mappingId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to update account mapping');
      }

      // Update the mapping in the local state
      setAccountMappings(prev => prev.map(mapping =>
        mapping._id === mappingId ? { ...mapping, ...updateData } : mapping
      ));

      return await response.json();
    } catch (error) {
      console.error('Error updating account mapping:', error);
      throw error;
    }
  }, []);

  const deleteAccountMapping = useCallback(async (mappingId) => {
    try {
      const response = await fetch(`http://localhost:8000/api/payroll/account-mappings/${mappingId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to delete account mapping');
      }

      // Remove the mapping from the local state
      setAccountMappings(prev => prev.filter(mapping => mapping._id !== mappingId));

      return await response.json();
    } catch (error) {
      console.error('Error deleting account mapping:', error);
      throw error;
    }
  }, []);

  // Journal API functions
  const fetchJournalStatistics = useCallback(async () => {
    try {
      setDataLoading(prev => ({ ...prev, journalStats: true }));

      const response = await fetch('http://localhost:8000/api/payroll/journal-statistics');
      if (!response.ok) {
        throw new Error('Failed to fetch journal statistics');
      }

      const data = await response.json();
      setJournalStatistics(data);
    } catch (error) {
      console.error('Error fetching journal statistics:', error);
    } finally {
      setDataLoading(prev => ({ ...prev, journalStats: false }));
    }
  }, []);

  const fetchJournalEntries = useCallback(async () => {
    try {
      setDataLoading(prev => ({ ...prev, journalList: true }));

      const response = await fetch('http://localhost:8000/api/payroll/journal-history');
      if (!response.ok) {
        throw new Error('Failed to fetch journal entries');
      }

      const data = await response.json();
      setJournalEntries(data.journals || []);
    } catch (error) {
      console.error('Error fetching journal entries:', error);
    } finally {
      setDataLoading(prev => ({ ...prev, journalList: false }));
    }
  }, []);

  const createManualJournal = useCallback(async (journalData) => {
    try {
      const response = await fetch('http://localhost:8000/api/payroll/journals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(journalData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to create journal entry');
      }

      const newJournal = await response.json();
      setJournalEntries(prev => [newJournal, ...prev]);
      return newJournal;
    } catch (error) {
      console.error('Error creating manual journal:', error);
      throw error;
    }
  }, []);

  const updateJournal = useCallback(async (journalId, updateData) => {
    try {
      const response = await fetch(`http://localhost:8000/api/payroll/journals/${journalId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to update journal entry');
      }

      // Update the journal in the local state
      setJournalEntries(prev => prev.map(journal =>
        journal._id === journalId ? { ...journal, ...updateData } : journal
      ));

      return await response.json();
    } catch (error) {
      console.error('Error updating journal:', error);
      throw error;
    }
  }, []);

  const postJournal = useCallback(async (journalId) => {
    try {
      const response = await fetch(`http://localhost:8000/api/payroll/journals/${journalId}/post`, {
        method: 'PUT',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to post journal entry');
      }

      // Update the journal status in the local state
      setJournalEntries(prev => prev.map(journal =>
        journal._id === journalId ? { ...journal, status: 'Posted' } : journal
      ));

      return await response.json();
    } catch (error) {
      console.error('Error posting journal:', error);
      throw error;
    }
  }, []);

  const deleteJournal = useCallback(async (journalId) => {
    try {
      const response = await fetch(`http://localhost:8000/api/payroll/journals/${journalId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to delete journal entry');
      }

      // Remove the journal from the local state
      setJournalEntries(prev => prev.filter(journal => journal._id !== journalId));

      return await response.json();
    } catch (error) {
      console.error('Error deleting journal:', error);
      throw error;
    }
  }, []);

  // Form submission handlers
  const handleCreatePayrollRun = useCallback(async (formData) => {
    setIsSubmitting(true);
    try {
      const runData = {
        payrollPeriod: formData.get('period'),
        startDate: formData.get('startDate'),
        endDate: formData.get('endDate'),
      };

      await createPayrollRun(runData);
      setShowCreateRunModal(false);
      // Refresh data
      await fetchPayrollData(true);
    } catch (error) {
      alert(`Error creating payroll run: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  }, [createPayrollRun, fetchPayrollData]);

  const handleFinalizeRun = useCallback(async (runId) => {
    if (!confirm('Are you sure you want to finalize this payroll run? This action cannot be undone.')) {
      return;
    }

    try {
      await finalizePayrollRun(runId);
      alert('Payroll run finalized successfully!');
      await fetchPayrollData(true);
    } catch (error) {
      alert(`Error finalizing payroll run: ${error.message}`);
    }
  }, [finalizePayrollRun, fetchPayrollData]);

  const handlePostJournal = useCallback(async (runId) => {
    if (!confirm('Are you sure you want to post the journal entry for this payroll run?')) {
      return;
    }

    try {
      await postPayrollJournal(runId);
      alert('Journal entry posted successfully!');
      await fetchPayrollData(true);
    } catch (error) {
      alert(`Error posting journal: ${error.message}`);
    }
  }, [postPayrollJournal, fetchPayrollData]);

  const handleReverseJournal = useCallback(async (journalId) => {
    const reason = prompt('Please enter the reason for reversing this journal entry:');
    if (!reason || !reason.trim()) {
      alert('Reason is required for journal reversal.');
      return;
    }

    if (!confirm('Are you sure you want to reverse this journal entry? This will create a reversal entry.')) {
      return;
    }

    try {
      await reverseJournalEntry(journalId, reason.trim());
      alert('Journal entry reversed successfully!');
      await fetchPayrollData(true);
    } catch (error) {
      alert(`Error reversing journal: ${error.message}`);
    }
  }, [reverseJournalEntry, fetchPayrollData]);

  const handleCreateMapping = useCallback(async (formData) => {
    setIsSubmitting(true);
    try {
      const mappingData = {
        componentName: formData.get('componentName'),
        accountCode: formData.get('accountCode'),
        accountName: formData.get('accountName'),
        entryType: formData.get('entryType'),
        isActive: formData.get('isActive') === 'on',
      };

      await createAccountMapping(mappingData);
      setShowCreateMappingModal(false);
      await fetchPayrollData(true);
    } catch (error) {
      alert(`Error creating account mapping: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  }, [createAccountMapping, fetchPayrollData]);

  const handleEditMapping = useCallback(async (formData) => {
    if (!selectedMapping) return;

    setIsSubmitting(true);
    try {
      const updateData = {
        componentName: formData.get('componentName'),
        accountCode: formData.get('accountCode'),
        accountName: formData.get('accountName'),
        entryType: formData.get('entryType'),
        isActive: formData.get('isActive') === 'on',
      };

      await updateAccountMapping(selectedMapping._id, updateData);
      setShowEditMappingModal(false);
      setSelectedMapping(null);
      await fetchPayrollData(true);
    } catch (error) {
      alert(`Error updating account mapping: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  }, [selectedMapping, updateAccountMapping, fetchPayrollData]);

  const handleDeleteMapping = useCallback(async (mappingId) => {
    if (!confirm('Are you sure you want to delete this account mapping?')) {
      return;
    }

    try {
      await deleteAccountMapping(mappingId);
      alert('Account mapping deleted successfully!');
      await fetchPayrollData(true);
    } catch (error) {
      alert(`Error deleting account mapping: ${error.message}`);
    }
  }, [deleteAccountMapping, fetchPayrollData]);

  const handleEditMappingClick = useCallback((mapping) => {
    setSelectedMapping(mapping);
    setShowEditMappingModal(true);
  }, []);

  // Journal form handlers
  const handleCreateJournal = useCallback(async (journalData) => {
    setIsSubmitting(true);
    try {
      await createManualJournal(journalData);
      setShowCreateJournalModal(false);
      await fetchJournalEntries();
      await fetchJournalStatistics();
      alert('Journal entry created successfully!');
    } catch (error) {
      alert(`Error creating journal: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  }, [createManualJournal, fetchJournalEntries, fetchJournalStatistics]);

  const handleEditJournal = useCallback(async (journalId, journalData) => {
    setIsSubmitting(true);
    try {
      await updateJournal(journalId, journalData);
      setShowEditJournalModal(false);
      setSelectedJournal(null);
      await fetchJournalEntries();
      alert('Journal entry updated successfully!');
    } catch (error) {
      alert(`Error updating journal: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  }, [updateJournal, fetchJournalEntries]);

  const handlePostManualJournal = useCallback(async (journalId) => {
    if (!confirm('Are you sure you want to post this journal entry? This action cannot be undone.')) {
      return;
    }

    try {
      await postJournal(journalId);
      alert('Journal entry posted successfully!');
      await fetchJournalEntries();
      await fetchJournalStatistics();
    } catch (error) {
      alert(`Error posting journal: ${error.message}`);
    }
  }, [postJournal, fetchJournalEntries, fetchJournalStatistics]);

  const handleDeleteJournal = useCallback(async (journalId) => {
    if (!confirm('Are you sure you want to delete this journal entry?')) {
      return;
    }

    try {
      await deleteJournal(journalId);
      alert('Journal entry deleted successfully!');
      await fetchJournalEntries();
      await fetchJournalStatistics();
    } catch (error) {
      alert(`Error deleting journal: ${error.message}`);
    }
  }, [deleteJournal, fetchJournalEntries, fetchJournalStatistics]);

  const handleEditJournalClick = useCallback((journal) => {
    setSelectedJournal(journal);
    setShowEditJournalModal(true);
  }, []);

  const handleDownloadReport = useCallback(async () => {
    try {
      const response = await fetch('http://localhost:8000/api/payroll/generate-report');
      if (!response.ok) {
        throw new Error('Failed to generate report');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `payroll_report_${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      setShowReportModal(false);
      alert('Report downloaded successfully!');
    } catch (error) {
      console.error('Error downloading report:', error);
      alert('Failed to download report. Please try again.');
    }
  }, []);

  const handlePrintReport = useCallback(async () => {
    try {
      const response = await fetch('http://localhost:8000/api/payroll/generate-report');
      if (!response.ok) {
        throw new Error('Failed to generate report');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const printWindow = window.open(url, '_blank');
      if (printWindow) {
        printWindow.onload = () => {
          printWindow.print();
          printWindow.close();
        };
      }

      setShowReportModal(false);
    } catch (error) {
      console.error('Error printing report:', error);
      alert('Failed to print report. Please try again.');
    }
  }, []);

  useEffect(() => {
    fetchPayrollData();
    const interval = setInterval(() => fetchPayrollData(), 300000); // Update every 5 minutes
    return () => clearInterval(interval);
  }, [fetchPayrollData]);

  // Fetch journal data
  useEffect(() => {
    fetchJournalEntries();
    fetchJournalStatistics();
    const interval = setInterval(() => {
      fetchJournalEntries();
      fetchJournalStatistics();
    }, 300000); // Update every 5 minutes
    return () => clearInterval(interval);
  }, [fetchJournalEntries, fetchJournalStatistics]);

  // Update activeTab when activeSection changes
  useEffect(() => {
    const newTab = getInitialTab();
    setActiveTab(newTab);
  }, [activeSection, getInitialTab]);

  const refreshData = useCallback(() => {
    fetchPayrollData(true);
  }, [fetchPayrollData]);

  // Sorting functionality
  const handleSort = useCallback((key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  }, []);

  // Filtered and sorted data
  const filteredAndSortedData = useMemo(() => {
    let data = [];
    switch (activeTab) {
      case 'runs':
        data = [...payrollRuns];
        break;
      case 'journals':
        data = [...journalHistory];
        break;
      case 'mappings':
        data = [...accountMappings];
        break;
      default:
        data = [];
    }

    // Apply search filter
    if (filters.search) {
      data = data.filter(item =>
        Object.values(item).some(value =>
          String(value).toLowerCase().includes(filters.search.toLowerCase())
        )
      );
    }

    // Apply sorting
    if (sortConfig.key) {
      data.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];

        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return data;
  }, [payrollRuns, journalHistory, accountMappings, activeTab, filters.search, sortConfig]);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3, color: 'blue' },
    { id: 'runs', label: 'Payroll Runs', icon: Calendar, color: 'green' },
    { id: 'journals', label: 'Journal History', icon: FileText, color: 'purple' },
    { id: 'mappings', label: 'Account Mappings', icon: Settings, color: 'orange' }
  ];

  return (
    <>
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Modern Header with Glass Effect */}
      <div className="bg-white/80 backdrop-blur-lg border-b border-white/20 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg">
                <DollarSign className="w-8 h-8 text-white" />
              </div>
              <div>
                <p className="text-gray-600 mt-1 text-sm lg:text-base">
                  Automated payroll processing and accounting integration
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              {/* Status Indicator */}
              <div className="flex items-center gap-3 px-4 py-2 bg-green-50 rounded-lg border border-green-200">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-green-700">System Active</span>
              </div>

              {/* Last Updated */}
              <div className="text-sm text-gray-500 bg-gray-50 px-3 py-2 rounded-lg">
                Updated: {lastUpdated.toLocaleTimeString()}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => setShowCreateRunModal(true)}
                  className="flex items-center px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  <span className="hidden sm:inline">New Payroll Run</span>
                  <span className="sm:hidden">New</span>
                </button>
                <button
                  onClick={() => setShowReportModal(true)}
                  className="flex items-center px-4 py-2 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg hover:from-green-700 hover:to-green-800 transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  <span className="hidden sm:inline">Generate Report</span>
                  <span className="sm:hidden">Report</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <p className="text-red-700 text-sm">{error}</p>
            <button
              onClick={() => setError(null)}
              className="ml-auto text-red-500 hover:text-red-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Modern Tab Navigation */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex flex-wrap">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-3 px-6 py-4 font-medium text-sm transition-all duration-200 border-b-2 flex-1 min-w-0 justify-center ${
                      isActive
                        ? `border-${tab.color}-500 text-${tab.color}-600 bg-${tab.color}-50`
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${isActive ? `text-${tab.color}-500` : 'text-gray-400'}`} />
                    <span className="hidden sm:inline">{tab.label}</span>
                    <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Search and Filter Bar */}
          {(activeTab === 'runs' || activeTab === 'journals' || activeTab === 'mappings') && (
            <div className="p-4 bg-gray-50 border-b border-gray-200">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search..."
                    value={filters.search}
                    onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div className="flex gap-2">
                  <select
                    value={filters.status}
                    onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">All Status</option>
                    <option value="posted">Posted</option>
                    <option value="finalized">Finalized</option>
                    <option value="draft">Draft</option>
                  </select>
                  <button
                    onClick={() => setFilters({ status: '', period: '', department: '', search: '' })}
                    className="px-4 py-2 text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Clear
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl shadow-sm border border-blue-200">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-blue-200 rounded-lg">
                  <Calendar className="w-6 h-6 text-blue-700" />
                </div>
                <div className="flex items-center gap-1">
                  <CheckCircle className="w-4 h-4 text-blue-600" />
                  <span className="text-xs font-medium text-blue-700">Active</span>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Total Payroll Runs</p>
                <p className="text-3xl font-bold text-blue-700">{dashboardSummary?.payroll_runs?.total || 0}</p>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <span className="text-sm font-medium text-blue-600">
                      {dashboardSummary?.payroll_runs?.posted || 0} Posted
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl shadow-sm border border-green-200">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-green-200 rounded-lg">
                  <FileText className="w-6 h-6 text-green-700" />
                </div>
                <div className="flex items-center gap-1">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-xs font-medium text-green-700">Balanced</span>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Journal Entries</p>
                <p className="text-3xl font-bold text-green-700">{dashboardSummary?.journal_entries?.total || 0}</p>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <span className="text-sm font-medium text-green-600">
                      {dashboardSummary?.journal_entries?.posted || 0} Posted
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-xl shadow-sm border border-purple-200">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-purple-200 rounded-lg">
                  <Users className="w-6 h-6 text-purple-700" />
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4 text-yellow-600" />
                  <span className="text-xs font-medium text-yellow-700">Processing</span>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Pending Journals</p>
                <p className="text-3xl font-bold text-purple-700">
                  {(dashboardSummary?.payroll_runs?.finalized || 0) - (dashboardSummary?.payroll_runs?.posted || 0)}
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <span className="text-sm font-medium text-purple-600">Awaiting Posting</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-xl shadow-sm border border-orange-200">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-orange-200 rounded-lg">
                  <AlertTriangle className="w-6 h-6 text-orange-700" />
                </div>
                <div className="flex items-center gap-1">
                  <XCircle className="w-4 h-4 text-red-600" />
                  <span className="text-xs font-medium text-red-700">Reversed</span>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">Reversed Entries</p>
                <p className="text-3xl font-bold text-orange-700">{dashboardSummary?.journal_entries?.reversed || 0}</p>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <span className="text-sm font-medium text-orange-600">Audit Trail</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Journal Statistics */}
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-purple-100 rounded-lg">
                <BarChart3 className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Journal Statistics</h3>
                <p className="text-sm text-gray-600">Real-time journal processing metrics</p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">{journalStatistics?.counts?.total || 0}</p>
                <p className="text-sm text-gray-600">Total Journals</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">{journalStatistics?.counts?.posted || 0}</p>
                <p className="text-sm text-gray-600">Posted</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-yellow-600">{journalStatistics?.performance?.success_rate?.toFixed(1) || 0}%</p>
                <p className="text-sm text-gray-600">Success Rate</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-purple-600">{journalStatistics?.performance?.average_processing_time_hours?.toFixed(1) || 0}h</p>
                <p className="text-sm text-gray-600">Avg Processing</p>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Total Debits:</span>
                  <span className="font-medium ml-2">${journalStatistics?.financial_summary?.total_debits?.toLocaleString() || 0}</span>
                </div>
                <div>
                  <span className="text-gray-600">Total Credits:</span>
                  <span className="font-medium ml-2">${journalStatistics?.financial_summary?.total_credits?.toLocaleString() || 0}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white p-6 rounded-xl shadow-sm border">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Clock className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Recent Payroll Activity</h3>
                <p className="text-sm text-gray-600">Latest payroll runs and journal postings</p>
              </div>
            </div>

            <div className="space-y-4">
              {dashboardSummary?.recent_activity?.slice(0, 5).map((run, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className={`w-3 h-3 rounded-full ${
                      run.status === 'Posted' ? 'bg-green-500' :
                      run.status === 'Finalized' ? 'bg-yellow-500' :
                      'bg-gray-500'
                    }`}></div>
                    <div>
                      <p className="font-medium text-gray-900">Payroll Run {run.payrollPeriod}</p>
                      <p className="text-sm text-gray-600">
                        ${run.totalGrossSalary?.toLocaleString() || 0} • {run.employeeCount || 0} employees
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`px-3 py-1 text-xs rounded-full ${
                      run.status === 'Posted' ? 'bg-green-100 text-green-800' :
                      run.status === 'Finalized' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {run.status}
                    </span>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(run.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              )) || <p className="text-gray-500">No recent activity</p>}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'runs' && (
        <div className="space-y-6">
          {/* Payroll Runs Table */}
          <div className="bg-white rounded-xl shadow-sm border">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Payroll Runs</h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Period
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Gross Salary
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Employees
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {payrollRuns.map((run) => (
                    <tr key={run.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {run.payrollPeriod}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          run.status === 'Posted' ? 'bg-green-100 text-green-800' :
                          run.status === 'Finalized' ? 'bg-yellow-100 text-yellow-800' :
                          run.status === 'Draft' ? 'bg-blue-100 text-blue-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {run.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        ${run.totalGrossSalary?.toLocaleString() || 0}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {run.employeeCount || 0}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex gap-2">
                          {run.status === 'Draft' && (
                            <button
                              onClick={() => handleFinalizeRun(run._id)}
                              className="text-blue-600 hover:text-blue-900 px-3 py-1 rounded text-xs bg-blue-50 hover:bg-blue-100"
                            >
                              Finalize
                            </button>
                          )}
                          {run.status === 'Finalized' && (
                            <button
                              onClick={() => handlePostJournal(run._id)}
                              className="text-green-600 hover:text-green-900 px-3 py-1 rounded text-xs bg-green-50 hover:bg-green-100"
                            >
                              Post Journal
                            </button>
                          )}
                          <button
                            onClick={() => {
                              setSelectedJournal(run);
                              setShowJournalModal(true);
                            }}
                            className="text-gray-600 hover:text-gray-900 p-1 rounded hover:bg-gray-100"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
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

      {activeTab === 'journals' && (
        <div className="space-y-6">
          {/* Journal Management Header */}
          <div className="bg-white rounded-xl shadow-sm border">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Journal Management</h3>
                  <p className="text-sm text-gray-600 mt-1">Create and manage manual journal entries</p>
                </div>
                <button
                  onClick={() => setShowCreateJournalModal(true)}
                  className="flex items-center px-4 py-2 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg hover:from-green-700 hover:to-green-800 transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create Journal
                </button>
              </div>
            </div>

            {/* Journal Statistics Summary */}
            <div className="p-6 bg-gray-50 border-b border-gray-200">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-600">{journalStatistics?.counts?.total || 0}</p>
                  <p className="text-sm text-gray-600">Total Journals</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">{journalStatistics?.counts?.posted || 0}</p>
                  <p className="text-sm text-gray-600">Posted</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-yellow-600">{journalStatistics?.counts?.draft || 0}</p>
                  <p className="text-sm text-gray-600">Draft</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-purple-600">{journalStatistics?.counts?.manual || 0}</p>
                  <p className="text-sm text-gray-600">Manual</p>
                </div>
              </div>
            </div>

            {/* Filters and Search */}
            <div className="p-4 bg-gray-50 border-b border-gray-200">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search journals..."
                    value={journalFilters.search}
                    onChange={(e) => setJournalFilters(prev => ({ ...prev, search: e.target.value }))}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div className="flex gap-2">
                  <select
                    value={journalFilters.status}
                    onChange={(e) => setJournalFilters(prev => ({ ...prev, status: e.target.value }))}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">All Status</option>
                    <option value="Posted">Posted</option>
                    <option value="Draft">Draft</option>
                    <option value="Reversed">Reversed</option>
                  </select>
                  <select
                    value={journalFilters.type}
                    onChange={(e) => setJournalFilters(prev => ({ ...prev, type: e.target.value }))}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">All Types</option>
                    <option value="manual">Manual</option>
                    <option value="auto">Auto</option>
                  </select>
                  <button
                    onClick={() => setJournalFilters({ status: '', type: '', dateFrom: '', dateTo: '', search: '' })}
                    className="px-4 py-2 text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Clear
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Journal History Table */}
          <div className="bg-white rounded-xl shadow-sm border">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Journal History</h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                      onClick={() => setJournalSortConfig(prev => ({ key: 'journalNumber', direction: prev.key === 'journalNumber' && prev.direction === 'asc' ? 'desc' : 'asc' }))}
                    >
                      <div className="flex items-center gap-1">
                        Journal Number
                        {journalSortConfig.key === 'journalNumber' && (
                          journalSortConfig.direction === 'asc' ? <SortAsc className="w-3 h-3" /> : <SortDesc className="w-3 h-3" />
                        )}
                      </div>
                    </th>
                    <th
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                      onClick={() => setJournalSortConfig(prev => ({ key: 'postingDate', direction: prev.key === 'postingDate' && prev.direction === 'asc' ? 'desc' : 'asc' }))}
                    >
                      <div className="flex items-center gap-1">
                        Date
                        {journalSortConfig.key === 'postingDate' && (
                          journalSortConfig.direction === 'asc' ? <SortAsc className="w-3 h-3" /> : <SortDesc className="w-3 h-3" />
                        )}
                      </div>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Description
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Debit Total
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Credit Total
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {journalEntries
                    .filter(journal => {
                      const matchesSearch = !journalFilters.search ||
                        journal.journalNumber?.toLowerCase().includes(journalFilters.search.toLowerCase()) ||
                        journal.description?.toLowerCase().includes(journalFilters.search.toLowerCase());
                      const matchesStatus = !journalFilters.status || journal.status === journalFilters.status;
                      const matchesType = !journalFilters.type ||
                        (journalFilters.type === 'manual' && journal.isManual) ||
                        (journalFilters.type === 'auto' && !journal.isManual);
                      return matchesSearch && matchesStatus && matchesType;
                    })
                    .sort((a, b) => {
                      const aValue = a[journalSortConfig.key];
                      const bValue = b[journalSortConfig.key];

                      if (aValue < bValue) return journalSortConfig.direction === 'asc' ? -1 : 1;
                      if (aValue > bValue) return journalSortConfig.direction === 'asc' ? 1 : -1;
                      return 0;
                    })
                    .slice((currentJournalPage - 1) * journalPageSize, currentJournalPage * journalPageSize)
                    .map((journal) => (
                      <tr key={journal._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {journal.journalNumber}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {new Date(journal.postingDate || journal.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">
                          {journal.description || 'Payroll Journal'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            journal.status === 'Posted' ? 'bg-green-100 text-green-800' :
                            journal.status === 'Reversed' ? 'bg-red-100 text-red-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {journal.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          ${journal.totalDebit?.toLocaleString() || 0}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          ${journal.totalCredit?.toLocaleString() || 0}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                setSelectedJournal(journal);
                                setShowJournalModal(true);
                              }}
                              className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50"
                              title="View Journal Details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            {journal.status === 'Draft' && (
                              <>
                                <button
                                  onClick={() => handleEditJournalClick(journal)}
                                  className="text-yellow-600 hover:text-yellow-900 p-1 rounded hover:bg-yellow-50"
                                  title="Edit Journal"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handlePostManualJournal(journal._id)}
                                  className="text-green-600 hover:text-green-900 px-3 py-1 rounded text-xs bg-green-50 hover:bg-green-100"
                                >
                                  Post
                                </button>
                                <button
                                  onClick={() => handleDeleteJournal(journal._id)}
                                  className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50"
                                  title="Delete Journal"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </>
                            )}
                            {journal.status === 'Posted' && (
                              <button
                                onClick={() => handleReverseJournal(journal._id)}
                                className="text-red-600 hover:text-red-900 px-3 py-1 rounded text-xs bg-red-50 hover:bg-red-100"
                              >
                                Reverse
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Showing {Math.min((currentJournalPage - 1) * journalPageSize + 1, journalEntries.length)} to{' '}
                {Math.min(currentJournalPage * journalPageSize, journalEntries.length)} of {journalEntries.length} journals
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentJournalPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentJournalPage === 1}
                  className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <button
                  onClick={() => setCurrentJournalPage(prev => prev + 1)}
                  disabled={currentJournalPage * journalPageSize >= journalEntries.length}
                  className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'mappings' && (
        <div className="space-y-6">
          {/* Account Mappings */}
          <div className="bg-white rounded-xl shadow-sm border">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Payroll Account Mappings</h3>
                <button
                  onClick={() => setShowCreateMappingModal(true)}
                  className="flex items-center px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Mapping
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Component
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Account Code
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Account Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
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
                  {accountMappings.map((mapping) => (
                    <tr key={mapping._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {mapping.componentName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {mapping.accountCode}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {mapping.accountName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {mapping.entryType}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          mapping.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {mapping.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEditMappingClick(mapping)}
                            className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50"
                            title="Edit Mapping"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteMapping(mapping._id)}
                            className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50"
                            title="Delete Mapping"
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

      {/* Create Payroll Run Modal */}
      {showCreateRunModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Create Payroll Run</h3>
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target);
              handleCreatePayrollRun(formData);
            }}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Payroll Period</label>
                  <input
                    name="period"
                    type="text"
                    placeholder="2024-10"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Start Date</label>
                  <input
                    name="startDate"
                    type="date"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">End Date</label>
                  <input
                    name="endDate"
                    type="date"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowCreateRunModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Create Run
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Journal Details Modal */}
      {showJournalModal && selectedJournal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl max-w-4xl w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">
                Journal Entry: {selectedJournal.journalNumber}
              </h3>
              <button
                onClick={() => setShowJournalModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Status</p>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    selectedJournal.status === 'Posted' ? 'bg-green-100 text-green-800' :
                    selectedJournal.status === 'Reversed' ? 'bg-red-100 text-red-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {selectedJournal.status}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Posting Date</p>
                  <p className="font-medium">{new Date(selectedJournal.postingDate).toLocaleDateString()}</p>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-4">Journal Entry Lines</h4>
                <div className="overflow-x-auto">
                  <table className="w-full border border-gray-200 rounded-lg">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Account</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                        <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Debit</th>
                        <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Credit</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedJournal.entries?.map((entry, index) => (
                        <tr key={index} className="border-t border-gray-200">
                          <td className="px-4 py-2 text-sm">{entry.account} - {entry.accountName}</td>
                          <td className="px-4 py-2 text-sm">{entry.description}</td>
                          <td className="px-4 py-2 text-sm text-right">
                            {entry.type === 'debit' ? `$${entry.amount.toLocaleString()}` : ''}
                          </td>
                          <td className="px-4 py-2 text-sm text-right">
                            {entry.type === 'credit' ? `$${entry.amount.toLocaleString()}` : ''}
                          </td>
                        </tr>
                      ))}
                      <tr className="border-t-2 border-gray-300 bg-gray-50">
                        <td className="px-4 py-2 font-medium">Total</td>
                        <td className="px-4 py-2"></td>
                        <td className="px-4 py-2 text-right font-medium">
                          ${selectedJournal.totalDebit?.toLocaleString() || 0}
                        </td>
                        <td className="px-4 py-2 text-right font-medium">
                          ${selectedJournal.totalCredit?.toLocaleString() || 0}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {selectedJournal.status === 'Posted' && (
                <div className="flex justify-end">
                  <button
                    onClick={() => {/* Handle reverse */}}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                  >
                    Reverse Journal Entry
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create Account Mapping Modal */}
      {showCreateMappingModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Create Account Mapping</h3>
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target);
              handleCreateMapping(formData);
            }}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Component Name</label>
                  <input
                    name="componentName"
                    type="text"
                    placeholder="e.g., Basic Salary"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Account Code</label>
                  <input
                    name="accountCode"
                    type="text"
                    placeholder="e.g., 5000"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Account Name</label>
                  <input
                    name="accountName"
                    type="text"
                    placeholder="e.g., Salary Expense"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Entry Type</label>
                  <select
                    name="entryType"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="debit">Debit</option>
                    <option value="credit">Credit</option>
                  </select>
                </div>
                <div className="flex items-center">
                  <input
                    name="isActive"
                    type="checkbox"
                    defaultChecked={true}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label className="ml-2 block text-sm text-gray-700">Active</label>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowCreateMappingModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Creating...' : 'Create Mapping'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Account Mapping Modal */}
      {showEditMappingModal && selectedMapping && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Edit Account Mapping</h3>
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target);
              handleEditMapping(formData);
            }}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Component Name</label>
                  <input
                    name="componentName"
                    type="text"
                    defaultValue={selectedMapping.componentName}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Account Code</label>
                  <input
                    name="accountCode"
                    type="text"
                    defaultValue={selectedMapping.accountCode}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Account Name</label>
                  <input
                    name="accountName"
                    type="text"
                    defaultValue={selectedMapping.accountName}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Entry Type</label>
                  <select
                    name="entryType"
                    defaultValue={selectedMapping.entryType}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="debit">Debit</option>
                    <option value="credit">Credit</option>
                  </select>
                </div>
                <div className="flex items-center">
                  <input
                    name="isActive"
                    type="checkbox"
                    defaultChecked={selectedMapping.isActive}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label className="ml-2 block text-sm text-gray-700">Active</label>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditMappingModal(false);
                    setSelectedMapping(null);
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Updating...' : 'Update Mapping'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Report Options Modal */}
      {showReportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Generate Payroll Report</h3>
              <button
                onClick={() => setShowReportModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              <p className="text-gray-600 text-sm">
                Choose how you would like to generate the payroll report:
              </p>

              <div className="flex gap-3">
                <button
                  onClick={handleDownloadReport}
                  className="flex-1 flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download Report
                </button>
                <button
                  onClick={handlePrintReport}
                  className="flex-1 flex items-center justify-center px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  Print Report
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Journal Modal */}
      {showCreateJournalModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Create Journal Entry</h3>
              <button
                onClick={() => setShowCreateJournalModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Tab Navigation */}
            <div className="border-b border-gray-200 mb-6">
              <nav className="flex space-x-8">
                <button
                  onClick={() => setCreateJournalTab('manual')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    createJournalTab === 'manual'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Manual Entry
                </button>
                <button
                  onClick={() => setCreateJournalTab('csv')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    createJournalTab === 'csv'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  CSV Upload
                </button>
              </nav>
            </div>

            {/* Tab Content */}
            {createJournalTab === 'manual' && (
              <CreateJournalForm
                onSubmit={handleCreateJournal}
                onCancel={() => setShowCreateJournalModal(false)}
                isSubmitting={isSubmitting}
              />
            )}

            {createJournalTab === 'csv' && (
              <CSVJournalUpload
                onDataParsed={handleCreateJournal}
                onCancel={() => setShowCreateJournalModal(false)}
              />
            )}
          </div>
        </div>
      )}

      {/* Edit Journal Modal */}
      {showEditJournalModal && selectedJournal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Edit Journal Entry</h3>
              <button
                onClick={() => {
                  setShowEditJournalModal(false);
                  setSelectedJournal(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <EditJournalForm
              journal={selectedJournal}
              onSubmit={handleEditJournal}
              onCancel={() => {
                setShowEditJournalModal(false);
                setSelectedJournal(null);
              }}
              isSubmitting={isSubmitting}
            />
          </div>
        </div>
      )}

    </div>
    </>
  );
};

export default PayrollJournalDashboard;
