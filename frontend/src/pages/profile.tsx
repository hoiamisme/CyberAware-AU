// src/pages/profile.tsx
import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import Header from '../components/Header'
import { useAuth } from '../contexts/AuthContext'

export default function Profile() {
  const { user, isAuthenticated, isLoading: authLoading, logout } = useAuth()
  const router = useRouter()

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
    }
  }, [isAuthenticated, authLoading, router, user])

  const handleEdit = () => {
    setIsEditing(true)
  }

  const handleSave = async () => {
    try {
      setIsLoading(true)
      // TODO: Implementasi update profile API
      // await apiFetch('/auth/profile', { method: 'PUT', body: JSON.stringify(editData) })
      setIsEditing(false)
      // Setelah implementasi API, panggil refresh user data
    } catch (error) {
      setError('Gagal memperbarui profil')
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

  if (authLoading) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-xl text-gray-600">Memuat profil...</p>
          </div>
        </div>
      </>
    )
  }

  if (!isAuthenticated || !user) {
    return null
  }

  return (
    <>
      <Header />
      
      {/* Page Header */}
      <section className="relative bg-gradient-to-r from-purple-900 via-blue-900 to-indigo-900 text-white py-20 overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0">
          <div className="absolute top-10 left-10 w-32 h-32 bg-yellow-400 rounded-full opacity-10 animate-pulse"></div>
          <div className="absolute top-32 right-20 w-24 h-24 bg-blue-400 rounded-full opacity-20 animate-bounce"></div>
          <div className="absolute bottom-20 left-1/4 w-20 h-20 bg-purple-400 rounded-full opacity-15 animate-ping"></div>
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center animate-fade-in-up">
            <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-yellow-400 to-yellow-200 bg-clip-text text-transparent">
              👤 Profil Saya
            </h1>
            <p className="text-xl text-blue-200 max-w-2xl mx-auto">
              Kelola informasi akun dan preferensi pembelajaran Anda
            </p>
          </div>
        </div>
      </section>

      {/* Profile Content */}
      <section className="py-16 bg-gradient-to-b from-gray-50 to-white min-h-screen">
        <div className="container mx-auto px-4">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8 max-w-2xl mx-auto">
              <p className="text-red-600 text-center">{error}</p>
            </div>
          )}

          <div className="max-w-4xl mx-auto">
            <div className="grid lg:grid-cols-3 gap-8">
              
              {/* Profile Card */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                  {/* Profile Header */}
                  <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-white">
                    <div className="flex items-center space-x-6">
                      <div className="w-24 h-24 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                        <span className="text-3xl">👤</span>
                      </div>
                      <div>
                        <h2 className="text-3xl font-bold mb-2">{user.name}</h2>
                        <p className="text-blue-200 text-lg">{user.email}</p>
                        <div className="flex items-center mt-2 text-blue-200">
                          <span className="text-sm">📅 Member TNI AU</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Profile Details */}
                  <div className="p-8">
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="text-2xl font-bold text-gray-800">Informasi Personal</h3>
                      {!isEditing ? (
                        <button
                          onClick={handleEdit}
                          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-300"
                        >
                          ✏️ Edit
                        </button>
                      ) : (
                        <div className="space-x-3">
                          <button
                            onClick={handleSave}
                            disabled={isLoading}
                            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors duration-300 disabled:opacity-50"
                          >
                            {isLoading ? '⏳ Menyimpan...' : '✅ Simpan'}
                          </button>
                          <button
                            onClick={handleCancel}
                            disabled={isLoading}
                            className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors duration-300 disabled:opacity-50"
                          >
                            ❌ Batal
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      {/* Nama */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Nama Lengkap</label>
                        {isEditing ? (
                          <input
                            type="text"
                            value={editData.name}
                            onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          />
                        ) : (
                          <div className="w-full px-4 py-3 bg-gray-50 rounded-lg text-gray-800">
                            {user.name || 'Belum diisi'}
                          </div>
                        )}
                      </div>

                      {/* Email */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                        <div className="w-full px-4 py-3 bg-gray-100 rounded-lg text-gray-600">
                          {user.email}
                          <span className="text-xs text-gray-500 block mt-1">Email tidak dapat diubah</span>
                        </div>
                      </div>

                      {/* Pangkat */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Pangkat</label>
                        {isEditing ? (
                          <select
                            value={editData.rank}
                            onChange={(e) => setEditData({ ...editData, rank: e.target.value })}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          >
                            <option value="">Pilih Pangkat</option>
                            <option value="Prajurit Satu">Prajurit Satu</option>
                            <option value="Prajurit Dua">Prajurit Dua</option>
                            <option value="Kopral">Kopral</option>
                            <option value="Sersan">Sersan</option>
                            <option value="Letnan Dua">Letnan Dua</option>
                            <option value="Letnan Satu">Letnan Satu</option>
                            <option value="Kapten">Kapten</option>
                            <option value="Mayor">Mayor</option>
                            <option value="Letnan Kolonel">Letnan Kolonel</option>
                            <option value="Kolonel">Kolonel</option>
                          </select>
                        ) : (
                          <div className="w-full px-4 py-3 bg-gray-50 rounded-lg text-gray-800">
                            {user.rank || 'Belum diisi'}
                          </div>
                        )}
                      </div>

                      {/* Unit */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Unit/Satuan</label>
                        {isEditing ? (
                          <input
                            type="text"
                            value={editData.unit}
                            onChange={(e) => setEditData({ ...editData, unit: e.target.value })}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Contoh: Squadron 14, Kodiklatau"
                          />
                        ) : (
                          <div className="w-full px-4 py-3 bg-gray-50 rounded-lg text-gray-800">
                            {user.unit || 'Belum diisi'}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sidebar */}
              <div className="space-y-6">
                
                {/* Quick Actions */}
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">Aksi Cepat</h3>
                  <div className="space-y-3">
                    <Link href="/learning-progress">
                      <button className="w-full bg-blue-50 text-blue-600 py-3 px-4 rounded-lg hover:bg-blue-100 transition-colors duration-300 text-left flex items-center">
                        <span className="mr-3">📚</span>
                        Kursus Saya
                      </button>
                    </Link>
                    <Link href="/courses">
                      <button className="w-full bg-green-50 text-green-600 py-3 px-4 rounded-lg hover:bg-green-100 transition-colors duration-300 text-left flex items-center">
                        <span className="mr-3">🚀</span>
                        Jelajahi Kursus
                      </button>
                    </Link>
                    <button className="w-full bg-purple-50 text-purple-600 py-3 px-4 rounded-lg hover:bg-purple-100 transition-colors duration-300 text-left flex items-center">
                      <span className="mr-3">🏆</span>
                      Sertifikat Saya
                    </button>
                  </div>
                </div>

                {/* Account Settings */}
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">Pengaturan Akun</h3>
                  <div className="space-y-3">
                    <button className="w-full bg-yellow-50 text-yellow-600 py-3 px-4 rounded-lg hover:bg-yellow-100 transition-colors duration-300 text-left flex items-center">
                      <span className="mr-3">🔐</span>
                      Ubah Password
                    </button>
                    <button className="w-full bg-gray-50 text-gray-600 py-3 px-4 rounded-lg hover:bg-gray-100 transition-colors duration-300 text-left flex items-center">
                      <span className="mr-3">🔔</span>
                      Notifikasi
                    </button>
                    <button 
                      onClick={logout}
                      className="w-full bg-red-50 text-red-600 py-3 px-4 rounded-lg hover:bg-red-100 transition-colors duration-300 text-left flex items-center"
                    >
                      <span className="mr-3">🚪</span>
                      Logout
                    </button>
                  </div>
                </div>

                {/* Stats Card */}
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl shadow-lg p-6 text-white">
                  <h3 className="text-xl font-bold mb-4">Statistik Pembelajaran</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Kursus Diikuti:</span>
                      <span className="font-bold">0</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Kursus Selesai:</span>
                      <span className="font-bold">0</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Sertifikat:</span>
                      <span className="font-bold">0</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
