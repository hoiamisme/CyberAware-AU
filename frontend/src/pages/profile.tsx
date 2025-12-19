// src/pages/profile.tsx
import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import MainHeader from '../components/MainHeader'
import { useAuth } from '../contexts/AuthContext'
import { apiFetch } from '../lib/api'

export default function Profile() {
  const { user, isAuthenticated, isLoading: authLoading, logout, refreshUser } = useAuth()
  const router = useRouter()
  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showPasswordForm, setShowPasswordForm] = useState(false)
  const [gamificationStats, setGamificationStats] = useState<any>(null)
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [editData, setEditData] = useState({
    name: '',
    rank: '',
    unit: ''
  })

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login')
      return
    }
    if (user) {
      setEditData({
        name: user.name || '',
        rank: user.rank || '',
        unit: user.unit || ''
      })
      
      // Fetch gamification stats
      fetchGamificationStats()
    }
  }, [isAuthenticated, authLoading, router, user])

  const fetchGamificationStats = async () => {
    try {
      const response = await apiFetch('/user/gamification-stats')
      setGamificationStats(response)
    } catch (error) {
      console.error('Failed to fetch gamification stats:', error)
    }
  }

  const handleEdit = () => {
    setIsEditing(true)
  }

  const handleSave = async () => {
    try {
      setIsLoading(true)
      setError('')
      setSuccess('')
      
      if (!editData.name.trim()) {
        throw new Error('Nama harus diisi')
      }

      const response = await apiFetch('/user/profile', {
        method: 'PUT',
        body: JSON.stringify(editData)
      })

      setSuccess('Profil berhasil diperbarui!')
      setIsEditing(false)
      
      if (refreshUser) {
        await refreshUser()
      }
      
    } catch (error: any) {
      setError(error.message || 'Gagal memperbarui profil')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancel = () => {
    setIsEditing(false)
    setEditData({
      name: user?.name || '',
      rank: user?.rank || '',
      unit: user?.unit || ''
    })
  }

  const handleChangePassword = async () => {
    try {
      setIsLoading(true)
      setError('')
      setSuccess('')
      
      if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
        throw new Error('Semua field password harus diisi')
      }
      
      if (passwordData.newPassword !== passwordData.confirmPassword) {
        throw new Error('Password baru dan konfirmasi password tidak sama')
      }
      
      if (passwordData.newPassword.length < 6) {
        throw new Error('Password baru minimal 6 karakter')
      }

      const response = await apiFetch('/user/change-password', {
        method: 'PUT',
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        })
      })

      setSuccess('Password berhasil diubah!')
      setShowPasswordForm(false)
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      })
      
    } catch (error: any) {
      setError(error.message || 'Gagal mengubah password')
    } finally {
      setIsLoading(false)
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-indigo-900 via-purple-800 to-blue-900">
        <MainHeader />
        <div className="pt-20 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="w-20 h-20 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
            <p className="text-xl text-white font-medium">Memuat profil...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!isAuthenticated || !user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-900 via-purple-800 to-blue-900">
      <MainHeader />
      
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-32 h-32 bg-yellow-400/20 rounded-full animate-pulse"></div>
        <div className="absolute top-40 right-20 w-24 h-24 bg-purple-300/20 rounded-full animate-bounce"></div>
        <div className="absolute bottom-32 left-1/4 w-28 h-28 bg-indigo-400/20 rounded-full animate-ping"></div>
        <div className="absolute top-60 left-1/2 w-20 h-20 bg-yellow-300/20 rounded-full animate-pulse"></div>
      </div>

      {/* Page Header */}
      <div className="pt-24 pb-16 relative z-10">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-yellow-400 via-yellow-300 to-purple-300 bg-clip-text text-transparent animate-fade-in-up flex items-center justify-center gap-4">
              <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              Profil Saya
            </h1>
            <p className="text-xl text-purple-200 max-w-3xl mx-auto leading-relaxed">
              Kelola informasi akun dan preferensi pembelajaran Anda di platform LMS TNI AU
            </p>
          </div>
        </div>
      </div>

      {/* Profile Content */}
      <div className="container mx-auto px-4 pb-20 relative z-10">
        {error && (
          <div className="bg-red-500/20 backdrop-blur-md border border-red-400/50 rounded-xl p-4 mb-8 max-w-4xl mx-auto">
            <p className="text-red-200 text-center font-medium">{error}</p>
          </div>
        )}

        {success && (
          <div className="bg-green-500/20 backdrop-blur-md border border-green-400/50 rounded-xl p-4 mb-8 max-w-4xl mx-auto">
            <p className="text-green-200 text-center font-medium">{success}</p>
          </div>
        )}

        <div className="max-w-4xl mx-auto">
          {/* Profile Card */}
          <div className="bg-white/10 backdrop-blur-md rounded-3xl shadow-2xl overflow-hidden border border-white/20">
            {/* Profile Header */}
            <div className="bg-gradient-to-r from-blue-600/80 to-indigo-600/80 backdrop-blur-md p-8 text-white">
              <div className="flex items-center space-x-6">
                <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center">
                  <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-3xl font-bold mb-2">{user.name}</h2>
                  <p className="text-blue-200 text-lg">{user.email}</p>
                  <div className="flex items-center mt-2 text-blue-200">
                    <span className="text-sm bg-white/20 px-3 py-1 rounded-full flex items-center gap-1">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      Member TNI AU
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Profile Details */}
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-white">Informasi Personal</h3>
                {!isEditing ? (
                  <button
                    onClick={handleEdit}
                    className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 font-semibold flex items-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    Edit Profil
                  </button>
                ) : (
                  <div className="space-x-3">
                    <button
                      onClick={handleSave}
                      disabled={isLoading}
                      className="bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 font-semibold flex items-center gap-2"
                    >
                      {isLoading ? (
                        <>
                          <svg className="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                          </svg>
                          Menyimpan...
                        </>
                      ) : (
                        <>
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          Simpan
                        </>
                      )}
                    </button>
                    <button
                      onClick={handleCancel}
                      disabled={isLoading}
                      className="bg-gradient-to-r from-gray-500 to-gray-600 text-white px-6 py-3 rounded-xl hover:from-gray-600 hover:to-gray-700 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 font-semibold flex items-center gap-2"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                      Batal
                    </button>
                  </div>
                )}
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Nama */}
                <div>
                  <label className="block text-sm font-medium text-purple-200 mb-2">Nama Lengkap</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editData.name}
                      onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                      className="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white placeholder-white/70 focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition-all duration-300"
                    />
                  ) : (
                    <div className="w-full px-4 py-3 bg-white/10 rounded-xl text-white">
                      {user.name || 'Belum diisi'}
                    </div>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-purple-200 mb-2">Email</label>
                  <div className="w-full px-4 py-3 bg-white/10 rounded-xl text-purple-200">
                    {user.email}
                    <span className="text-xs text-purple-300 block mt-1">Email tidak dapat diubah</span>
                  </div>
                </div>

                {/* Pangkat */}
                <div>
                  <label className="block text-sm font-medium text-purple-200 mb-2">Pangkat</label>
                  {isEditing ? (
                    <select
                      value={editData.rank}
                      onChange={(e) => setEditData({ ...editData, rank: e.target.value })}
                      className="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition-all duration-300"
                    >
                      <option value="" className="bg-purple-900 text-white">Pilih Pangkat</option>
                      <option value="Prajurit Satu" className="bg-purple-900 text-white">Prajurit Satu</option>
                      <option value="Prajurit Dua" className="bg-purple-900 text-white">Prajurit Dua</option>
                      <option value="Kopral" className="bg-purple-900 text-white">Kopral</option>
                      <option value="Sersan" className="bg-purple-900 text-white">Sersan</option>
                      <option value="Letnan Dua" className="bg-purple-900 text-white">Letnan Dua</option>
                      <option value="Letnan Satu" className="bg-purple-900 text-white">Letnan Satu</option>
                      <option value="Kapten" className="bg-purple-900 text-white">Kapten</option>
                      <option value="Mayor" className="bg-purple-900 text-white">Mayor</option>
                      <option value="Letnan Kolonel" className="bg-purple-900 text-white">Letnan Kolonel</option>
                      <option value="Kolonel" className="bg-purple-900 text-white">Kolonel</option>
                      <option value="Marsekal Pertama" className="bg-purple-900 text-white">Marsekal Pertama (1 bintang)</option>
                      <option value="Marsekal Muda" className="bg-purple-900 text-white">Marsekal Muda (2 bintang)</option>
                      <option value="Marsekal Madya" className="bg-purple-900 text-white">Marsekal Madya (3 bintang)</option>
                      <option value="Marsekal" className="bg-purple-900 text-white">Marsekal (4 bintang)</option>
                    </select>
                  ) : (
                    <div className="w-full px-4 py-3 bg-white/10 rounded-xl text-white">
                      {user.rank || 'Belum diisi'}
                    </div>
                  )}
                </div>

                {/* Unit */}
                <div>
                  <label className="block text-sm font-medium text-purple-200 mb-2">Unit/Satuan</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editData.unit}
                      onChange={(e) => setEditData({ ...editData, unit: e.target.value })}
                      className="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white placeholder-white/70 focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition-all duration-300"
                      placeholder="Contoh: Squadron 14, Kodiklatau"
                    />
                  ) : (
                    <div className="w-full px-4 py-3 bg-white/10 rounded-xl text-white">
                      {user.unit || 'Belum diisi'}
                    </div>
                  )}
                </div>
              </div>

              {/* Change Password Section */}
              <div className="mt-8 pt-8 border-t border-white/20">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-white">Keamanan Akun</h3>
                  <button 
                    onClick={() => setShowPasswordForm(!showPasswordForm)}
                    className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-purple-900 px-6 py-3 rounded-xl hover:from-yellow-600 hover:to-yellow-700 transition-all duration-300 transform hover:scale-105 font-semibold flex items-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    Ubah Password
                  </button>
                </div>
                
                {showPasswordForm && (
                  <div className="bg-white/5 rounded-xl p-6 border border-white/10">
                    <div className="grid md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-yellow-200 mb-2">
                          Password Saat Ini
                        </label>
                        <input
                          type="password"
                          value={passwordData.currentPassword}
                          onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                          className="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white placeholder-white/70 focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition-all duration-300"
                          placeholder="Password saat ini"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-yellow-200 mb-2">
                          Password Baru
                        </label>
                        <input
                          type="password"
                          value={passwordData.newPassword}
                          onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                          className="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white placeholder-white/70 focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition-all duration-300"
                          placeholder="Password baru"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-yellow-200 mb-2">
                          Konfirmasi Password Baru
                        </label>
                        <input
                          type="password"
                          value={passwordData.confirmPassword}
                          onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                          className="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white placeholder-white/70 focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition-all duration-300"
                          placeholder="Konfirmasi password baru"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end space-x-3 mt-6">
                      <button
                        onClick={() => {
                          setShowPasswordForm(false)
                          setPasswordData({currentPassword: '', newPassword: '', confirmPassword: ''})
                        }}
                        className="bg-gray-500/20 text-gray-200 px-6 py-3 rounded-xl hover:bg-gray-500/30 transition-all duration-300 font-semibold"
                      >
                        Batal
                      </button>
                      <button
                        onClick={handleChangePassword}
                        disabled={isLoading}
                        className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-purple-900 px-6 py-3 rounded-xl hover:from-yellow-600 hover:to-yellow-700 transition-all duration-300 disabled:opacity-50 font-semibold"
                      >
                        {isLoading ? 'Mengubah...' : 'Ubah Password'}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Gamification Stats Section */}
              {gamificationStats && (
                <div className="mt-8 pt-8 border-t border-white/20">
                  <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                    <svg className="w-8 h-8 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    Statistik Gamification
                  </h3>
                  
                  {/* Stats Cards */}
                  <div className="grid md:grid-cols-4 gap-4 mb-6">
                    {/* Total Points */}
                    <div className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 backdrop-blur-sm rounded-2xl p-6 border border-yellow-500/30">
                      <svg className="w-10 h-10 text-yellow-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                      </svg>
                      <div className="text-yellow-100 text-3xl font-bold">{gamificationStats.totalPoints}</div>
                      <div className="text-yellow-200 text-sm mt-1">Total Poin</div>
                    </div>
                    
                    {/* Total Quizzes */}
                    <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 backdrop-blur-sm rounded-2xl p-6 border border-blue-500/30">
                      <svg className="w-10 h-10 text-blue-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                      </svg>
                      <div className="text-blue-100 text-3xl font-bold">{gamificationStats.totalQuizzes}</div>
                      <div className="text-blue-200 text-sm mt-1">Quiz Dikerjakan</div>
                    </div>
                    
                    {/* Max Streak */}
                    <div className="bg-gradient-to-br from-orange-500/20 to-red-500/20 backdrop-blur-sm rounded-2xl p-6 border border-orange-500/30">
                      <svg className="w-10 h-10 text-orange-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.879 16.121A3 3 0 1012.015 11L11 14H9c0 .768.293 1.536.879 2.121z" />
                      </svg>
                      <div className="text-orange-100 text-3xl font-bold">{gamificationStats.maxStreak}x</div>
                      <div className="text-orange-200 text-sm mt-1">Max Streak</div>
                    </div>
                    
                    {/* Average Score */}
                    <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 backdrop-blur-sm rounded-2xl p-6 border border-green-500/30">
                      <svg className="w-10 h-10 text-green-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                      <div className="text-green-100 text-3xl font-bold">{gamificationStats.averageScore}%</div>
                      <div className="text-green-200 text-sm mt-1">Rata-rata Skor</div>
                    </div>
                  </div>
                  
                  {/* Recent Attempts */}
                  {gamificationStats.recentAttempts && gamificationStats.recentAttempts.length > 0 && (
                    <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
                      <h4 className="text-xl font-bold text-white mb-4">Riwayat Quiz Terkini</h4>
                      <div className="space-y-3 max-h-96 overflow-y-auto">
                        {gamificationStats.recentAttempts.map((attempt: any) => (
                          <div key={attempt.id} className="bg-white/5 rounded-xl p-4 border border-white/10 hover:border-cyan-500/50 transition-all duration-300">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-3">
                                <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                </svg>
                                <div>
                                  <div className="text-white font-semibold">{attempt.courseTitle}</div>
                                  <div className="text-gray-400 text-sm">
                                    {new Date(attempt.attemptedAt).toLocaleDateString('id-ID', {
                                      day: 'numeric',
                                      month: 'short',
                                      year: 'numeric',
                                      hour: '2-digit',
                                      minute: '2-digit'
                                    })}
                                  </div>
                                </div>
                              </div>
                              
                              {attempt.isPerfectScore && (
                                <div className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-sm font-bold border border-green-500/40 flex items-center gap-1">
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                  </svg>
                                  Lulus
                                </div>
                              )}
                            </div>
                            
                            <div className="grid grid-cols-3 gap-4 mt-3">
                              <div className="text-center">
                                <div className="text-cyan-400 text-2xl font-bold">
                                  {attempt.score}/{attempt.totalQuestions}
                                </div>
                                <div className="text-gray-400 text-xs">Benar</div>
                              </div>
                              <div className="text-center">
                                <div className="text-yellow-400 text-2xl font-bold flex items-center justify-center gap-1">
                                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                                  </svg>
                                  {attempt.pointsEarned}
                                </div>
                                <div className="text-gray-400 text-xs">Poin</div>
                              </div>
                              <div className="text-center">
                                <div className="text-orange-400 text-2xl font-bold flex items-center justify-center gap-1">
                                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.879 16.121A3 3 0 1012.015 11L11 14H9c0 .768.293 1.536.879 2.121z" />
                                  </svg>
                                  {attempt.correctStreak}x
                                </div>
                                <div className="text-gray-400 text-xs">Streak</div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Logout Section */}
              <div className="mt-8 pt-8 border-t border-white/20 text-center">
                <button 
                  onClick={logout}
                  className="bg-gradient-to-r from-red-500 to-red-600 text-white px-8 py-3 rounded-xl hover:from-red-600 hover:to-red-700 transition-all duration-300 transform hover:scale-105 font-semibold flex items-center gap-2 mx-auto"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
