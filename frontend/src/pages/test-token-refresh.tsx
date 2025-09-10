// src/pages/test-token-refresh.tsx
import React, { useState, useEffect } from 'react';
import { getValidToken, clearAllTokens, setToken } from '../utils/tokenUtils';
import { generateFreshToken, generateAdminToken, generateUserToken, refreshCurrentUserToken } from '../utils/tokenRefreshHelper';
import { apiFetch } from '../lib/api';

export default function TestTokenRefresh() {
  const [currentToken, setCurrentToken] = useState<string | null>(null);
  const [tokenInfo, setTokenInfo] = useState<any>(null);
  const [testResults, setTestResults] = useState<string[]>([]);

  useEffect(() => {
    checkCurrentToken();
  }, []);

  const checkCurrentToken = () => {
    const token = getValidToken();
    setCurrentToken(token);
    
    if (token) {
      try {
        // Decode token (client-side only for display)
        const parts = token.split('.');
        if (parts.length === 3) {
          const payload = JSON.parse(atob(parts[1]));
          setTokenInfo(payload);
        }
      } catch (error) {
        console.error('Failed to decode token:', error);
        setTokenInfo(null);
      }
    } else {
      setTokenInfo(null);
    }
  };

  const addTestResult = (message: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const testApiCall = async () => {
    try {
      addTestResult('Testing API call...');
      const result = await apiFetch('/api/user/profile');
      addTestResult(`API call successful: ${JSON.stringify(result).substring(0, 100)}...`);
    } catch (error) {
      addTestResult(`API call failed: ${error}`);
    }
  };

  const testRefreshToken = async () => {
    try {
      addTestResult('Testing token refresh...');
      const success = await refreshCurrentUserToken();
      if (success) {
        addTestResult('Token refreshed successfully');
        checkCurrentToken();
      } else {
        addTestResult('Token refresh failed');
      }
    } catch (error) {
      addTestResult(`Token refresh error: ${error}`);
    }
  };

  const generateNewUserToken = async () => {
    try {
      addTestResult('Generating new user token...');
      const token = await generateUserToken();
      if (token) {
        addTestResult('New user token generated successfully');
        checkCurrentToken();
      } else {
        addTestResult('Failed to generate user token');
      }
    } catch (error) {
      addTestResult(`Generate user token error: ${error}`);
    }
  };

  const generateNewAdminToken = async () => {
    try {
      addTestResult('Generating new admin token...');
      const token = await generateAdminToken();
      if (token) {
        addTestResult('New admin token generated successfully');
        checkCurrentToken();
      } else {
        addTestResult('Failed to generate admin token');
      }
    } catch (error) {
      addTestResult(`Generate admin token error: ${error}`);
    }
  };

  const clearTokens = () => {
    clearAllTokens();
    addTestResult('All tokens cleared');
    checkCurrentToken();
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Token Refresh Testing</h1>
        
        {/* Current Token Info */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Current Token Info</h2>
          {currentToken ? (
            <div className="space-y-2">
              <p><strong>Token:</strong> <span className="font-mono text-sm">{currentToken.substring(0, 50)}...</span></p>
              {tokenInfo && (
                <div>
                  <p><strong>User ID:</strong> {tokenInfo.userId}</p>
                  <p><strong>Email:</strong> {tokenInfo.email}</p>
                  <p><strong>Role:</strong> {tokenInfo.role}</p>
                  <p><strong>Expires:</strong> {new Date(tokenInfo.exp * 1000).toLocaleString()}</p>
                  <p><strong>Session ID:</strong> {tokenInfo.sessionId}</p>
                </div>
              )}
            </div>
          ) : (
            <p className="text-red-600">No token found</p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <button 
              onClick={testApiCall}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Test API Call
            </button>
            <button 
              onClick={testRefreshToken}
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            >
              Refresh Token
            </button>
            <button 
              onClick={generateNewUserToken}
              className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700"
            >
              Generate User Token
            </button>
            <button 
              onClick={generateNewAdminToken}
              className="bg-orange-600 text-white px-4 py-2 rounded hover:bg-orange-700"
            >
              Generate Admin Token
            </button>
            <button 
              onClick={clearTokens}
              className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
            >
              Clear All Tokens
            </button>
            <button 
              onClick={checkCurrentToken}
              className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
            >
              Refresh Display
            </button>
          </div>
        </div>

        {/* Test Results */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">Test Results</h2>
          <div className="bg-black text-green-400 p-4 rounded font-mono text-sm max-h-96 overflow-y-auto">
            {testResults.length === 0 ? (
              <p>No test results yet...</p>
            ) : (
              testResults.map((result, index) => (
                <div key={index}>{result}</div>
              ))
            )}
          </div>
          <button 
            onClick={() => setTestResults([])}
            className="mt-4 bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
          >
            Clear Results
          </button>
        </div>
      </div>
    </div>
  );
}
