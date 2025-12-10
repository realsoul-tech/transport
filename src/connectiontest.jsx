import React, { useState } from 'react';
import { testBackendConnection } from './api';

const ConnectionTest = () => {
  const [testResult, setTestResult] = useState('');
  const [testing, setTesting] = useState(false);
  const [usingFallback, setUsingFallback] = useState(false);

  const testConnection = async () => {
    setTesting(true);
    setTestResult('Testing backend connection...');
    
    try {
      const result = await testBackendConnection();
      setTestResult(result.message);
      setUsingFallback(result.usingFallback);
    } catch (error) {
      setTestResult(`❌ Error: ${error.message}`);
      setUsingFallback(true);
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className={`p-4 border rounded-lg mb-6 ${usingFallback ? 'bg-yellow-50 border-yellow-200' : 'bg-green-50 border-green-200'}`}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold">
          {usingFallback ? '🔄 Using Local Storage' : '✅ Backend Connected'}
        </h3>
        <button
          onClick={testConnection}
          disabled={testing}
          className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm disabled:opacity-50"
        >
          {testing ? 'Testing...' : 'Test Connection'}
        </button>
      </div>
      
      <p className="text-sm mb-2">{testResult}</p>
      
      {usingFallback && (
        <div className="text-sm text-yellow-700">
          <p><strong>Note:</strong> Your app will work with local storage. To use the backend:</p>
          <ol className="list-decimal list-inside mt-1 space-y-1">
            <li>Install XAMPP/WAMP and start Apache</li>
            <li>Place backend files in: <code>htdocs/eac-transport/backend/</code></li>
            <li>Visit: <code>http://localhost/eac-transport/backend/drivers/getDrivers.php</code></li>
          </ol>
        </div>
      )}
    </div>
  );
};

export default ConnectionTest;