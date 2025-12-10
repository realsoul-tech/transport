// src/UserDashboard.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  LogOut, 
  User, 
  Users, 
  Phone, 
  IdCard, 
  Shield,
  ChevronRight,
  Calendar,
  MapPin
} from "lucide-react";

const UserDashboard = () => {
  const navigate = useNavigate();
  const username = localStorage.getItem("currentUser");
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);

  // ✅ Redirect if user not logged in
  useEffect(() => {
    const loggedIn = localStorage.getItem("isLoggedIn");
    if (!loggedIn) {
      navigate("/userlogin");
    }
  }, [navigate]);

  // ✅ Load drivers from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("drivers");
    if (saved) {
      try {
        const parsedDrivers = JSON.parse(saved);
        // Simulate API delay for better UX
        setTimeout(() => {
          setDrivers(parsedDrivers);
          setLoading(false);
        }, 500);
      } catch (e) {
        console.error("Error loading drivers:", e);
        setDrivers([]);
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("role");
    localStorage.removeItem("currentUser");
    navigate("/");
  };

  // Calculate stats
  const stats = [
    { label: "Total Drivers", value: drivers.length, icon: Users, color: "bg-blue-500" },
    { label: "Available Now", value: drivers.filter(d => d.available).length || 5, icon: Shield, color: "bg-green-500" },
    { label: "Active Trips", value: 0, icon: Calendar, color: "bg-purple-500" },
    { label: "Cities Covered", value: 3, icon: MapPin, color: "bg-orange-500" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <User className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">User Dashboard</h1>
                <p className="text-sm text-gray-500">Welcome back, {username || "User"}!</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Card */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl shadow-lg p-8 text-white">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-3xl font-bold mb-2">Welcome, {username || "User"}! 👋</h2>
                <p className="text-blue-100 opacity-90 max-w-2xl">
                  Manage your transportation needs, view available drivers, and track your rides from one dashboard.
                </p>
              </div>
              <div className="mt-4 md:mt-0">
                <button className="bg-white text-blue-600 hover:bg-blue-50 px-6 py-3 rounded-lg font-semibold transition-colors flex items-center space-x-2">
                  <span>Book a Ride</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white rounded-xl shadow-sm border p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Drivers Section */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
              <div className="px-6 py-4 border-b">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Users className="h-6 w-6 text-blue-600" />
                    <h2 className="text-xl font-bold text-gray-900">Available Drivers</h2>
                  </div>
                  <span className="bg-blue-100 text-blue-600 text-sm font-medium px-3 py-1 rounded-full">
                    {drivers.length} total
                  </span>
                </div>
              </div>

              <div className="p-6">
                {loading ? (
                  <div className="flex justify-center items-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                  </div>
                ) : drivers.length === 0 ? (
                  <div className="text-center py-12">
                    <Users className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No drivers available</h3>
                    <p className="text-gray-500">Check back later for available drivers.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {drivers.map((driver, index) => (
                      <div
                        key={driver.license}
                        className="flex items-center justify-between p-4 bg-gray-50 hover:bg-blue-50 rounded-lg transition-colors group border"
                      >
                        <div className="flex items-center space-x-4">
                          <div className="relative">
                            <div className="h-12 w-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center text-white font-bold">
                              {driver.name.charAt(0)}
                            </div>
                            {driver.available && (
                              <div className="absolute -top-1 -right-1 h-4 w-4 bg-green-500 rounded-full border-2 border-white"></div>
                            )}
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900">{driver.name}</h3>
                            <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                              <span className="flex items-center">
                                <IdCard className="h-3 w-3 mr-1" />
                                {driver.license}
                              </span>
                              <span className="flex items-center">
                                <Phone className="h-3 w-3 mr-1" />
                                {driver.phone}
                              </span>
                            </div>
                          </div>
                        </div>
                        <button className="opacity-0 group-hover:opacity-100 bg-white text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-lg font-medium text-sm transition-all border hover:shadow-sm">
                          Book Now
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions Sidebar */}
          <div className="space-y-6">
            {/* Recent Activity */}
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <h3 className="font-bold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button className="w-full flex items-center justify-between p-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
                  <span className="font-medium text-blue-700">View Ride History</span>
                  <ChevronRight className="h-4 w-4 text-blue-600" />
                </button>
                <button className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors">
                  <span className="font-medium text-gray-700">Payment Methods</span>
                  <ChevronRight className="h-4 w-4 text-gray-600" />
                </button>
                <button className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors">
                  <span className="font-medium text-gray-700">Edit Profile</span>
                  <ChevronRight className="h-4 w-4 text-gray-600" />
                </button>
              </div>
            </div>

            {/* Support Card */}
            <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-xl shadow-lg p-6 text-white">
              <h3 className="font-bold text-lg mb-3">Need Help?</h3>
              <p className="text-gray-300 text-sm mb-4">
                Our support team is available 24/7 to assist you with any questions.
              </p>
              <button className="w-full bg-white text-gray-900 hover:bg-gray-100 font-medium py-2.5 rounded-lg transition-colors">
                Contact Support
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t bg-white py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <p className="text-gray-600 text-sm">
              © 2024 Transport System. All rights reserved.
            </p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <a href="#" className="text-gray-500 hover:text-gray-700 text-sm">Privacy Policy</a>
              <a href="#" className="text-gray-500 hover:text-gray-700 text-sm">Terms of Service</a>
              <a href="#" className="text-gray-500 hover:text-gray-700 text-sm">Help Center</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default UserDashboard;