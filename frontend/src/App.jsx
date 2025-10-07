import React, { useState, useEffect } from 'react';
import Sidebar from './components/Layout/Sidebar';
import Header from './components/Layout/Header';
import Chatbot from './components/Chatbot';
import ToastContainer from './components/UI/ToastContainer';
// Executive and Financial Dashboards
import ExecutiveDashboard from './components/Dashboard/ExecutiveDashboard';
import FinancialDashboard from './components/Dashboard/FinancialDashboard';
import AccountingDashboard from './components/Dashboard/AccountingDashboard';
import FinancialReport from './components/Dashboard/FinancialReport';
// Payables and Receivables
import PayablesPage from './components/Dashboard/PayablesPage';
import ReceivablesPage from './components/Dashboard/ReceivablesPage';
import PaymentsDashboard from './components/Dashboard/PaymentsDashboard';
import BankingDashboard from './components/Dashboard/BankingDashboard';
import TreasuryDashboard from './components/Dashboard/TreasuryDashboard';
import FinancialAdvisorOverviewDashboard from './components/Dashboard/FinancialAdvisorOverviewDashboard';
import PayrollJournalDashboard from './components/Dashboard/PayrollJournalDashboard';
// Operations Dashboards
import OperationsDashboard from './components/Dashboard/OperationsDashboard';
import LogisticsDashboard from './components/Dashboard/LogisticsDashboard';
import RacingPaymentsDashboard from './components/Dashboard/RacingPaymentsDashboard';
// HR and Office Support
import HRDashboard from './components/Dashboard/HRDashboard';
// House Management Dashboards
import HouseManagementDashboard from './components/Dashboard/HouseManagementDashboard';
import HousePurchaseForm from './components/Forms/HousePurchaseForm';
import OCRInvoiceUploadForm from './components/Forms/OCRInvoiceUploadForm';
import AbroadHouseDashboard from './components/Dashboard/AbroadHouseDashboard';
import MaintenanceDashboard from './components/Dashboard/MaintenanceDashboard';
import MaintenanceSchedulingDashboard from './components/Dashboard/MaintenanceSchedulingDashboard';
import MuscatHouseDashboard from './components/Dashboard/MuscatHouseDashboard';
// Fleet Management Dashboards
import FleetManagementDashboard from './components/Dashboard/FleetManagementDashboard';
import FleetMaintenanceDashboard from './components/Dashboard/FleetMaintenanceDashboard';
import DriverManagementDashboard from './components/Dashboard/DriverManagementDashboard';
import VehicleManagementDashboard from './components/Dashboard/VehicleManagementDashboard';
import PredictiveMaintenanceDashboard from './components/Dashboard/PredictiveMaintenanceDashboard';
// Racing and Team Management Dashboards
import TeamManagementDashboard from './components/Dashboard/TeamManagementDashboard';
import TravelCoordinationDashboard from './components/Dashboard/TravelCoordinationDashboard';
import TravelDeskDashboard from './components/Dashboard/TravelDeskDashboard';
import SystemSettings from './components/Dashboard/SystemSettings';
import InvestmentManagementDashboard from './components/Dashboard/InvestmentManagementDashboard';

function AppContent() {
  const [activeDashboard, setActiveDashboard] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [toasts, setToasts] = useState([]);
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);

  const addToast = (message, type = 'success', duration = 5000) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type, duration }]);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  const handleNewAction = (actionId) => {
    switch (actionId) {
      case 1: // New Payment
        // Navigate to payables section for new payment
        setActiveDashboard('payables');
        console.log('Navigating to New Payment form');
        break;
      case 2: // New Employee
        // Navigate to employee management
        setActiveDashboard('employee-management');
        console.log('Navigating to New Employee form');
        break;
      case 3: // New Invoice
        // Navigate to invoices section
        setActiveDashboard('invoices');
        console.log('Navigating to New Invoice form');
        break;
      default:
        console.log('Unknown action:', actionId);
    }
  };

  const bankAccounts = [
    {
      name: "Primary Business Account",
      bank: "HSBC",
      balance: "$1,250,000",
      currency: "USD",
      type: "Business"
    },
    {
      name: "Property Management",
      bank: "Standard Chartered",
      balance: "$450,000",
      currency: "USD",
      type: "Property"
    },
    {
      name: "Investment Portfolio",
      bank: "Goldman Sachs",
      balance: "$650,000",
      currency: "USD",
      type: "Investment"
    },
    {
      name: "Operations Account",
      bank: "Emirates NBD",
      balance: "$100,000",
      currency: "AED",
      type: "Operations"
    }
  ];

  const recentTransactions = [
    {
      id: 1,
      type: "payment",
      description: "Racing Team - Monaco Event",
      amount: "$45,000",
      date: "2024-01-15",
      status: "completed",
      account: "Primary Business"
    },
    {
      id: 2,
      type: "transfer",
      description: "Property Maintenance - Muscat",
      amount: "$12,500",
      date: "2024-01-14",
      status: "pending",
      account: "Property Management"
    },
    {
      id: 3,
      type: "payment",
      description: "Fleet Maintenance",
      amount: "$8,200",
      date: "2024-01-13",
      status: "completed",
      account: "Operations"
    },
    {
      id: 4,
      type: "deposit",
      description: "Investment Returns",
      amount: "$25,000",
      date: "2024-01-12",
      status: "completed",
      account: "Investment"
    }
  ];


  const getDashboardName = () => {
    switch (activeDashboard) {
      case 'dashboard':
        return 'Executive Dashboard';
      case 'financial':
        return 'Financial Advisor Dashboard';
      case 'overview':
        return 'Financial Advisor Overview';
      case 'payments':
        return 'Payments';
      case 'treasury':
        return 'Treasury Dashboard';
      case 'banking':
        return 'Banking Dashboard';
      case 'accounting':
        return 'Accounting Overview';
      case 'chart-of-accounts':
        return 'Chart of Accounts';
      case 'transactions':
        return 'Transactions';
      case 'invoices':
        return 'Invoices';
      case 'journal-entries':
        return 'Journal Entries';
      case 'reports':
        return 'Reports';
      case 'payables':
        return 'Payables';
      case 'receivables':
        return 'Receivables';
      case 'payroll':
      case 'payroll-mappings':
      case 'payroll-journals':
      case 'payroll-runs':
        return 'Payroll Journal';
      case 'financial-reports':
        return 'Financial Reports';
      case 'operations':
      case 'spv-company':
      case 'racing-team':
        return 'Racing Operations Overview';
      case 'consultants':
      case 'service-providers':
        return 'Head of Operations Dashboard';
      case 'logistics':
        return 'Logistics Dashboard';
      case 'racing-payments':
        return 'Racing Payments Dashboard';
      case 'pa-chairman':
      case 'executive-assistant':
      case 'hr-office':
        return 'HR & Office Support Dashboard';
      case 'employee-management':
        return 'Employee Management';
      case 'leave-management':
        return 'Leave Management';
      case 'office-support':
        return 'Office Support';
      case 'travel-desk':
        return 'Travel Desk';
      case 'house-management':
      case 'house-manager-muscat':
      case 'muscat-house':
      case 'abroad-house':
      case 'maintenance':
      case 'purchases':
        return 'House Management Dashboard';
      case 'maintenance-scheduling':
        return 'Maintenance Scheduling Dashboard';
      case 'fleet-management':
        return 'Fleet Management Dashboard';
      case 'fleet-manager':
        return 'Fleet Manager Dashboard';
      case 'vehicles':
        return 'Vehicle Management';
      case 'drivers':
        return 'Driver Management';
      case 'fleet-maintenance':
        return 'Fleet Maintenance';
      case 'scheduling':
        return 'Maintenance Scheduling';
      case 'predictive-maintenance':
        return 'Predictive Maintenance System';
      case 'racing-operations':
        return 'Racing Operations Dashboard';
      case 'team-management':
        return 'Team Management';
      case 'travel-coordination':
        return 'Travel Coordination';
      case 'investment-management':
        return 'Investment Management Overview';
      case 'investment-funds':
        return 'Investment Funds';
      case 'investment-investors':
        return 'Investment Investors';
      case 'investment-commitments':
        return 'Investment Commitments';
      case 'investment-capital-calls':
        return 'Capital Calls';
      case 'investment-alerts':
        return 'Capital Call Alerts';
      default:
        return 'Executive Dashboard';
    }
  };

  const getDashboardSubtitle = () => {
    switch (activeDashboard) {
      case 'accounting':
        return 'Welcome back, Chairman! Here\'s your accounting overview';
      case 'chart-of-accounts':
        return 'Overview of all accounts today';
      case 'payables':
        return 'Manage pending and completed payments today';
      case 'receivables':
        return 'Monitor and manage your accounts receivable';
      case 'payments':
        return 'Manage payments and monitor debit card alerts';
      case 'financial-reports':
        return 'View Profit & Loss, Balance Sheet, Cash Flow today';
      default:
        return 'Welcome back, Chairman! Here\'s what\'s happening today';
    }
  };

  const renderDashboard = () => {
    switch (activeDashboard) {
      case 'dashboard':
        return <ExecutiveDashboard />;
      case 'financial':
        return <FinancialDashboard bankAccounts={bankAccounts} recentTransactions={recentTransactions} onNavigate={setActiveDashboard} />;
      case 'payments':
        return <PaymentsDashboard bankAccounts={bankAccounts} recentTransactions={recentTransactions} onNavigate={setActiveDashboard} />;
      case 'treasury':
        return <TreasuryDashboard onNavigate={setActiveDashboard} />;
      case 'banking':
        return <BankingDashboard bankAccounts={bankAccounts} recentTransactions={recentTransactions} onNavigate={setActiveDashboard} />;
      case 'overview':
        return <FinancialAdvisorOverviewDashboard bankAccounts={bankAccounts} recentTransactions={recentTransactions} onNavigate={setActiveDashboard} />;
      case 'accounting':
      case 'chart-of-accounts':
      case 'transactions':
      case 'invoices':
      case 'journal-entries':
      case 'reports':
        return <AccountingDashboard activeDashboard={activeDashboard} onNavigate={setActiveDashboard} />;
      case 'ocr-invoice-upload':
        return <OCRInvoiceUploadForm onBack={() => setActiveDashboard('accounting')} />;
      case 'payables':
        return <AccountingDashboard activeDashboard={activeDashboard} onNavigate={setActiveDashboard} />;
      case 'receivables':
        return <ReceivablesPage onBack={() => setActiveDashboard('accounting')} />;
      case 'payroll':
      case 'payroll-mappings':
      case 'payroll-journals':
      case 'payroll-runs':
        return <PayrollJournalDashboard onNavigate={setActiveDashboard} activeSection={activeDashboard} />;
      case 'financial-reports':
        return <AccountingDashboard activeDashboard={activeDashboard} onNavigate={setActiveDashboard} />;
      case 'operations':
      case 'spv-company':
      case 'racing-team':
      case 'consultants':
      case 'service-providers':
        return <OperationsDashboard initialTab={activeDashboard} />;
      case 'pa-chairman':
      case 'executive-assistant':
      case 'hr-office':
      case 'employee-management':
      case 'leave-management':
      case 'office-support':
      case 'travel-desk':
        return <HRDashboard activeDashboard={activeDashboard} />;
      case 'house-management':
        return <HouseManagementDashboard />;
      case 'purchases':
        return <HousePurchaseForm onBack={() => setActiveDashboard('house-management')} />;
      case 'muscat-house':
        return <MuscatHouseDashboard onBack={() => setActiveDashboard('house-management')} />;
      case 'abroad-house':
        return <AbroadHouseDashboard onBack={() => setActiveDashboard('house-management')} />;
      case 'maintenance':
        return <MaintenanceDashboard onBack={() => setActiveDashboard('house-management')} />;
      case 'maintenance-scheduling':
        return <MaintenanceSchedulingDashboard onBack={() => setActiveDashboard('house-management')} />;
      // Fleet Management Cases - FIXED
      case 'fleet-management':
        return <FleetManagementDashboard onNavigate={setActiveDashboard} />;
      case 'fleet-manager':
        return <FleetManagementDashboard onNavigate={setActiveDashboard} />;
      case 'vehicles':
        return <VehicleManagementDashboard onBack={() => setActiveDashboard('fleet-management')} />;
      case 'drivers':
        return <DriverManagementDashboard onBack={() => setActiveDashboard('fleet-management')} />;
      case 'fleet-maintenance':
        return <FleetMaintenanceDashboard onBack={() => setActiveDashboard('fleet-management')} />;
      case 'scheduling':
        return <MaintenanceSchedulingDashboard onBack={() => setActiveDashboard('fleet-management')} />;
      case 'predictive-maintenance':
      case 'pm-alerts':
      case 'pm-models':
      case 'pm-data-management':
        return <PredictiveMaintenanceDashboard activeSection={activeDashboard} onNavigate={setActiveDashboard} />;
      // Racing Operations Cases - FIXED
      case 'racing-operations':
        return <OperationsDashboard initialTab='racing-team' />;
      case 'team-management':
        return <TeamManagementDashboard onBack={() => setActiveDashboard('racing-operations')} />;
         case 'racing-payments':
        return <RacingPaymentsDashboard onBack={() => setActiveDashboard('racing-operations')} />;
      case 'travel-coordination':
        return <TravelCoordinationDashboard onBack={() => setActiveDashboard('racing-operations')} />;
        case 'logistics':
          return <LogisticsDashboard onBack={() => setActiveDashboard('racing-operations')} />;
        case 'investment-management':
        case 'investment-funds':
        case 'investment-investors':
        case 'investment-commitments':
        case 'investment-capital-calls':
        case 'investment-alerts':
          return <InvestmentManagementDashboard activeDashboard={activeDashboard} activeSection={activeDashboard} />;
        case 'settings':
          return <SystemSettings addToast={addToast} />;
        default:
          return <ExecutiveDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 transition-all duration-500">
      <div className="flex h-screen overflow-hidden">
        {sidebarOpen && <Sidebar onNavigate={setActiveDashboard} activeDashboard={activeDashboard} />}
        <div className="flex-1 flex flex-col overflow-hidden bg-white">
          <Header
            currentDashboard={getDashboardName()}
            subtitle={getDashboardSubtitle()}
            onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
            onNewAction={handleNewAction}
            onToggleChatbot={() => setIsChatbotOpen(!isChatbotOpen)}
          />
          <main className="flex-1 overflow-y-auto bg-gray-50">
            {renderDashboard()}
          </main>
        </div>
      </div>
      <Chatbot isOpen={isChatbotOpen} onToggle={() => setIsChatbotOpen(!isChatbotOpen)} />
      <ToastContainer toasts={toasts} onRemoveToast={removeToast} />
    </div>
  );
}

function App() {
  return <AppContent />;
}

export default App;
