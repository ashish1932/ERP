import { Filter, Menu, Plus, Search, Bell, ChevronDown, CloudSun, Sun, Cloud, CloudRain, Search as SearchIcon, MapPin, Thermometer, Wind, Droplets, MessageCircle } from 'lucide-react';
import React, { useState, useEffect, useCallback, memo } from 'react';
import axios from 'axios';

// New Menu Component
function NewMenu({ onNewAction }) {
  const newOptions = [
    { id: 1, label: "New Payment", icon: "💳" },
    { id: 2, label: "New Employee", icon: "👤" },
    { id: 3, label: "New Invoice", icon: "📄" }
  ];

  return (
    <div className="p-4 rounded-xl shadow-md bg-white w-64 absolute top-full left-0 mt-2 z-10">
      <h2 className="text-lg font-bold mb-2">Create New</h2>
      {newOptions.map(option => (
        <button
          key={option.id}
          onClick={() => onNewAction(option.id)}
          className="w-full text-left py-2 px-3 hover:bg-gray-100 rounded-lg transition-colors flex items-center space-x-3"
        >
          <span>{option.icon}</span>
          <span className="text-sm">{option.label}</span>
        </button>
      ))}
    </div>
  );
}

// Notification Widget Component
function NotificationWidget() {
  const notifications = [
    { id: 1, message: "New payment received", time: "2 min ago" },
    { id: 2, message: "Maintenance scheduled", time: "1 hour ago" },
    { id: 3, message: "Employee onboarding complete", time: "3 hours ago" }
  ];

  return (
    <div className="p-4 rounded-xl shadow-md bg-white w-80 absolute right-0 top-12 z-10">
      <h2 className="text-lg font-bold mb-2">Notifications</h2>
      {notifications.map(notif => (
        <div key={notif.id} className="py-2 border-b last:border-b-0">
          <p className="text-sm">{notif.message}</p>
          <p className="text-xs text-gray-500">{notif.time}</p>
        </div>
      ))}
    </div>
  );
}


// Profile Widget Component
function ProfileWidget({ onClose }) {
  const profileOptions = [
    { id: 1, label: "View Profile", icon: "👤" },
    { id: 2, label: "Account Settings", icon: "⚙️" },
    { id: 3, label: "Help & Support", icon: "❓" },
    { id: 4, label: "Sign Out", icon: "🚪" }
  ];

  return (
    <div className="p-4 rounded-xl shadow-md bg-white w-64 absolute right-0 top-12 z-10">
      <div className="flex items-center space-x-3 mb-4 pb-4 border-b">
        <img
          src="https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg?auto=compress&cs=tinysrgb&cs=tinysrgb&w=64&h=64&dpr=2"
          alt="User"
          className="w-12 h-12 rounded-full ring-2 ring-blue-500"
        />
        <div>
          <p className="text-sm font-medium text-gray-900">Chairman</p>
          <p className="text-xs text-gray-500">Family Office</p>
        </div>
      </div>

      {profileOptions.map(option => (
        <button
          key={option.id}
          onClick={() => {
            // Handle profile actions
            if (option.id === 4) {
              // Sign out logic
              console.log('Sign out');
            }
            onClose();
          }}
          className="w-full text-left py-2 px-3 hover:bg-gray-100 rounded-lg transition-colors flex items-center space-x-3"
        >
          <span>{option.icon}</span>
          <span className="text-sm">{option.label}</span>
        </button>
      ))}
    </div>
  );
}

// Search Results Component
function SearchResults({ results, isSearching, onResultClick }) {
  if (isSearching) {
    return (
      <div className="absolute top-full left-0 mt-2 w-full bg-white border border-gray-200 rounded-xl shadow-lg z-10 p-4">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
          <span className="ml-2 text-sm text-gray-600">Searching...</span>
        </div>
      </div>
    );
  }

  if (!results || results.length === 0) {
    return null;
  }

  return (
    <div className="absolute top-full left-0 mt-2 w-full bg-white border border-gray-200 rounded-xl shadow-lg z-10 max-h-80 overflow-y-auto">
      {results.map(result => (
        <button
          key={result.id}
          onClick={() => onResultClick(result)}
          className="w-full text-left p-3 hover:bg-gray-50 border-b border-gray-100 last:border-b-0 flex items-center space-x-3"
        >
          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-xs font-medium text-blue-600">
            {result.type[0]}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">{result.title}</p>
            <p className="text-xs text-gray-500">{result.subtitle}</p>
          </div>
        </button>
      ))}
    </div>
  );
}

// Weather Widget Component
function WeatherWidget({ weather, selectedCountry, setSelectedCountry, onCountryChange, isLoading, error }) {
  if (isLoading) {
    return (
      <div className="p-4 rounded-xl shadow-md bg-white w-96 absolute right-0 top-12 z-10">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <span className="ml-3 text-sm text-gray-600">Loading weather...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 rounded-xl shadow-md bg-white w-96 absolute right-0 top-12 z-10">
        <div className="text-center py-8">
          <p className="text-sm text-red-600 mb-2">Failed to load weather data</p>
          <button
            onClick={() => window.location.reload()}
            className="px-3 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!weather) return null;

  const temp = weather.temp;
  const condition = weather.condition;
  const humidity = weather.humidity;
  const windSpeed = weather.windSpeed;
  const location = weather.location;

  const countries = [
    'United States', 'United Kingdom', 'Germany', 'France', 'Italy', 'Spain', 'Canada',
    'Australia', 'Japan', 'China', 'India', 'Brazil', 'Mexico', 'Netherlands', 'Sweden',
    'Norway', 'Denmark', 'Finland', 'Switzerland', 'Austria', 'Belgium', 'Portugal'
  ];

  return (
    <div className="p-4 rounded-xl shadow-md bg-white w-96 absolute right-0 top-12 z-10">
      <h2 className="text-lg font-bold mb-4">Weather Details</h2>

      {/* Current Weather Summary */}
      <div className="flex items-center space-x-3 mb-4 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg">
        <Sun className="w-8 h-8 text-yellow-500" />
        <div>
          <p className="text-sm font-medium text-gray-900">{location}</p>
          <p className="text-lg font-bold text-gray-800">{temp}°C</p>
          <p className="text-sm text-gray-600">{condition}</p>
        </div>
      </div>

      {/* Detailed Weather Info */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="flex items-center space-x-2">
          <Droplets className="w-4 h-4 text-blue-500" />
          <div>
            <p className="text-xs text-gray-500">Humidity</p>
            <p className="text-sm font-medium">{humidity}%</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Wind className="w-4 h-4 text-gray-500" />
          <div>
            <p className="text-xs text-gray-500">Wind Speed</p>
            <p className="text-sm font-medium">{windSpeed} km/h</p>
          </div>
        </div>
      </div>

      {/* 3-Day Forecast */}
      <div className="mb-4">
        <h3 className="text-sm font-medium mb-2">3-Day Forecast</h3>
        <div className="space-y-2">
          {weather.forecast?.slice(0, 3).map((day, index) => (
            <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <span className="text-xs text-gray-600">{day.day}</span>
              <div className="flex items-center space-x-2">
                <Sun className="w-4 h-4 text-yellow-500" />
                <span className="text-xs font-medium">{day.temp}°C</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Country Selection */}
      <div className="border-t pt-3">
        <p className="text-sm font-medium mb-2">Select Country</p>
        <select
          value={selectedCountry}
          onChange={(e) => {
            setSelectedCountry(e.target.value);
            onCountryChange(e.target.value);
          }}
          className="w-full px-3 py-2 border rounded-lg text-sm bg-white"
        >
          <option value="">Select a country...</option>
          {countries.map(country => (
            <option key={country} value={country}>{country}</option>
          ))}
        </select>
      </div>
    </div>
  );
}

// Header Component
function Header({ currentDashboard = 'Executive Dashboard', subtitle, onToggleSidebar, onNewAction, onToggleChatbot }) {
  const [showWeather, setShowWeather] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showNewMenu, setShowNewMenu] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [weatherData, setWeatherData] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState(null);
  const [selectedCountry, setSelectedCountry] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  // Fetch weather data on mount and when country changes
  useEffect(() => {
    const countryToCity = {
      'United States': 'New York',
      'United Kingdom': 'London',
      'Germany': 'Berlin',
      'France': 'Paris',
      'Italy': 'Rome',
      'Spain': 'Madrid',
      'Canada': 'Toronto',
      'Australia': 'Sydney',
      'Japan': 'Tokyo',
      'China': 'Beijing',
      'India': 'New Delhi',
      'Brazil': 'Rio',
      'Mexico': 'Mexico City',
      'Netherlands': 'Amsterdam',
      'Sweden': 'Stockholm',
      'Norway': 'Oslo',
      'Denmark': 'Copenhagen',
      'Finland': 'Helsinki',
      'Switzerland': 'Zurich',
      'Austria': 'Vienna',
      'Belgium': 'Brussels',
      'Portugal': 'Lisbon'
    };

    const fetchWeather = async (location = "New Delhi") => {
      setWeatherLoading(true);
      setWeatherError(null);

      try {
        // Mock weather data simulating OpenWeatherMap API response
        const mockWeatherData = {
        'New Delhi': {
          location: 'New Delhi, India',
          temp: 32,
          condition: 'Sunny',
          humidity: 45,
          windSpeed: 15,
          forecast: [
            { day: 'Today', temp: 32 },
            { day: 'Tomorrow', temp: 31 },
            { day: 'Day After', temp: 33 }
          ]
        },
        'London': {
          location: 'London, UK',
          temp: 18,
          condition: 'Cloudy',
          humidity: 65,
          windSpeed: 12,
          forecast: [
            { day: 'Today', temp: 18 },
            { day: 'Tomorrow', temp: 17 },
            { day: 'Day After', temp: 19 }
          ]
        },
        'New York': {
          location: 'New York, USA',
          temp: 22,
          condition: 'Sunny',
          humidity: 50,
          windSpeed: 8,
          forecast: [
            { day: 'Today', temp: 22 },
            { day: 'Tomorrow', temp: 23 },
            { day: 'Day After', temp: 21 }
          ]
        },
        'Tokyo': {
          location: 'Tokyo, Japan',
          temp: 26,
          condition: 'Rainy',
          humidity: 75,
          windSpeed: 20,
          forecast: [
            { day: 'Today', temp: 26 },
            { day: 'Tomorrow', temp: 25 },
            { day: 'Day After', temp: 27 }
          ]
        },
        'Paris': {
          location: 'Paris, France',
          temp: 20,
          condition: 'Partly Cloudy',
          humidity: 55,
          windSpeed: 10,
          forecast: [
            { day: 'Today', temp: 20 },
            { day: 'Tomorrow', temp: 21 },
            { day: 'Day After', temp: 19 }
          ]
        },
        'Berlin': {
          location: 'Berlin, Germany',
          temp: 15,
          condition: 'Cloudy',
          humidity: 60,
          windSpeed: 14,
          forecast: [
            { day: 'Today', temp: 15 },
            { day: 'Tomorrow', temp: 16 },
            { day: 'Day After', temp: 14 }
          ]
        },
        'Rome': {
          location: 'Rome, Italy',
          temp: 24,
          condition: 'Sunny',
          humidity: 50,
          windSpeed: 10,
          forecast: [
            { day: 'Today', temp: 24 },
            { day: 'Tomorrow', temp: 25 },
            { day: 'Day After', temp: 23 }
          ]
        },
        'Madrid': {
          location: 'Madrid, Spain',
          temp: 28,
          condition: 'Sunny',
          humidity: 40,
          windSpeed: 12,
          forecast: [
            { day: 'Today', temp: 28 },
            { day: 'Tomorrow', temp: 29 },
            { day: 'Day After', temp: 27 }
          ]
        },
        'Toronto': {
          location: 'Toronto, Canada',
          temp: 20,
          condition: 'Partly Cloudy',
          humidity: 55,
          windSpeed: 9,
          forecast: [
            { day: 'Today', temp: 20 },
            { day: 'Tomorrow', temp: 19 },
            { day: 'Day After', temp: 21 }
          ]
        },
        'Sydney': {
          location: 'Sydney, Australia',
          temp: 25,
          condition: 'Sunny',
          humidity: 60,
          windSpeed: 18,
          forecast: [
            { day: 'Today', temp: 25 },
            { day: 'Tomorrow', temp: 26 },
            { day: 'Day After', temp: 24 }
          ]
        },
        'Beijing': {
          location: 'Beijing, China',
          temp: 22,
          condition: 'Cloudy',
          humidity: 50,
          windSpeed: 11,
          forecast: [
            { day: 'Today', temp: 22 },
            { day: 'Tomorrow', temp: 21 },
            { day: 'Day After', temp: 23 }
          ]
        },
        'Rio': {
          location: 'Rio, Brazil',
          temp: 30,
          condition: 'Sunny',
          humidity: 70,
          windSpeed: 15,
          forecast: [
            { day: 'Today', temp: 30 },
            { day: 'Tomorrow', temp: 31 },
            { day: 'Day After', temp: 29 }
          ]
        },
        'Mexico City': {
          location: 'Mexico City, Mexico',
          temp: 23,
          condition: 'Partly Cloudy',
          humidity: 45,
          windSpeed: 7,
          forecast: [
            { day: 'Today', temp: 23 },
            { day: 'Tomorrow', temp: 24 },
            { day: 'Day After', temp: 22 }
          ]
        },
        'Amsterdam': {
          location: 'Amsterdam, Netherlands',
          temp: 17,
          condition: 'Rainy',
          humidity: 80,
          windSpeed: 16,
          forecast: [
            { day: 'Today', temp: 17 },
            { day: 'Tomorrow', temp: 16 },
            { day: 'Day After', temp: 18 }
          ]
        },
        'Stockholm': {
          location: 'Stockholm, Sweden',
          temp: 12,
          condition: 'Cloudy',
          humidity: 70,
          windSpeed: 13,
          forecast: [
            { day: 'Today', temp: 12 },
            { day: 'Tomorrow', temp: 13 },
            { day: 'Day After', temp: 11 }
          ]
        },
        'Oslo': {
          location: 'Oslo, Norway',
          temp: 10,
          condition: 'Rainy',
          humidity: 75,
          windSpeed: 11,
          forecast: [
            { day: 'Today', temp: 10 },
            { day: 'Tomorrow', temp: 9 },
            { day: 'Day After', temp: 11 }
          ]
        },
        'Copenhagen': {
          location: 'Copenhagen, Denmark',
          temp: 14,
          condition: 'Partly Cloudy',
          humidity: 65,
          windSpeed: 12,
          forecast: [
            { day: 'Today', temp: 14 },
            { day: 'Tomorrow', temp: 15 },
            { day: 'Day After', temp: 13 }
          ]
        },
        'Helsinki': {
          location: 'Helsinki, Finland',
          temp: 8,
          condition: 'Cloudy',
          humidity: 80,
          windSpeed: 10,
          forecast: [
            { day: 'Today', temp: 8 },
            { day: 'Tomorrow', temp: 9 },
            { day: 'Day After', temp: 7 }
          ]
        },
        'Zurich': {
          location: 'Zurich, Switzerland',
          temp: 16,
          condition: 'Sunny',
          humidity: 55,
          windSpeed: 8,
          forecast: [
            { day: 'Today', temp: 16 },
            { day: 'Tomorrow', temp: 17 },
            { day: 'Day After', temp: 15 }
          ]
        },
        'Vienna': {
          location: 'Vienna, Austria',
          temp: 18,
          condition: 'Partly Cloudy',
          humidity: 50,
          windSpeed: 9,
          forecast: [
            { day: 'Today', temp: 18 },
            { day: 'Tomorrow', temp: 19 },
            { day: 'Day After', temp: 17 }
          ]
        },
        'Brussels': {
          location: 'Brussels, Belgium',
          temp: 19,
          condition: 'Cloudy',
          humidity: 60,
          windSpeed: 11,
          forecast: [
            { day: 'Today', temp: 19 },
            { day: 'Tomorrow', temp: 18 },
            { day: 'Day After', temp: 20 }
          ]
        },
        'Lisbon': {
          location: 'Lisbon, Portugal',
          temp: 26,
          condition: 'Sunny',
          humidity: 45,
          windSpeed: 14,
          forecast: [
            { day: 'Today', temp: 26 },
            { day: 'Tomorrow', temp: 27 },
            { day: 'Day After', temp: 25 }
          ]
        }
      };

        // Simulate API delay
        setTimeout(() => {
          if (mockWeatherData[location]) {
            setWeatherData(mockWeatherData[location]);
          } else {
            // Default to New Delhi for unknown locations
            setWeatherData(mockWeatherData['New Delhi']);
          }
          setWeatherLoading(false);
        }, 500);
      } catch (error) {
        console.error('Error fetching weather data:', error);
        setWeatherError('Failed to load weather data');
        setWeatherLoading(false);
      }
    };

    const city = countryToCity[selectedCountry] || "New Delhi";
    fetchWeather(city);
  }, [selectedCountry]);

  const handleCountryChange = useCallback((country) => {
    setSelectedCountry(country);
  }, []);

  // Get user's location on mount (simulated)
  useEffect(() => {
    // Simulate geolocation - in real app, use navigator.geolocation
    setWeatherLoading(true);
    setTimeout(() => {
      // Default to New Delhi, but in real app would get actual location
      setWeatherData({
        location: 'New Delhi, India',
        temp: 32,
        condition: 'Sunny',
        humidity: 45,
        windSpeed: 15,
        forecast: [
          { day: 'Today', temp: 32 },
          { day: 'Tomorrow', temp: 31 },
          { day: 'Day After', temp: 33 }
        ]
      });
      setWeatherLoading(false);
    }, 1000);
  }, []);

  // Search functionality
  const handleSearch = async (query) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      // Mock search - in real app, this would call an API
      const mockResults = [
        { id: 1, type: 'Employee', title: 'John Doe', subtitle: 'Software Engineer' },
        { id: 2, type: 'Property', title: 'Villa 123', subtitle: 'Muscat, Oman' },
        { id: 3, type: 'Invoice', title: 'INV-2024-001', subtitle: '$15,000' },
        { id: 4, type: 'Task', title: 'Maintenance Check', subtitle: 'Due tomorrow' }
      ].filter(item =>
        item.title.toLowerCase().includes(query.toLowerCase()) ||
        item.subtitle.toLowerCase().includes(query.toLowerCase())
      );
      setSearchResults(mockResults);
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      handleSearch(searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.dropdown-container')) {
        setShowNewMenu(false);
        setShowNotifications(false);
        setShowProfile(false);
        setShowWeather(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setShowNewMenu(false);
        setShowNotifications(false);
        setShowProfile(false);
        setShowWeather(false);
        setSearchQuery('');
        setSearchResults([]);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="bg-white border-b border-gray-200 px-6 py-4 relative dropdown-container">
      <div className="flex items-center justify-between">
        {/* Left */}
        <div className="flex items-center space-x-4">
          <button
            onClick={onToggleSidebar}
            className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="hidden md:block">
            <h1 className="text-2xl font-black text-gray-900">{currentDashboard}</h1>
            <p className="text-gray-600">{subtitle || "Welcome back, Chairman! Here's what's happening today"}</p>
          </div>
        </div>

        {/* Center */}
        <div className="flex-1 max-w-md mx-8">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search Anything"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-100 border border-gray-200 rounded-xl text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              aria-label="Search"
            />
            <button className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1.5 text-gray-400 hover:text-gray-600">
              <Filter className="w-5 h-5" />
            </button>
            <MemoizedSearchResults
              results={searchResults}
              isSearching={isSearching}
              onResultClick={(result) => {
                console.log('Selected result:', result);
                setSearchQuery('');
                setSearchResults([]);
              }}
            />
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center space-x-3">
          <div className="relative hidden lg:block">
            <button
              onClick={() => setShowNewMenu(!showNewMenu)}
              className="flex items-center space-x-2 py-2 px-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:shadow-lg transition-all"
              aria-label="Create new item"
            >
              <Plus className="h-4 w-4" />
              <span className="text-sm font-medium">New</span>
            </button>
            {showNewMenu && (
              <div className="absolute top-full left-0 mt-2 z-10">
                <MemoizedNewMenu onNewAction={onNewAction} />
              </div>
            )}
          </div>

          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2.5 rounded-xl text-gray-600 hover:bg-gray-100 transition-colors"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute -top-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">3</span>
          </button>


          {/* Weather Display */}
          <button
            onClick={() => setShowWeather(!showWeather)}
            className="flex items-center space-x-2 px-3 py-2 rounded-xl text-gray-600 hover:bg-gray-100 transition-colors relative"
            aria-label="Weather information"
          >
            <CloudSun className="h-5 w-5" />
            {weatherData && !weatherLoading && (
              <div className="hidden md:flex items-center space-x-1">
                <span className="text-sm font-medium">{weatherData.temp}°C</span>
                <span className="text-xs text-gray-500">{weatherData.condition}</span>
              </div>
            )}
            {weatherLoading && (
              <div className="hidden md:flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-400"></div>
              </div>
            )}
          </button>

          {/* Chatbot */}
          <button
            onClick={onToggleChatbot}
            className="p-2.5 rounded-xl text-gray-600 hover:bg-gray-100 transition-colors"
            aria-label="Open chatbot"
          >
            <MessageCircle className="h-5 w-5" />
          </button>

          {/* Profile */}
          <button
            onClick={() => setShowProfile(!showProfile)}
            className="flex items-center space-x-3 pl-3 border-l border-gray-200 hover:bg-gray-50 rounded-lg p-2 transition-colors"
            aria-label="User profile"
          >
            <img
              src="https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg?auto=compress&cs=tinysrgb&cs=tinysrgb&w=64&h=64&dpr=2"
              alt="User avatar"
              className="w-8 h-8 rounded-full ring-2 ring-blue-500"
            />
            <div className="hidden md:block text-left">
              <p className="text-sm font-medium text-gray-900">Chairman</p>
              <p className="text-xs text-gray-500">Family Office</p>
            </div>
            <ChevronDown className="h-4 w-4 text-gray-400" />
          </button>
        </div>
      </div>


      {/* Notification Widget */}
      {showNotifications && (
        <div className="absolute right-0 top-12 z-10">
          <MemoizedNotificationWidget />
        </div>
      )}


      {/* Profile Widget */}
      {showProfile && (
        <div className="absolute right-0 top-12 z-10">
          <MemoizedProfileWidget onClose={() => setShowProfile(false)} />
        </div>
      )}

      {/* Weather Widget */}
      {showWeather && (
        <div className="absolute right-0 top-12 z-10">
          <MemoizedWeatherWidget
            weather={weatherData}
            selectedCountry={selectedCountry}
            setSelectedCountry={setSelectedCountry}
            onCountryChange={handleCountryChange}
            isLoading={weatherLoading}
            error={weatherError}
          />
        </div>
      )}
    </div>
  );
}

// Memoized components for performance
const MemoizedNewMenu = memo(NewMenu);
const MemoizedNotificationWidget = memo(NotificationWidget);
const MemoizedWeatherWidget = memo(WeatherWidget);
const MemoizedProfileWidget = memo(ProfileWidget);
const MemoizedSearchResults = memo(SearchResults);

export default memo(Header);
