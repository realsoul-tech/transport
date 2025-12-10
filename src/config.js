// API Configuration
const API_CONFIG = {
  // Try these URLs in order:
  BASE_URL: 'http://localhost/backend', // Default Apache (XAMPP/WAMP)
  // BASE_URL: 'http://localhost:80/backend', // Explicit port 80
  // BASE_URL: 'http://localhost:8080/backend', // Common alternative port
  // BASE_URL: 'http://127.0.0.1/backend', // Localhost IP
  // BASE_URL: '/backend', // Relative path (if backend is in public folder)
  
  TIMEOUT: 10000, // 10 seconds
};

// Export as named export
export { API_CONFIG };

// Also export as default for flexibility
export default API_CONFIG;