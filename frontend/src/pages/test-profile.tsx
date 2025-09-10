import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/router'
import Header from '../components/MainHeader'
import { useAuth } from '../contexts/AuthContext'
import { getToken } from '../lib/api'

// Type extension untuk User - tambahan baru
interface ExtendedUser {
  id: string
  username: string
  email: string
  rank?: string
  position?: string
  photoUrl?: string
  role?: string
  departmentId?: string
  department?: any
}

export default function TestProfile() {
  const { user, isAuthenticated, isLoading: authLoading, logout } = useAuth()
  const router = useRouter()
  
  // Cast user untuk akses property tambahan
  const extendedUser = user as ExtendedUser | null

  // State untuk fitur baru - tambahan tanpa mengubah yang ada
  const [isEditing, setIsEditing] = useState(false)
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [isUpdatingPhoto, setIsUpdatingPhoto] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  
  const [formData, setFormData] = useState({
    name: '',
    rank: '',
    position: '',
    unit: ''
  })
  
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  
  const [photoFile, setPhotoFile] = useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = useState('')

  // Initialize form data ketika user data tersedia
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        rank: user.rank || '',
        position: '',  // Sementara kosong dulu
        unit: user.unit || ''
      })
    }
  }, [user])

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login')
      return
    }
  }, [isAuthenticated, authLoading, router])

  // Fungsi debugging untuk melihat token details
  const debugTokenInfo = () => {
    const token = getToken()
    const directToken = localStorage.getItem('cyber_token')
    
    console.log('=== TOKEN DEBUG INFO ===')
    console.log('getToken():', token)
    console.log('localStorage direct:', directToken)
    console.log('Token equals:', token === directToken)
    console.log('Token type:', typeof token)
    console.log('Token length:', token?.length)
    console.log('Token parts:', token ? token.split('.').length : 0)
    console.log('User from context:', user)
    console.log('Is authenticated:', isAuthenticated)
    
    setMessage({ 
      type: 'success', 
      text: `Debug info logged to console. Token length: ${token?.length || 0}, Parts: ${token ? token.split('.').length : 0}` 
    })
  }

  // Fungsi untuk refresh auth state manual
  const refreshAuthState = async () => {
    try {
      const token = getToken()
      if (!token) return
      
      const response = await fetch('/api/user/profile', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      
      if (response.ok) {
        const userData = await response.json()
        localStorage.setItem('user', JSON.stringify(userData))
        setMessage({ type: 'success', text: 'Data profil berhasil disegarkan!' })
      }
    } catch (error) {
      console.error('Error refreshing auth state:', error)
    }
  }

  // Fungsi untuk update profil - tambahan baru
  const handleUpdateProfile = async () => {
    setLoading(true)
    setMessage({ type: '', text: '' })
    
    try {
      const token = getToken()
      console.log('Frontend token dari getToken():', token)
      console.log('Token type:', typeof token)
      console.log('Token length:', token?.length)
      
      // Debug: check localStorage directly
      const directToken = localStorage.getItem('cyber_token')
      console.log('Token directly from localStorage:', directToken)
      
      if (!token) {
        setMessage({ type: 'error', text: 'Token tidak ditemukan, silakan login ulang' })
        return
      }

      // Validate token format before sending
      if (token.split('.').length !== 3) {
        setMessage({ type: 'error', text: 'Token tidak valid, silakan login ulang' })
        // Don't logout immediately, just show error
        return
      }

      console.log('Sending request with token:', token.substring(0, 20) + '...')

      const response = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      })

      console.log('Response status:', response.status)
      
      if (response.ok) {
        const updatedUser = await response.json()
        setMessage({ type: 'success', text: 'Profil berhasil diperbarui!' })
        setIsEditing(false)
        
        // Update user in localStorage and context
        localStorage.setItem('user', JSON.stringify(updatedUser))
        
        // Trigger a re-check of auth without full page reload
        if (typeof window !== 'undefined') {
          // Dispatch a custom event to notify auth context to refresh
          window.dispatchEvent(new CustomEvent('profile-updated', { detail: updatedUser }))
        }
        
        // Don't reload the page immediately, let user see the success message
        setTimeout(() => {
          window.location.reload()
        }, 2000)
      } else {
        const errorData = await response.json()
        console.error('Server error response:', errorData)
        
        // If it's a 401, the token might be invalid, but don't logout immediately
        if (response.status === 401) {
          setMessage({ type: 'error', text: 'Sesi telah berakhir, silakan login ulang' })
          // Give user a chance to see the error before redirecting
          setTimeout(() => {
            logout()
          }, 3000)
        } else {
          setMessage({ type: 'error', text: errorData.error || 'Gagal memperbarui profil' })
        }
      }
    } catch (error) {
      console.error('Frontend error:', error)
      setMessage({ type: 'error', text: 'Terjadi kesalahan saat memperbarui profil' })
    } finally {
      setLoading(false)
    }
  }

  // Fungsi untuk ubah password - tambahan baru
  const handleChangePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ type: 'error', text: 'Konfirmasi password tidak cocok' })
      return
    }

    if (passwordData.newPassword.length < 6) {
      setMessage({ type: 'error', text: 'Password minimal 6 karakter' })
      return
    }

    setLoading(true)
    setMessage({ type: '', text: '' })
    
    try {
      const token = getToken()
      if (!token) {
        setMessage({ type: 'error', text: 'Token tidak ditemukan, silakan login ulang' })
        return
      }

      const response = await fetch('/api/user/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        })
      })

      if (response.ok) {
        setMessage({ type: 'success', text: 'Password berhasil diubah!' })
        setIsChangingPassword(false)
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
      } else {
        const error = await response.json()
        setMessage({ type: 'error', text: error.error || 'Gagal mengubah password' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Terjadi kesalahan saat mengubah password' })
    } finally {
      setLoading(false)
    }
  }

  // Fungsi untuk upload foto profil - tambahan baru
  const handlePhotoUpload = async () => {
    if (!photoFile) {
      setMessage({ type: 'error', text: 'Pilih foto terlebih dahulu' })
      return
    }

    setLoading(true)
    setMessage({ type: '', text: '' })
    
    try {
      const token = getToken()
      if (!token) {
        setMessage({ type: 'error', text: 'Token tidak ditemukan, silakan login ulang' })
        return
      }

      const formData = new FormData()
      formData.append('photo', photoFile)

      const response = await fetch('/api/user/upload-photo', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      })

      if (response.ok) {
        setMessage({ type: 'success', text: 'Foto profil berhasil diperbarui!' })
        setIsUpdatingPhoto(false)
        setPhotoFile(null)
        setPhotoPreview('')
        // Refresh user data di context
        window.location.reload()
      } else {
        const error = await response.json()
        setMessage({ type: 'error', text: error.error || 'Gagal mengupload foto' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Terjadi kesalahan saat mengupload foto' })
    } finally {
      setLoading(false)
    }
  }

  // Fungsi untuk preview foto - tambahan baru
  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setMessage({ type: 'error', text: 'Ukuran file maksimal 5MB' })
        return
      }
      
      if (!file.type.startsWith('image/')) {
        setMessage({ type: 'error', text: 'File harus berupa gambar' })
        return
      }

      setPhotoFile(file)
      const reader = new FileReader()
      reader.onload = (e) => {
        if (e.target?.result && typeof e.target.result === 'string') {
          setPhotoPreview(e.target.result)
        }
      }
      reader.readAsDataURL(file)
    }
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
      
      <section className="relative bg-gradient-to-r from-purple-900 via-blue-900 to-indigo-900 text-white py-20">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-yellow-400 to-yellow-200 bg-clip-text text-transparent">
              👤 Profil Saya - Test
            </h1>
            <p className="text-xl text-blue-200">
              Kelola informasi akun dan preferensi pembelajaran Anda
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 bg-gradient-to-b from-gray-50 to-white min-h-screen">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-white">
                <div className="flex items-center space-x-6">
                  <div className="relative">
                    <div className="w-24 h-24 bg-white bg-opacity-20 rounded-full flex items-center justify-center overflow-hidden">
                      {extendedUser?.photoUrl ? (
                        <Image src={extendedUser.photoUrl} alt="Profile" className="w-full h-full object-cover" width={96} height={96} />
                      ) : (
                        <span className="text-3xl">👤</span>
                      )}
                    </div>
                    <button
                      onClick={() => setIsUpdatingPhoto(true)}
                      className="absolute -bottom-2 -right-2 bg-yellow-500 text-blue-900 p-2 rounded-full hover:bg-yellow-400 transition-colors"
                      title="Ubah Foto Profil"
                    >
                      📷
                    </button>
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold mb-2">{user.name}</h2>
                    <p className="text-blue-200 text-lg">{user.email}</p>
                    {user.rank && (
                      <p className="text-blue-300 text-sm">🎖️ {user.rank}</p>
                    )}
                    {user.unit && (
                      <p className="text-blue-300 text-sm">🏢 {user.unit}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-8">
                {/* Message Alert - tambahan baru */}
                {message.text && (
                  <div className={`mb-6 p-4 rounded-lg ${
                    message.type === 'success' 
                      ? 'bg-green-50 text-green-700 border border-green-200' 
                      : 'bg-red-50 text-red-700 border border-red-200'
                  }`}>
                    {message.text}
                  </div>
                )}

                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-2xl font-bold text-gray-800">Informasi Personal</h3>
                  <div className="space-x-3">
                    {!isEditing ? (
                      <>
                        <button
                          onClick={debugTokenInfo}
                          className="bg-yellow-600 text-white px-3 py-2 rounded-lg hover:bg-yellow-700 transition-colors duration-300 text-sm"
                          title="Debug token info"
                        >
                          🐛 Debug
                        </button>
                        <button
                          onClick={refreshAuthState}
                          className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors duration-300"
                          title="Refresh data profil"
                        >
                          🔄 Refresh
                        </button>
                        <button
                          onClick={() => setIsEditing(true)}
                          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-300"
                        >
                          ✏️ Edit Profil
                        </button>
                        <button
                          onClick={() => setIsChangingPassword(true)}
                          className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors duration-300"
                        >
                          🔐 Ubah Password
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={handleUpdateProfile}
                          disabled={loading}
                          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors duration-300 disabled:opacity-50"
                        >
                          {loading ? '⏳ Menyimpan...' : '✅ Simpan'}
                        </button>
                        <button
                          onClick={() => {
                            setIsEditing(false)
                            setFormData({
                              name: user?.name || '',
                              rank: user?.rank || '',
                              position: '',
                              unit: user?.unit || ''
                            })
                          }}
                          disabled={loading}
                          className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors duration-300 disabled:opacity-50"
                        >
                          ❌ Batal
                        </button>
                      </>
                    )}
                  </div>
                </div>
                
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Nama Lengkap */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Nama Lengkap</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Masukkan nama lengkap"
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
                    ) : (
                      <div className="w-full px-4 py-3 bg-gray-50 rounded-lg text-gray-800">
                        {user.rank || 'Belum diisi'}
                      </div>
                    )}
                  </div>

                  {/* Jabatan/Posisi */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Jabatan/Posisi</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={formData.position}
                        onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Contoh: Komandan Squadron, Staff Operasi"
                      />
                    ) : (
                      <div className="w-full px-4 py-3 bg-gray-50 rounded-lg text-gray-800">
                        {formData.position || 'Belum diisi'}
                      </div>
                    )}
                  </div>

                  {/* Unit/Satuan */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Unit/Satuan</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={formData.unit}
                        onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Contoh: Squadron 14, Kodiklatau, Lanud Halim Perdanakusuma"
                      />
                    ) : (
                      <div className="w-full px-4 py-3 bg-gray-50 rounded-lg text-gray-800">
                        {user.unit || 'Belum diisi'}
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-8 pt-8 border-t border-gray-200">
                  <h4 className="text-xl font-bold text-gray-800 mb-4">Aksi Cepat</h4>
                  <div className="grid md:grid-cols-3 gap-4">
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
                    <button 
                      onClick={logout}
                      className="w-full bg-red-50 text-red-600 py-3 px-4 rounded-lg hover:bg-red-100 transition-colors duration-300 text-left flex items-center"
                    >
                      <span className="mr-3">🚪</span>
                      Logout
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Modal Upload Foto - tambahan baru */}
      {isUpdatingPhoto && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4">
            <h3 className="text-2xl font-bold text-gray-800 mb-6">📷 Upload Foto Profil</h3>
            
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Pilih Foto (Maksimal 5MB)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) {
                    if (file.size > 5 * 1024 * 1024) {
                      setMessage({ type: 'error', text: 'Ukuran file maksimal 5MB' })
                      return
                    }
                    
                    if (!file.type.startsWith('image/')) {
                      setMessage({ type: 'error', text: 'File harus berupa gambar' })
                      return
                    }

                    setPhotoFile(file)
                    const reader = new FileReader()
                    reader.onload = (e) => {
                      if (e.target?.result) {
                        setPhotoPreview(e.target.result as string)
                      }
                    }
                    reader.readAsDataURL(file)
                  }
                }}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {photoPreview && (
              <div className="mb-6">
                <p className="text-sm font-medium text-gray-700 mb-2">Preview:</p>
                <div className="w-32 h-32 mx-auto bg-gray-100 rounded-full overflow-hidden">
                  <Image src={photoPreview} alt="Preview" className="w-full h-full object-cover" width={128} height={128} />
                </div>
              </div>
            )}

            <div className="flex space-x-4">
              <button
                onClick={handlePhotoUpload}
                disabled={!photoFile || loading}
                className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors duration-300 disabled:opacity-50"
              >
                {loading ? '⏳ Uploading...' : '✅ Upload'}
              </button>
              <button
                onClick={() => {
                  setIsUpdatingPhoto(false)
                  setPhotoFile(null)
                  setPhotoPreview('')
                }}
                disabled={loading}
                className="flex-1 bg-gray-600 text-white py-3 px-4 rounded-lg hover:bg-gray-700 transition-colors duration-300 disabled:opacity-50"
              >
                ❌ Batal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Ubah Password - tambahan baru */}
      {isChangingPassword && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4">
            <h3 className="text-2xl font-bold text-gray-800 mb-6">🔐 Ubah Password</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password Saat Ini
                </label>
                <input
                  type="password"
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Masukkan password saat ini"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Password Baru
                </label>
                <input
                  type="password"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Masukkan password baru (minimal 6 karakter)"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Konfirmasi Password Baru
                </label>
                <input
                  type="password"
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Konfirmasi password baru"
                />
              </div>
            </div>

            <div className="flex space-x-4 mt-6">
              <button
                onClick={handleChangePassword}
                disabled={!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword || loading}
                className="flex-1 bg-purple-600 text-white py-3 px-4 rounded-lg hover:bg-purple-700 transition-colors duration-300 disabled:opacity-50"
              >
                {loading ? '⏳ Mengubah...' : '✅ Ubah Password'}
              </button>
              <button
                onClick={() => {
                  setIsChangingPassword(false)
                  setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
                }}
                disabled={loading}
                className="flex-1 bg-gray-600 text-white py-3 px-4 rounded-lg hover:bg-gray-700 transition-colors duration-300 disabled:opacity-50"
              >
                ❌ Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
