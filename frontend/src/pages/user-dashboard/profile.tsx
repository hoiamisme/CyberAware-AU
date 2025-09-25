// src/pages/user-dashboard/profile.tsx - Secure profile page
import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Header from '../../components/MainHeader'
import { useAuth } from '../../contexts/AuthContext'
import { SECURITY_CONFIG } from '../../lib/security'
import { getValidToken } from '../../utils/tokenUtils'
import { getLevelLabel } from '../../utils/courseUtils'

interface UserProfile {
  id: number
  name: string
  email: string
  role: string
  rank?: string
  unit?: string
  createdAt: string
  enrollments: {
    id: number
    progress: number
    status: string
    course: {
      title: string
      level: string
    }
  }[]
  certificates: {
    id: number
    course: {
      title: string
    }
    issuedAt: string
  }[]
}

export default function ProfileDashboard() {
  const { user, isAuthenticated, logout } = useAuth()
  const router = useRouter()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    rank: '',
    unit: ''
  })

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
    fetchProfile()
  }, [isAuthenticated, router])

  const fetchProfile = async () => {
    try {
      const token = getValidToken()
      if (!token) {
        console.error('No valid token for profile fetch')
        setError('Token tidak valid')
        setLoading(false)
        return
      }

      const response = await fetch('/api/user/profile', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        setProfile(data)
        setFormData({
          name: data.name || '',
          rank: data.rank || '',
          unit: data.unit || ''
        })
      } else {
        setError('Gagal memuat profil')
      }
    } catch (error) {
      setError('Terjadi kesalahan saat memuat profil')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const token = getValidToken()
      if (!token) {
        console.error('No valid token for profile update')
        alert('Token tidak valid')
        return
      }

      const response = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      })
      
      if (response.ok) {
        const updatedProfile = await response.json()
        setProfile(updatedProfile)
        setEditing(false)
        alert('Profil berhasil diperbarui!')
      } else {
        alert('Gagal memperbarui profil')
      }
    } catch (error) {
      alert('Terjadi kesalahan saat memperbarui profil')
    }
  }

  const getCompletionStats = () => {
    if (!profile) return { completed: 0, inProgress: 0, total: 0 }
    
    const completed = profile.enrollments.filter(e => e.status === 'completed' || e.progress === 100).length
    const inProgress = profile.enrollments.filter(e => e.progress > 0 && e.status !== 'completed' && e.progress < 100).length
    const total = profile.enrollments.length
    
    return { completed, inProgress, total }
  }

  const getRankBadgeColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-red-100 text-red-800'
      case 'instructor': return 'bg-purple-100 text-purple-800'
      default: return 'bg-blue-100 text-blue-800'
    }
  }

  if (!isAuthenticated) {
    return null
  }

  const stats = getCompletionStats()

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : error ? (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        ) : profile ? (
          <div className="max-w-4xl mx-auto">
            {/* Profile Header */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-8">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                    {profile.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                      {profile.rank} {profile.name}
                    </h1>
                    <p className="text-gray-600">{profile.email}</p>
                    {profile.unit && (
                      <p className="text-sm text-gray-500">📍 {profile.unit}</p>
                    )}
                    <div className="flex items-center space-x-2 mt-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getRankBadgeColor(profile.role)}`}>
                        {profile.role === 'admin' ? '👨‍💼 Administrator' : 
                         profile.role === 'instructor' ? '👨‍🏫 Instruktur' : '👨‍🎓 Peserta'}
                      </span>
                      <span className="text-xs text-gray-500">
                        Bergabung {new Date(profile.createdAt).toLocaleDateString('id-ID')}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setEditing(!editing)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {editing ? '❌ Batal' : '✏️ Edit Profil'}
                </button>
              </div>
            </div>

            {/* Edit Form */}
            {editing && (
              <div className="bg-white rounded-lg shadow-md p-6 mb-8">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Edit Profil</h2>
                <form onSubmit={handleUpdateProfile} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nama Lengkap
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Pangkat
                    </label>
                    <select
                      value={formData.rank}
                      onChange={(e) => setFormData({...formData, rank: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Pilih Pangkat</option>
                      <option value="Letnan Dua">Letnan Dua</option>
                      <option value="Letnan Satu">Letnan Satu</option>
                      <option value="Kapten">Kapten</option>
                      <option value="Mayor">Mayor</option>
                      <option value="Letnan Kolonel">Letnan Kolonel</option>
                      <option value="Kolonel">Kolonel</option>
                      <option value="Marsekal Pertama">Marsekal Pertama (1 bintang)</option>
                      <option value="Marsekal Muda">Marsekal Muda (2 bintang)</option>
                      <option value="Marsekal Madya">Marsekal Madya (3 bintang)</option>
                      <option value="Marsekal">Marsekal (4 bintang)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Unit/Satuan
                    </label>
                    <input
                      type="text"
                      value={formData.unit}
                      onChange={(e) => setFormData({...formData, unit: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Contoh: Skadron Udara 2, Wing Udara 1, dll"
                    />
                  </div>
                  <div className="flex space-x-3">
                    <button
                      type="submit"
                      className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                    >
                      💾 Simpan
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(false)}
                      className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
                    >
                      ❌ Batal
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="text-3xl text-blue-600 mb-2">📚</div>
                <div className="text-2xl font-bold text-gray-800">{stats.total}</div>
                <div className="text-sm text-gray-600">Total Kursus</div>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="text-3xl text-green-600 mb-2">✅</div>
                <div className="text-2xl font-bold text-gray-800">{stats.completed}</div>
                <div className="text-sm text-gray-600">Selesai</div>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="text-3xl text-orange-600 mb-2">🔄</div>
                <div className="text-2xl font-bold text-gray-800">{stats.inProgress}</div>
                <div className="text-sm text-gray-600">Sedang Berjalan</div>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="text-3xl text-yellow-600 mb-2">🏆</div>
                <div className="text-2xl font-bold text-gray-800">{profile.certificates.length}</div>
                <div className="text-sm text-gray-600">Sertifikat</div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              {/* Recent Courses */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                  📖 Kursus Terbaru
                </h2>
                {profile.enrollments.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">
                    Belum ada kursus yang diikuti
                  </p>
                ) : (
                  <div className="space-y-3">
                    {profile.enrollments.slice(0, 5).map((enrollment) => (
                      <div key={enrollment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <div className="font-medium text-gray-800 text-sm">
                            {enrollment.course.title}
                          </div>
                          <div className="text-xs text-gray-500">
                            📊 {getLevelLabel(enrollment.course.level)} • {enrollment.progress}% selesai
                          </div>
                        </div>
                        <div className="text-right">
                          {enrollment.status === 'completed' || enrollment.progress === 100 ? (
                            <span className="text-green-600 text-xs font-medium">✅ Selesai</span>
                          ) : (
                            <span className="text-blue-600 text-xs font-medium">🔄 {enrollment.progress}%</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Certificates */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                  🏆 Sertifikat
                </h2>
                {profile.certificates.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">
                    Belum ada sertifikat yang diraih
                  </p>
                ) : (
                  <div className="space-y-3">
                    {profile.certificates.slice(0, 5).map((certificate) => (
                      <div key={certificate.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <div className="font-medium text-gray-800 text-sm">
                            {certificate.course.title}
                          </div>
                          <div className="text-xs text-gray-500">
                            📅 {new Date(certificate.issuedAt).toLocaleDateString('id-ID')}
                          </div>
                        </div>
                        <div className="text-2xl">🏆</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
