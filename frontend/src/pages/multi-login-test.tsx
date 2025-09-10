// src/pages/multi-login-test.tsx - Test Multiple Sessions
import React, { useState } from 'react'
import { useRouter } from 'next/router'
import Header from '../components/MainHeader'
import { useAuth } from '../contexts/AuthContext'

export default function MultiLoginTest() {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()
  const [sessions, setSessions] = useState<any[]>([])
  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  // Test login with same credentials multiple times
  const testMultipleLogin = async () => {
    setLoading(true)
    setMessage('')
    
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(loginForm)
      })

      const result = await response.json()

      if (response.ok) {
        const newSession = {
          token: result.token,
          sessionInfo: result.sessionInfo,
          user: result.user,
          createdAt: new Date().toISOString()
        }
        
        setSessions(prev => [...prev, newSession])
        setMessage(`✅ Session baru berhasil dibuat! Total: ${sessions.length + 1} sessions`)
      } else {
        setMessage(`❌ Error: ${result.message}`)
      }
    } catch (error) {
      setMessage(`❌ Error: ${error}`)
    } finally {
      setLoading(false)
    }
  }

  // Test profile update with different sessions
  const testProfileUpdate = async (sessionToken: string, sessionId: string) => {
    try {
      const testData = {
        name: `Test User ${Math.random().toString(36).substring(7)}`,
        rank: `Test Rank ${Date.now()}`,
        unit: `Test Unit ${Math.random().toString(36).substring(7)}`
      }

      const response = await fetch('/api/simple/profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${sessionToken}`
        },
        body: JSON.stringify(testData)
      })

      const result = await response.json()
      
      if (response.ok) {
        setMessage(`✅ Profile berhasil diupdate menggunakan session ${sessionId}`)
      } else {
        setMessage(`❌ Update gagal untuk session ${sessionId}: ${result.error}`)
      }
    } catch (error) {
      setMessage(`❌ Error testing session ${sessionId}: ${error}`)
    }
  }

  return (
    <>
      <Header />
      
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-lg shadow-lg p-8">
              <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">
                🔄 Test Multiple Sessions
              </h1>

              {/* Current User Info */}
              {isAuthenticated && (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <h3 className="font-semibold text-green-800">Current Session:</h3>
                  <p className="text-green-700">User: {user?.name} ({user?.email})</p>
                  <p className="text-green-700">Role: {user?.role}</p>
                </div>
              )}

              {/* Login Form */}
              <div className="mb-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h3 className="font-semibold text-blue-800 mb-4">Login untuk membuat session baru:</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input
                    type="email"
                    placeholder="Email"
                    value={loginForm.email}
                    onChange={(e) => setLoginForm(prev => ({ ...prev, email: e.target.value }))}
                    className="px-3 py-2 border border-gray-300 rounded"
                  />
                  <input
                    type="password"
                    placeholder="Password"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm(prev => ({ ...prev, password: e.target.value }))}
                    className="px-3 py-2 border border-gray-300 rounded"
                  />
                  <button
                    onClick={testMultipleLogin}
                    disabled={loading || !loginForm.email || !loginForm.password}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400"
                  >
                    {loading ? 'Creating...' : 'Create Session'}
                  </button>
                </div>
              </div>

              {/* Message */}
              {message && (
                <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-lg">
                  {message}
                </div>
              )}

              {/* Sessions List */}
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-gray-800">
                  Active Sessions ({sessions.length})
                </h3>
                
                {sessions.map((session, index) => (
                  <div key={index} className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-medium text-gray-800">Session {index + 1}</h4>
                        <p className="text-sm text-gray-600">ID: {session.sessionInfo.sessionId}</p>
                        <p className="text-sm text-gray-600">User: {session.user.name}</p>
                        <p className="text-sm text-gray-600">Created: {new Date(session.createdAt).toLocaleString()}</p>
                        <p className="text-sm text-gray-600">Device: {session.sessionInfo.device?.substring(0, 30)}...</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => testProfileUpdate(session.token, session.sessionInfo.sessionId)}
                          className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                        >
                          Test Update Profile
                        </button>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(session.token)
                            setMessage(`Token copied for session ${session.sessionInfo.sessionId}`)
                          }}
                          className="bg-gray-600 text-white px-3 py-1 rounded text-sm hover:bg-gray-700"
                        >
                          Copy Token
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                
                {sessions.length === 0 && (
                  <p className="text-gray-500 text-center py-8">
                    Belum ada session. Silakan login untuk membuat session baru.
                  </p>
                )}
              </div>

              {/* Instructions */}
              <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <h3 className="font-semibold text-yellow-800 mb-2">Cara Test:</h3>
                <ol className="text-yellow-700 text-sm list-decimal list-inside space-y-1">
                  <li>Login dengan kredensial yang sama berkali-kali untuk membuat multiple sessions</li>
                  <li>Setiap login akan menghasilkan token JWT yang unik dengan session ID berbeda</li>
                  <li>Test update profile dengan token yang berbeda - semuanya harus bisa update profile user yang sama</li>
                  <li>User hanya bisa update profilnya sendiri, tidak bisa update profil user lain</li>
                  <li>Setiap session memiliki device info dan waktu login yang berbeda</li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
