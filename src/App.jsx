import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import UsersManagement from './usersmanagement';
import Vehicles from './vehicles';
import Sidebar from './Sidebar';
import Fuel from './fuel';
import Maintenance from './maintenance';
import Drivers from './drivers';
import AdminDashboard from './admindashboard';
import Reports from './reports';
import LoginPage from './loginpage';

// Placeholder components for other routes
const Dashboard = () => (
  <div className="min-h-screen bg-gray-50 p-6">
    <div className="max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Dashboard</h1>
      <div className="bg-white rounded-lg shadow-md p-6">
        <p className="text-gray-600">Dashboard overview coming soon...</p>
      </div>
    </div>
  </div>
);

const FuelManagement = () => (
  <div className="min-h-screen bg-gray-50 p-6">
    <div className="max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Fuel Management</h1>
      <div className="bg-white rounded-lg shadow-md p-6">
        <p className="text-gray-600">Fuel management content coming soon...</p>
      </div>
    </div>
  </div>
);

const Settings = () => (
  <div className="min-h-screen bg-gray-50 p-6">
    <div className="max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Settings</h1>
      <div className="bg-white rounded-lg shadow-md p-6">
        <p className="text-gray-600">Settings content coming soon...</p>
      </div>
    </div>
  </div>
);

function App() {
  // Set some default user data for demo
  React.useEffect(() => {
    if (!localStorage.getItem('userRole')) {
      localStorage.setItem('userRole', 'admin');
      localStorage.setItem('userName', 'Admin User');
    }
  }, []);

  return (
    <Router>
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        <main className="flex-1 lg:ml-0 overflow-auto">
          <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route path="/admindashboard" element={<AdminDashboard />} />
            <Route path="/vehicles" element={<Vehicles />} />
            <Route path="/users" element={<UsersManagement />} />
            <Route path="/fuel" element={<Fuel />} />
             <Route path="/maintenance" element={<Maintenance />} />
            <Route path="/reports" element={<Reports />} />
               <Route path="/drivers" element={<Drivers />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;