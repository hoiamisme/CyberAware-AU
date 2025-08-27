// src/pages/simple-profile.tsx - Simple Profile Update
import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Header from '../components/Header'
import { useAuth } from '../contexts/AuthContext'

export default function SimpleProfile() {
  const { user, isAuthenticated, checkAuth } = useAuth()
  const router = useRouter()
  const [formData, setFormData] = useState({
    name: '',
    rank: '',
    unit: ''
  })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [dbStatus, setDbStatus] = useState('')
  const [sessionInfo, setSessionInfo] = useState<any>(null)

  // Get session info
  const getSessionInfo = async () => {
    try {
      const token = localStorage.getItem('cyber_token')
      if (!token) return

      const response = await fetch('/api/user/sessions', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      
      if (response.ok) {
        const result = await response.json()
        setSessionInfo(result.currentSession)
      } else {
        console.log('Failed to get session info:', response.status)
      }
    } catch (error) {
      console.log('Could not get session info:', error)
      // Don't show error to user as session info is not critical
    }
  }

  // Test database connection
  const testDatabase = async () => {
    try {
      const response = await fetch('/api/test/database')
      const result = await response.json()
      
      if (response.ok) {
        setDbStatus(`✅ Database OK - ${result.data.userCount} users, ${result.data.courseCount} courses`)
      } else {
        setDbStatus(`❌ Database Error: ${result.error}`)
      }
    } catch (error) {
      setDbStatus(`❌ Connection Error: ${error}`)
    }
  }

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
    
    if (user) {
      setFormData({
        name: user.name || '',
        rank: user.rank || '',
        unit: user.unit || ''
      })
    }
    
    // Load session info
    getSessionInfo()
  }, [isAuthenticated, user, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    setError('')
    
    try {
      const token = localStorage.getItem('cyber_token')
      
      // Debug token
      console.log('Token exists:', !!token)
      console.log('Token length:', token?.length)
      console.log('Form data:', formData)
      
      if (!token) {
        setError('Token tidak ditemukan, silakan login ulang')
        return
      }
      
      // Validate token format - allow demo tokens
      const isDemoToken = token === 'demo-admin-token-12345' || token === 'demo-user-token-12345'
      const tokenParts = token.split('.')
      
      if (!isDemoToken && tokenParts.length !== 3) {
        setError('Format token tidak valid. Silakan login ulang.')
        return
      }

      const response = await fetch('/api/simple/profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      })

      const result = await response.json()

      if (response.ok) {
        setMessage('Profil berhasil diperbarui!')
        
        // Refresh user data in AuthContext
        await checkAuth()
        
        // Redirect based on user role after 2 seconds
        setTimeout(() => {
          if (user?.role === 'admin') {
            router.push('/admin/dashboard')
          } else {
            router.push('/dashboard')
          }
        }, 2000)
      } else {
        // Handle token errors
        if (result.error && (
          result.error.includes('Token tidak valid') || 
          result.error.includes('jwt malformed') ||
          result.error.includes('invalid token')
        )) {
          setError('Session telah berakhir. Silakan login ulang.')
          // Clear corrupted token
          localStorage.removeItem('cyber_token')
          localStorage.removeItem('user')
          // Redirect to login after 2 seconds
          setTimeout(() => {
            router.push('/login')
          }, 2000)
        } else {
          setError(result.error || 'Gagal memperbarui profil')
        }
      }
    } catch (error) {
      console.error('Error:', error)
      setError('Terjadi kesalahan saat memperbarui profil')
    } finally {
      setLoading(false)
    }
  }

  if (!isAuthenticated || !user) {
    return null
  }

  return (
    <>
      <Header />
      
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-lg shadow-lg p-8">
              <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">
                👤 Update Profil
              </h1>

              {/* Debug & Reset Section */}
              <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <div className="text-sm text-blue-700">
                    User ID: {user.id} | Role: {user.role}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      localStorage.removeItem('cyber_token')
                      localStorage.removeItem('user')
                      router.push('/login')
                    }}
                    className="text-xs bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
                  >
                    Reset Session
                  </button>
                </div>
                
                {/* Session Info */}
                {sessionInfo && (
                  <div className="text-xs text-blue-600 border-t border-blue-200 pt-2">
                    <div>Session ID: {sessionInfo.sessionId}</div>
                    <div>Device: {sessionInfo.device?.substring(0, 50)}...</div>
                    <div>Login: {sessionInfo.loginTime === 'Unknown' ? 'Unknown' : new Date(sessionInfo.loginTime).toLocaleString()}</div>
                    <div>Expires: {sessionInfo.tokenExpiry === 'Demo token (no expiry)' ? sessionInfo.tokenExpiry : new Date(sessionInfo.tokenExpiry).toLocaleString()}</div>
                  </div>
                )}
                
                <div className="text-xs text-green-600 mt-2">
                  ✅ Sistem sekarang mendukung multiple login sessions per user
                </div>
              </div>

              {/* Messages */}
              {message && (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg">
                  ✅ {message}
                </div>
              )}
              
              {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
                  ❌ {error}
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email (tidak dapat diubah)
                  </label>
                  <input
                    type="email"
                    value={user.email}
                    disabled
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-100 text-gray-600"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nama Lengkap *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Masukkan nama lengkap"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Pangkat
                  </label>
                  <select
                    value={formData.rank}
                    onChange={(e) => setFormData({ ...formData, rank: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Pilih Pangkat</option>
                    <option value="Prajurit Dua">Prajurit Dua</option>
                    <option value="Prajurit Satu">Prajurit Satu</option>
                    <option value="Kopral Dua">Kopral Dua</option>
                    <option value="Kopral Satu">Kopral Satu</option>
                    <option value="Kopral Kepala">Kopral Kepala</option>
                    <option value="Sersan Dua">Sersan Dua</option>
                    <option value="Sersan Satu">Sersan Satu</option>
                    <option value="Sersan Kepala">Sersan Kepala</option>
                    <option value="Sersan Mayor">Sersan Mayor</option>
                    <option value="Letnan Dua">Letnan Dua</option>
                    <option value="Letnan Satu">Letnan Satu</option>
                    <option value="Kapten">Kapten</option>
                    <option value="Mayor">Mayor</option>
                    <option value="Letnan Kolonel">Letnan Kolonel</option>
                    <option value="Kolonel">Kolonel</option>
                    <option value="Brigadir Jenderal">Brigadir Jenderal</option>
                    <option value="Mayor Jenderal">Mayor Jenderal</option>
                    <option value="Letnan Jenderal">Letnan Jenderal</option>
                    <option value="Jenderal">Jenderal</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Unit/Satuan
                  </label>
                  <input
                    type="text"
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Contoh: Squadron 14, Kodiklatau, Lanud Halim"
                  />
                </div>

                <div className="flex space-x-4">
                  <button
                    type="submit"
                    disabled={loading || !formData.name}
                    className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? '⏳ Menyimpan...' : '✅ Update Profil'}
                  </button>
                  
                  <button
                    type="button"
                    onClick={testDatabase}
                    className="bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 transition-colors font-medium"
                  >
                    🔧 Test DB
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => {
                      // Redirect based on user role
                      if (user?.role === 'admin') {
                        router.push('/admin/dashboard')
                      } else {
                        router.push('/dashboard')
                      }
                    }}
                    className="flex-1 bg-gray-600 text-white py-3 px-6 rounded-lg hover:bg-gray-700 transition-colors font-medium"
                  >
                    🔙 Kembali
                  </button>
                </div>

                {/* Database Status */}
                {dbStatus && (
                  <div className="mt-4 p-3 bg-gray-50 border rounded-lg text-sm">
                    <strong>Database Status:</strong> {dbStatus}
                  </div>
                )}
              </form>

              {/* Current Info */}
              <div className="mt-8 pt-8 border-t border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Informasi Saat Ini:</h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p><strong>Nama:</strong> {user.name || 'Belum diisi'}</p>
                  <p><strong>Email:</strong> {user.email}</p>
                  <p><strong>Pangkat:</strong> {user.rank || 'Belum diisi'}</p>
                  <p><strong>Unit:</strong> {user.unit || 'Belum diisi'}</p>
                  <p><strong>Role:</strong> {user.role}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
