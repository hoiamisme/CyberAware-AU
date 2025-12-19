// src/pages/admin/profile.tsx - Admin Profile Page
import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import MainHeader from '../../components/MainHeader'
import { useAuth } from '../../contexts/AuthContext'
import { apiFetch } from '../../lib/api'

export default function AdminProfile() {
  const { user, isAuthenticated, isLoading: authLoading, logout, refreshUser } = useAuth()
  const router = useRouter()
  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showPasswordForm, setShowPasswordForm] = useState(false)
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
    if (!authLoading && user && user.role !== 'admin') {
      router.push('/profile')
      return
    }
    if (user) {
      setEditData({
        name: user.name || '',
        rank: user.rank || '',
        unit: user.unit || ''
      })
    }
  }, [isAuthenticated, authLoading, router, user])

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

      setSuccess('Profil admin berhasil diperbarui!')
      setIsEditing(false)
      
      if (refreshUser) {
        await refreshUser()
      }
      
    } catch (error: any) {
      setError(error.message || 'Gagal memperbarui profil admin')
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

      setSuccess('Password admin berhasil diubah!')
      setShowPasswordForm(false)
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      })
      
    } catch (error: any) {
      setError(error.message || 'Gagal mengubah password admin')
    } finally {
      setIsLoading(false)
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-red-900 to-slate-900">
        <MainHeader />
        <div className="pt-20 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="w-20 h-20 border-4 border-red-400 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
            <p className="text-xl text-white font-medium">Memuat profil admin...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!isAuthenticated || !user || user.role !== 'admin') {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-red-900 to-slate-900">
      <MainHeader />
      
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-32 h-32 bg-red-400/20 rounded-full animate-pulse"></div>
        <div className="absolute top-40 right-20 w-24 h-24 bg-orange-300/20 rounded-full animate-bounce"></div>
        <div className="absolute bottom-32 left-1/4 w-28 h-28 bg-red-500/20 rounded-full animate-ping"></div>
        <div className="absolute top-60 left-1/2 w-20 h-20 bg-orange-300/20 rounded-full animate-pulse"></div>
      </div>

      {/* Page Header */}
      <div className="pt-24 pb-16 relative z-10">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-red-400 via-orange-300 to-red-300 bg-clip-text text-transparent animate-fade-in-up">
              👨‍💼 Profil Administrator
            </h1>
            <p className="text-xl text-red-200 max-w-3xl mx-auto leading-relaxed">
              Panel kontrol dan pengaturan akun administrator LMS TNI AU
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
            <div className="bg-gradient-to-r from-red-600/80 to-orange-600/80 backdrop-blur-md p-8 text-white">
              <div className="flex items-center space-x-6">
                <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center">
                  <span className="text-3xl">👨‍💼</span>
                </div>
                <div>
                  <h2 className="text-3xl font-bold mb-2">{user.name}</h2>
                  <p className="text-red-200 text-lg">{user.email}</p>
                  <div className="flex items-center mt-2 text-red-200">
                    <span className="text-sm bg-white/20 px-3 py-1 rounded-full">🛡️ Administrator TNI AU</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Profile Details */}
            <div className="p-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-white">Informasi Administrator</h3>
                {!isEditing ? (
                  <button
                    onClick={handleEdit}
                    className="inline-flex items-center gap-2 bg-gradient-to-r from-red-500 to-red-600 text-white px-6 py-3 rounded-xl hover:from-red-600 hover:to-red-700 transition-all duration-300 transform hover:scale-105 font-semibold"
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
                      className="inline-flex items-center gap-2 bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 font-semibold"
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
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Simpan
                        </>
                      )}
                    </button>
                    <button
                      onClick={handleCancel}
                      disabled={isLoading}
                      className="inline-flex items-center gap-2 bg-gradient-to-r from-gray-500 to-gray-600 text-white px-6 py-3 rounded-xl hover:from-gray-600 hover:to-gray-700 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 font-semibold"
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
                  <label className="block text-sm font-medium text-red-200 mb-2">Nama Lengkap</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editData.name}
                      onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                      className="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white placeholder-white/70 focus:ring-2 focus:ring-red-400 focus:border-red-400 transition-all duration-300"
                    />
                  ) : (
                    <div className="w-full px-4 py-3 bg-white/10 rounded-xl text-white">
                      {user.name || 'Belum diisi'}
                    </div>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-red-200 mb-2">Email</label>
                  <div className="w-full px-4 py-3 bg-white/10 rounded-xl text-red-200">
                    {user.email}
                    <span className="text-xs text-red-300 block mt-1">Email tidak dapat diubah</span>
                  </div>
                </div>

                {/* Pangkat */}
                <div>
                  <label className="block text-sm font-medium text-red-200 mb-2">Pangkat</label>
                  {isEditing ? (
                    <select
                      value={editData.rank}
                      onChange={(e) => setEditData({ ...editData, rank: e.target.value })}
                      className="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white focus:ring-2 focus:ring-red-400 focus:border-red-400 transition-all duration-300"
                    >
                      <option value="" className="bg-red-900 text-white">Pilih Pangkat</option>
                      <option value="Marsekal" className="bg-red-900 text-white">Marsekal (4 bintang)</option>
                      <option value="Marsekal Madya" className="bg-red-900 text-white">Marsekal Madya (3 bintang)</option>
                      <option value="Marsekal Muda" className="bg-red-900 text-white">Marsekal Muda (2 bintang)</option>
                      <option value="Marsekal Pertama" className="bg-red-900 text-white">Marsekal Pertama (1 bintang)</option>
                      <option value="Kolonel" className="bg-red-900 text-white">Kolonel</option>
                      <option value="Letnan Kolonel" className="bg-red-900 text-white">Letnan Kolonel</option>
                      <option value="Mayor" className="bg-red-900 text-white">Mayor</option>
                      <option value="Kapten" className="bg-red-900 text-white">Kapten</option>
                      <option value="Letnan Satu" className="bg-red-900 text-white">Letnan Satu</option>
                      <option value="Letnan Dua" className="bg-red-900 text-white">Letnan Dua</option>
                    </select>
                  ) : (
                    <div className="w-full px-4 py-3 bg-white/10 rounded-xl text-white">
                      {user.rank || 'Belum diisi'}
                    </div>
                  )}
                </div>

                {/* Unit */}
                <div>
                  <label className="block text-sm font-medium text-red-200 mb-2">Unit/Satuan</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editData.unit}
                      onChange={(e) => setEditData({ ...editData, unit: e.target.value })}
                      className="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white placeholder-white/70 focus:ring-2 focus:ring-red-400 focus:border-red-400 transition-all duration-300"
                      placeholder="Contoh: Kodiklatau, Lanud Halim"
                    />
                  ) : (
                    <div className="w-full px-4 py-3 bg-white/10 rounded-xl text-white">
                      {user.unit || 'Belum diisi'}
                    </div>
                  )}
                </div>

                {/* Role & Status */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-red-200 mb-2">Status & Hak Akses</label>
                  <div className="flex space-x-4">
                    <div className="bg-white/10 rounded-xl px-4 py-3 flex-1">
                      <span className="flex items-center gap-2 text-white font-medium">
                        <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                        Administrator
                      </span>
                      <p className="text-red-200 text-sm mt-1">Akses penuh ke semua fitur sistem</p>
                    </div>
                    <div className="bg-white/10 rounded-xl px-4 py-3 flex-1">
                      <span className="flex items-center gap-2 text-white font-medium">
                        <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Aktif
                      </span>
                      <p className="text-red-200 text-sm mt-1">Akun dalam status aktif</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Change Password Section */}
              <div className="mt-8 pt-8 border-t border-white/20">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-white">Keamanan Akun</h3>
                  <button 
                    onClick={() => setShowPasswordForm(!showPasswordForm)}
                    className="bg-gradient-to-r from-orange-500 to-orange-600 text-red-900 px-6 py-3 rounded-xl hover:from-orange-600 hover:to-orange-700 transition-all duration-300 transform hover:scale-105 font-semibold"
                  >
                    🔐 Ubah Password
                  </button>
                </div>
                
                {showPasswordForm && (
                  <div className="bg-white/5 rounded-xl p-6 border border-white/10">
                    <div className="grid md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-orange-200 mb-2">
                          Password Saat Ini
                        </label>
                        <input
                          type="password"
                          value={passwordData.currentPassword}
                          onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                          className="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white placeholder-white/70 focus:ring-2 focus:ring-orange-400 focus:border-orange-400 transition-all duration-300"
                          placeholder="Password saat ini"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-orange-200 mb-2">
                          Password Baru
                        </label>
                        <input
                          type="password"
                          value={passwordData.newPassword}
                          onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                          className="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white placeholder-white/70 focus:ring-2 focus:ring-orange-400 focus:border-orange-400 transition-all duration-300"
                          placeholder="Password baru"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-orange-200 mb-2">
                          Konfirmasi Password Baru
                        </label>
                        <input
                          type="password"
                          value={passwordData.confirmPassword}
                          onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                          className="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white placeholder-white/70 focus:ring-2 focus:ring-orange-400 focus:border-orange-400 transition-all duration-300"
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
                        className="bg-gradient-to-r from-orange-500 to-orange-600 text-red-900 px-6 py-3 rounded-xl hover:from-orange-600 hover:to-orange-700 transition-all duration-300 disabled:opacity-50 font-semibold"
                      >
                        {isLoading ? 'Mengubah...' : 'Ubah Password'}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Logout Section */}
              <div className="mt-8 pt-8 border-t border-white/20 text-center">
                <button 
                  onClick={logout}
                  className="bg-gradient-to-r from-red-500 to-red-600 text-white px-8 py-3 rounded-xl hover:from-red-600 hover:to-red-700 transition-all duration-300 transform hover:scale-105 font-semibold"
                >
                  🚪 Logout Admin
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
