import React, { useState } from 'react';
import {
  BarChart3,
  AlertTriangle,
  TrendingUp,
  Activity,
  Database,
  Upload,
  Settings,
  TestTube,
  BookOpen,
  FileText,
  Code,
  Play,
  CheckCircle,
  ChevronDown,
  Cpu,
  Zap,
  Wrench,
  Eye,
  Download,
  RefreshCw,
  Layers,
  Target,
  PieChart,
  LineChart,
  GitBranch,
  Terminal,
  HelpCircle,
  Info,
  ExternalLink
} from 'lucide-react';

const predictiveMaintenanceMenuItems = [
  {
    id: "dashboard",
    icon: BarChart3,
    label: "Dashboard",
    submenu: [
      { id: "pm-alerts", label: "Alerts", icon: AlertTriangle },
      { id: "pm-models", label: "Models", icon: Cpu },
      { id: "pm-data-management", label: "Data Management", icon: Database }
    ]
  },
  {
    id: "api-endpoints",
    icon: Code,
    label: "API Endpoints",
    submenu: [
      { id: "data-upload", label: "Data Upload", icon: Upload },
      { id: "model-training", label: "Model Training", icon: Cpu },
      { id: "predictions-api", label: "Predictions", icon: Target },
      { id: "alerts-api", label: "Alerts Management", icon: AlertTriangle },
      { id: "scheduler", label: "Scheduler", icon: RefreshCw }
    ]
  },
  {
    id: "data-management",
    icon: Database,
    label: "Data Management",
    submenu: [
      { id: "sample-data", label: "Sample Data", icon: Download },
      { id: "data-preprocessing", label: "Preprocessing", icon: Settings },
      { id: "data-validation", label: "Validation", icon: CheckCircle },
      { id: "data-export", label: "Export Tools", icon: ExternalLink }
    ]
  },
  {
    id: "testing",
    icon: TestTube,
    label: "Testing & Validation",
    submenu: [
      { id: "model-testing", label: "Model Testing", icon: Target },
      { id: "prediction-testing", label: "Prediction Testing", icon: TrendingUp },
      { id: "end-to-end", label: "End-to-End Tests", icon: GitBranch },
      { id: "performance", label: "Performance Tests", icon: Activity },
      { id: "integration", label: "Integration Tests", icon: Layers }
    ]
  },
  {
    id: "documentation",
    icon: BookOpen,
    label: "Documentation",
    submenu: [
      { id: "getting-started", label: "Getting Started", icon: Play },
      { id: "api-docs", label: "API Documentation", icon: FileText },
      { id: "user-guide", label: "User Guide", icon: HelpCircle },
      { id: "troubleshooting", label: "Troubleshooting", icon: Wrench },
      { id: "changelog", label: "Changelog", icon: Info }
    ]
  }
];

function PredictiveMaintenanceSidebar({ onNavigate, activeSection = 'overview' }) {
  const [activeItem, setActiveItem] = useState('dashboard');
  const [expandedItems, setExpandedItems] = useState(['dashboard']); // Default expanded

  const toggleExpanded = (itemId) => {
    setExpandedItems(prev =>
      prev.includes(itemId)
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const handleItemClick = (itemId, subItemId = null) => {
    const fullId = subItemId ? `${itemId}-${subItemId}` : itemId;
    setActiveItem(fullId);
    if (onNavigate) {
      onNavigate(fullId);
    }
  };

  const handleMainItemClick = (item) => {
    if (item.submenu) {
      toggleExpanded(item.id);
      // Auto-expand and navigate to first submenu item
      if (!expandedItems.includes(item.id) && item.submenu.length > 0) {
        handleItemClick(item.id, item.submenu[0].id);
      } else {
        handleItemClick(item.id);
      }
    } else {
      handleItemClick(item.id);
    }
  };

  const isItemActive = (itemId, subItemId = null) => {
    const fullId = subItemId ? `${itemId}-${subItemId}` : itemId;
    return activeItem === fullId || activeSection === fullId;
  };

  return (
    <div
      className="transition duration-300 ease-in-out w-72 flex flex-col relative z-10 shadow-xl"
      style={{
        backgroundColor: "#1E3A5F",
        color: "#FFFFFF",
        height: "100vh",
        borderRight: "1px solid rgba(255, 255, 255, 0.1)"
      }}
    >
      {/* Header */}
      <div
        className="p-6 border-b"
        style={{ borderColor: "rgba(255, 255, 255, 0.1)" }}
      >
        <div className="flex items-center space-x-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg"
            style={{ backgroundColor: "#FFFFFF" }}
          >
            <Cpu className="w-6 h-6" style={{ color: "#1E3A5F" }} />
          </div>
          <div>
            <h1 className="text-lg font-bold" style={{ color: "#FFFFFF" }}>
              Predictive Maintenance
            </h1>
            <p className="text-xs" style={{ color: "rgba(255, 255, 255, 0.7)" }}>
              AI-Powered System
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {predictiveMaintenanceMenuItems.map((item) => {
          const Icon = item.icon;
          const isActive = isItemActive(item.id);
          const isExpanded = expandedItems.includes(item.id);

          return (
            <div key={item.id} className="mb-2">
              <button
                onClick={() => handleMainItemClick(item)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-left transition-all duration-200 group hover:bg-white hover:bg-opacity-10`}
                style={{
                  backgroundColor: isActive ? "rgba(255, 255, 255, 0.15)" : "transparent",
                  color: "#FFFFFF",
                  border: isActive ? "1px solid rgba(255, 255, 255, 0.2)" : "none"
                }}
              >
                <div className="flex items-center space-x-3">
                  <Icon
                    className="w-5 h-5 flex-shrink-0"
                    style={{
                      color: isActive ? "#FFFFFF" : "rgba(255, 255, 255, 0.7)",
                      transition: "color 0.2s"
                    }}
                  />
                  <span className="font-medium text-sm">{item.label}</span>
                </div>
                <div className="flex items-center space-x-2">
                  {item.submenu && (
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                      style={{ color: "rgba(255, 255, 255, 0.6)" }}
                    />
                  )}
                </div>
              </button>

              {/* Submenu */}
              {item.submenu && isExpanded && (
                <div className="ml-6 mt-2 space-y-1 animate-in slide-in-from-top-2 duration-200">
                  {item.submenu.map((subItem) => {
                    const SubIcon = subItem.icon;
                    const isSubActive = isItemActive(item.id, subItem.id);

                    return (
                      <button
                        key={subItem.id}
                        onClick={() => handleItemClick(item.id, subItem.id)}
                        className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-lg text-left transition-all duration-200 hover:bg-white hover:bg-opacity-10`}
                        style={{
                          backgroundColor: isSubActive ? "rgba(255, 255, 255, 0.1)" : "transparent",
                          color: isSubActive ? "#FFFFFF" : "rgba(255, 255, 255, 0.75)",
                          borderLeft: isSubActive ? "3px solid #FFFFFF" : "3px solid transparent",
                          marginLeft: "-3px",
                          paddingLeft: "19px"
                        }}
                      >
                        <SubIcon
                          className="w-4 h-4 flex-shrink-0"
                          style={{
                            color: isSubActive ? "#FFFFFF" : "rgba(255, 255, 255, 0.6)"
                          }}
                        />
                        <span className="text-sm font-medium">{subItem.label}</span>
                        {isSubActive && (
                          <div className="ml-auto w-2 h-2 rounded-full bg-white animate-pulse"></div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Footer */}
      <div
        className="p-4 border-t"
        style={{ borderColor: "rgba(255, 255, 255, 0.1)" }}
      >
        <div
          className="flex items-center space-x-3 p-3 rounded-xl"
          style={{ backgroundColor: "rgba(255, 255, 255, 0.05)" }}
        >
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center"
            style={{ backgroundColor: "rgba(255, 255, 255, 0.1)" }}
          >
            <Terminal className="w-5 h-5" style={{ color: "#FFFFFF" }} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium" style={{ color: "#FFFFFF" }}>
              System Status
            </p>
            <p className="text-xs" style={{ color: "rgba(255, 255, 255, 0.7)" }}>
              All systems operational
            </p>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
            <span className="text-xs text-green-400">Online</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PredictiveMaintenanceSidebar;
