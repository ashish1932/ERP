import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Car,
  Users,
  Calendar,
  MapPin,
  AlertCircle,
  Clock,
  Plus,
  Eye,
  Navigation,
  TrendingUp,
  Fuel,
  Wrench,
  Activity,
  Sun,
  Moon
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';

const FleetManagementDashboard = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [fleetStats, setFleetStats] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [recentTrips, setRecentTrips] = useState([]);
  const [utilizationData, setUtilizationData] = useState([]);
  const [fuelEfficiencyData, setFuelEfficiencyData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    fetchFleetData();
    const interval = setInterval(fetchFleetData, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchFleetData = async () => {
    try {
      const [statsRes, vehiclesRes, driversRes, utilizationRes] = await Promise.all([
        axios.get('http://localhost:8000/api/fleet-realtime/fleet/stats'),
        axios.get('http://localhost:8000/api/vehicles/'),
        axios.get('http://localhost:8000/api/drivers/'),
        axios.get('http://localhost:8000/api/fleet-realtime/fleet/utilization')
      ]);

      const stats = statsRes.data;
      setFleetStats([
        {
          title: "Total Vehicles",
          value: stats.totalVehicles.toString(),
          change: `+${stats.activeVehicles}`,
          icon: Car,
          color: "from-blue-500 to-cyan-600"
        },
        {
          title: "Active Drivers",
          value: stats.activeDrivers.toString(),
          change: `${stats.totalDrivers}`,
          icon: Users,
          color: "from-green-500 to-emerald-600"
        },
        {
          title: "Monthly Fuel Cost",
          value: `$${stats.totalFuelCost.toFixed(2)}`,
          change: "+12.5%",
          icon: Fuel,
          color: "from-purple-500 to-violet-600"
        },
        {
          title: "Fleet Utilization",
          value: `${(utilizationRes.data.utilization.reduce((acc, d) => acc + d.utilizationRate, 0) / utilizationRes.data.utilization.length * 100).toFixed(1)}%`,
          change: "Target: 80%",
          icon: Activity,
          color: "from-orange-500 to-red-600"
        }
      ]);

      setVehicles(vehiclesRes.data);
      setDrivers(driversRes.data);
      setUtilizationData(utilizationRes.data.utilization);

      // Mock recent trips from driver trip logs
      const allTrips = [];
      driversRes.data.forEach(driver => {
        if (driver.tripLogs) {
          driver.tripLogs.slice(-3).forEach(trip => {
            allTrips.push({
              id: `${driver.id}-${trip.timestamp}`,
              vehicle: driver.assignedVehicle || 'Unassigned',
              driver: driver.name,
              route: `${trip.startLocation} → ${trip.endLocation}`,
              distance: `${trip.distance} km`,
              duration: `${Math.floor(trip.duration / 60)}h ${trip.duration % 60}m`,
              date: new Date(trip.timestamp).toLocaleDateString(),
              purpose: trip.purpose
            });
          });
        }
      });
      setRecentTrips(allTrips.slice(-5));

      // Generate fuel efficiency chart data
      const fuelData = vehiclesRes.data.map(vehicle => ({
        name: `${vehicle.make} ${vehicle.model}`,
        efficiency: vehicle.fuelEfficiency ? parseFloat(vehicle.fuelEfficiency) : Math.random() * 20 + 10,
        fuelCost: vehicle.fuelLogs ? vehicle.fuelLogs.reduce((sum, log) => sum + log.cost, 0) : 0
      }));
      setFuelEfficiencyData(fuelData);

    } catch (error) {
      console.error('Error fetching fleet data:', error);
      setError('Failed to load fleet data. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'vehicles', label: 'Vehicles' },
    { id: 'drivers', label: 'Drivers' },
    { id: 'trips', label: 'Trips' }
  ];

  if (loading) {
    return (
      <div className={`p-6 space-y-6 min-h-full ${darkMode ? 'bg-gray-900 text-white' : 'bg-white text-black'}`}>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          <span className="ml-3 text-lg">Loading fleet data...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`p-6 space-y-6 min-h-full ${darkMode ? 'bg-gray-900 text-white' : 'bg-white text-black'}`}>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Error Loading Data</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={() => {
                setError(null);
                setLoading(true);
                fetchFleetData();
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`p-6 space-y-6 min-h-full ${darkMode ? 'bg-gray-900 text-white' : 'bg-white text-black'}`}>
      {/* Theme Toggle */}
      <div className="flex justify-end mb-4">
        <button
          onClick={() => setDarkMode(!darkMode)}
          className={`p-2 rounded-lg ${darkMode ? 'bg-gray-700 text-yellow-400' : 'bg-gray-200 text-gray-800'} hover:opacity-80 transition-colors`}
        >
          {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
      </div>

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

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {fleetStats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className={`rounded-xl p-6 shadow-sm border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">
                        {stat.title}
                      </p>
                      <p className="text-2xl font-bold text-gray-800 mt-1">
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

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Fuel Efficiency Chart */}
            <div className={`rounded-xl p-6 shadow-sm border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Fuel Efficiency by Vehicle</h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={fuelEfficiencyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="efficiency" fill="#8884d8" name="Efficiency (km/L)" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Driver Utilization Chart */}
            <div className={`rounded-xl p-6 shadow-sm border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Driver Utilization (Last 30 Days)</h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={utilizationData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="driver_name" />
                  <YAxis />
                  <Tooltip formatter={(value) => `${(value * 100).toFixed(1)}%`} />
                  <Bar dataKey="utilizationRate" fill="#82ca9d" name="Utilization Rate" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Vehicles */}
            <div className={`rounded-xl p-6 shadow-sm border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-800">
                  Vehicle Fleet
                </h2>
                <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  View All
                </button>
              </div>
              <div className="space-y-4">
                {vehicles.slice(0, 4).map((vehicle) => (
                  <div key={vehicle.id} className="p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-sm font-medium text-gray-800">
                        {vehicle.make} {vehicle.model}
                      </h3>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        vehicle.status === 'Active' ? 'bg-green-100 text-green-800' :
                        vehicle.status === 'Maintenance' ? 'bg-orange-100 text-orange-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {vehicle.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Car className="w-3 h-3" />
                        <span>{vehicle.plate}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <MapPin className="w-3 h-3" />
                        <span>{vehicle.location || 'Unknown'}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Users className="w-3 h-3" />
                        <span>{vehicle.driver || 'Unassigned'}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Fuel className="w-3 h-3" />
                        <span>{vehicle.currentFuelLevel ? `${vehicle.currentFuelLevel.toFixed(1)}%` : 'N/A'}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Navigation className="w-3 h-3" />
                        <span>{vehicle.mileage ? `${vehicle.mileage.toFixed(0)} km` : 'N/A'}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Activity className="w-3 h-3" />
                        <span>{vehicle.currentSpeed ? `${vehicle.currentSpeed.toFixed(0)} km/h` : 'Stationary'}</span>
                      </div>
                    </div>
                    <div className="mt-2 pt-2 border-t border-gray-200">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-500">Next Service:</span>
                        <span className="text-gray-800 font-medium">{vehicle.nextPM || 'N/A'}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Drivers */}
            <div className={`rounded-xl p-6 shadow-sm border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-800">
                  Drivers
                </h2>
                <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                  Manage All
                </button>
              </div>
              <div className="space-y-4">
                {drivers.slice(0, 4).map((driver) => (
                  <div key={driver.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                        <span className="text-white font-medium text-sm">
                          {driver.name.split(' ').map(n => n[0]).join('')}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-800">
                          {driver.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {driver.assignedVehicle || 'Unassigned'}
                        </p>
                        <div className="flex items-center space-x-2 mt-1">
                          <div className="flex items-center space-x-1">
                            <MapPin className="w-3 h-3 text-gray-400" />
                            <span className="text-xs text-gray-500">
                              {driver.location || 'Unknown'}
                            </span>
                          </div>
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                            driver.status === 'Active' ? 'bg-green-100 text-green-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {driver.status}
                          </span>
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                            driver.isOnDuty ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            {driver.isOnDuty ? 'On Duty' : 'Off Duty'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">
                        {driver.experience || 'N/A'}
                      </p>
                      <p className="text-xs text-gray-500">
                        Rating: {driver.rating}/5.0
                      </p>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        driver.licenseType === 'Full' ? 'bg-green-100 text-green-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {driver.licenseType}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Trips */}
          <div className={`rounded-xl p-6 shadow-sm border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-800">
                Recent Trips
              </h2>
              <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                View All
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Vehicle</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Driver</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Route</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Distance</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Duration</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentTrips.map((trip) => (
                    <tr key={trip.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 text-sm text-gray-800">{trip.vehicle}</td>
                      <td className="py-3 px-4 text-sm text-gray-800">{trip.driver}</td>
                      <td className="py-3 px-4 text-sm text-gray-600">{trip.route}</td>
                      <td className="py-3 px-4 text-sm text-gray-600">{trip.distance}</td>
                      <td className="py-3 px-4 text-sm text-gray-600">{trip.duration}</td>
                      <td className="py-3 px-4 text-sm text-gray-600">{trip.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Vehicles Tab */}
      {activeTab === 'vehicles' && (
        <div className={`rounded-xl p-6 shadow-sm border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Fleet Vehicles</h2>
            <button className="px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2">
              <Plus className="w-4 h-4" />
              <span>Add Vehicle</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {vehicles.map((vehicle) => (
              <div key={vehicle.id} className="p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-gray-800">
                    {vehicle.make} {vehicle.model}
                  </h3>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                    vehicle.status === 'Active' ? 'bg-green-100 text-green-800' :
                    vehicle.status === 'Maintenance' ? 'bg-orange-100 text-orange-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {vehicle.status}
                  </span>
                </div>
                <div className="space-y-2 text-xs text-gray-500">
                  <div className="flex items-center space-x-2">
                    <Car className="w-3 h-3" />
                    <span>Plate: {vehicle.plate}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-3 h-3" />
                    <span>Location: {vehicle.location}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Users className="w-3 h-3" />
                    <span>Driver: {vehicle.driver}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Navigation className="w-3 h-3" />
                    <span>Mileage: {vehicle.mileage}</span>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-500">Next Service:</span>
                    <span className="text-gray-800 font-medium">{vehicle.nextPM}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Drivers Tab */}
      {activeTab === 'drivers' && (
        <div className={`rounded-xl p-6 shadow-sm border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Fleet Drivers</h2>
            <button className="px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2">
              <Plus className="w-4 h-4" />
              <span>Add Driver</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {drivers.map((driver) => (
              <div key={driver.id} className="flex items-center justify-between p-4 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-medium text-sm">
                      {driver.name.split(' ').map(n => n[0]).join('')}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      {driver.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {driver.assignedVehicle || 'Unassigned'}
                    </p>
                    <div className="flex items-center space-x-2 mt-1">
                      <div className="flex items-center space-x-1">
                        <MapPin className="w-3 h-3 text-gray-400" />
                        <span className="text-xs text-gray-500">
                          {driver.location}
                        </span>
                      </div>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        driver.status === 'Active' ? 'bg-green-100 text-green-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {driver.status}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500">
                    {driver.experience}
                  </p>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                    driver.licenseType === 'Full' ? 'bg-green-100 text-green-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {driver.licenseType}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Trips Tab */}
      {activeTab === 'trips' && (
        <div className={`rounded-xl p-6 shadow-sm border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Recent Trips</h2>
            <button className="px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2">
              <Plus className="w-4 h-4" />
              <span>Book Trip</span>
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Vehicle</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Driver</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Route</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Distance</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Duration</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Date</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Purpose</th>
                </tr>
              </thead>
              <tbody>
                {recentTrips.map((trip) => (
                  <tr key={trip.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-sm text-gray-800">{trip.vehicle}</td>
                    <td className="py-3 px-4 text-sm text-gray-800">{trip.driver}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{trip.route}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{trip.distance}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{trip.duration}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{trip.date}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{trip.purpose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className={`rounded-xl p-6 shadow-sm border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors text-center">
            <Car className="w-6 h-6 text-blue-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-800">Add Vehicle</p>
          </button>
          <button className="p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors text-center">
            <Users className="w-6 h-6 text-green-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-800">Add Driver</p>
          </button>
          <button className="p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors text-center">
            <Calendar className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-800">Book Trip</p>
          </button>
          <button className="p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors text-center">
            <Wrench className="w-6 h-6 text-orange-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-800">Schedule Maintenance</p>
          </button>
        </div>
      </div>

    </div>
  );
};

export default FleetManagementDashboard;
