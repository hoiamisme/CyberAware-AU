// Debug page untuk melihat status auth
import React from 'react'
import { useAuth } from '../contexts/AuthContext'
import { getToken } from '../lib/api'

export default function DebugAuth() {
  const { user, isAuthenticated } = useAuth()
  const token = getToken()
  
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Debug Authentication</h1>
      
      <div className="space-y-4">
        <div>
          <strong>Is Authenticated:</strong> {isAuthenticated ? 'Yes' : 'No'}
        </div>
        
        <div>
          <strong>User:</strong> 
          <pre className="bg-gray-100 p-2 mt-2 rounded">
            {user ? JSON.stringify(user, null, 2) : 'null'}
          </pre>
        </div>
        
        <div>
          <strong>Token from getToken():</strong> 
          <div className="bg-gray-100 p-2 mt-2 rounded break-all">
            {token || 'null'}
          </div>
        </div>
        
        <div>
          <strong>Token from localStorage direct:</strong> 
          <div className="bg-gray-100 p-2 mt-2 rounded break-all">
            {typeof window !== 'undefined' ? localStorage.getItem('cyber_token') : 'N/A'}
          </div>
        </div>
        
        <div>
          <strong>Token Parts Count:</strong> 
          {token ? token.split('.').length : 'N/A'}
        </div>
        
        <div>
          <strong>Token Length:</strong> 
          {token ? token.length : 'N/A'}
        </div>
      </div>
    </div>
  )
}
