// API Configuration
const API_CONFIG = {
  BASE_URL: 'http://localhost/transport_system/api',
  TIMEOUT: 5000,
};

// Check if backend is available
let backendAvailable = false;

// Test backend connection on startup
const testBackend = async () => {
  try {
    const response = await fetch(`${API_CONFIG.BASE_URL}/drivers.php`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (response.ok) {
      const data = await response.json();
      backendAvailable = true;
      console.log('✅ Backend is available');
      return true;
    }
  } catch (error) {
    console.log('❌ Backend not available, using localStorage fallback');
  }
  
  backendAvailable = false;
  return false;
};

// Initialize backend check
testBackend();

// Initialize database (run this once)
export const initializeDatabase = async () => {
  try {
    const response = await fetch('http://localhost/transport_system/init_database.php');
    const result = await response.json();
    console.log('Database initialization:', result);
    return result;
  } catch (error) {
    console.error('Database initialization failed:', error);
  }
};

// LocalStorage fallback functions
const getFromLocalStorage = (key) => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    return [];
  }
};

const saveToLocalStorage = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error('Error saving to localStorage:', error);
    return false;
  }
};

// Enhanced fetch with automatic fallback
const enhancedFetch = async (endpoint, options = {}) => {
  // If backend is not available, use localStorage immediately
  if (!backendAvailable) {
    console.log('🔄 Using localStorage fallback for:', endpoint);
    return handleLocalStorageRequest(endpoint, options);
  }

  const url = `${API_CONFIG.BASE_URL}/${endpoint}`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.TIMEOUT);

  try {
    console.log('🌐 Attempting backend request:', url);
    
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;

  } catch (error) {
    clearTimeout(timeoutId);
    
    // Mark backend as unavailable and fallback to localStorage
    backendAvailable = false;
    console.log('🔄 Backend failed, switching to localStorage:', error.message);
    
    return handleLocalStorageRequest(endpoint, options);
  }
};

// Handle localStorage requests (same as before)
const handleLocalStorageRequest = async (endpoint, options = {}) => {
  await new Promise(resolve => setTimeout(resolve, 300));

  try {
    if (endpoint === 'drivers.php' && (!options.method || options.method === 'GET')) {
      const drivers = getFromLocalStorage('drivers') || [];
      return { success: true, data: drivers };
      
    } else if (endpoint === 'drivers.php' && options.method === 'POST') {
      const drivers = getFromLocalStorage('drivers') || [];
      const newDriverData = JSON.parse(options.body);
      
      const newDriver = {
        id: Date.now(),
        name: newDriverData.name,
        license_number: newDriverData.license_number,
        contact_number: newDriverData.contact_number,
        status: newDriverData.status || 'available',
        created_at: new Date().toISOString()
      };
      
      drivers.unshift(newDriver);
      saveToLocalStorage('drivers', drivers);
      
      return { 
        success: true, 
        message: 'Driver created successfully (local storage)', 
        id: newDriver.id 
      };
      
    } else if (endpoint === 'drivers.php' && options.method === 'DELETE') {
      const drivers = getFromLocalStorage('drivers') || [];
      const deleteData = JSON.parse(options.body);
      const id = parseInt(deleteData.id);
      
      const updatedDrivers = drivers.filter(driver => driver.id !== id);
      saveToLocalStorage('drivers', updatedDrivers);
      
      return { 
        success: true, 
        message: 'Driver deleted successfully (local storage)' 
      };
    }
    
    // Add similar handlers for vehicles and trips...
    
    throw new Error(`Unknown endpoint: ${endpoint}`);
    
  } catch (error) {
    console.error('❌ LocalStorage error:', error);
    return { success: false, message: `Local storage operation failed: ${error.message}` };
  }
};

// API functions
export const fetchData = async (endpoint) => {
  try {
    const data = await enhancedFetch(endpoint);
    return data;
  } catch (error) {
    console.error('❌ Fetch error:', error.message);
    throw error;
  }
};

export const postData = async (endpoint, data) => {
  try {
    const result = await enhancedFetch(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return result;
  } catch (error) {
    console.error('❌ Post error:', error.message);
    throw error;
  }
};

export const deleteData = async (endpoint, data) => {
  try {
    const result = await enhancedFetch(endpoint, {
      method: 'DELETE',
      body: JSON.stringify(data),
    });
    return result;
  } catch (error) {
    console.error('❌ Delete error:', error.message);
    throw error;
  }
};

// Test connection function
export const testBackendConnection = async () => {
  try {
    const result = await testBackend();
    return {
      success: result,
      message: result 
        ? '✅ Backend server is running and accessible' 
        : '❌ Backend server not available - using localStorage fallback',
      usingFallback: !result
    };
  } catch (error) {
    return {
      success: false,
      message: `❌ Connection test failed: ${error.message}`,
      usingFallback: true
    };
  }
};

// Initialize sample data in localStorage if empty
export const initializeSampleData = () => {
  if (!localStorage.getItem('drivers') || JSON.parse(localStorage.getItem('drivers')).length === 0) {
    const sampleDrivers = [
      {
        id: 1,
        name: "John Doe",
        license_number: "LIC001",
        contact_number: "123-456-7890",
        status: "available",
        created_at: new Date().toISOString()
      },
      {
        id: 2,
        name: "Jane Smith",
        license_number: "LIC002",
        contact_number: "123-456-7891",
        status: "available",
        created_at: new Date().toISOString()
      }
    ];
    saveToLocalStorage('drivers', sampleDrivers);
  }
};

// Call this when your app starts
initializeSampleData();

export default {
  fetchData,
  postData,
  deleteData,
  testBackendConnection,
  initializeDatabase,
  initializeSampleData
};