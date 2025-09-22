import { useState, useEffect } from 'react'
import Head from 'next/head'
import Link from 'next/link'

interface User {
  id: number
  name: string
  email: string
  rank: string | null
  unit: string | null
  role: string
  createdAt: string
  updatedAt: string
}

export default function NoTokenProfile() {
  const [users, setUsers] = useState<User[]>([])
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    rank: '',
    unit: ''
  })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  // Load users when component mounts
  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/profile/users')
      const data = await response.json()
      
      if (response.ok) {
        setUsers(data)
      } else {
        setError(data.error || 'Gagal memuat data user')
      }
    } catch (err) {
      setError('Gagal memuat data user')
      console.error('Error fetching users:', err)
    }
  }

  const handleUserSelect = (user: User) => {
    setSelectedUser(user)
    setFormData({
      name: user.name,
      rank: user.rank || '',
      unit: user.unit || ''
    })
    setMessage('')
    setError('')
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!selectedUser) {
      setError('Pilih user terlebih dahulu')
      return
    }

    if (!formData.name.trim()) {
      setError('Nama harus diisi')
      return
    }

    setLoading(true)
    setMessage('')
    setError('')

    try {
      const response = await fetch('/api/profile/simple-update', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId: selectedUser.id,
          name: formData.name,
          rank: formData.rank,
          unit: formData.unit
        })
      })

      const data = await response.json()

      if (response.ok) {
        setMessage('Profil berhasil diperbarui!')
        
        // Update selected user data
        setSelectedUser(data.user)
        
        // Refresh users list
        fetchUsers()
        
        // Clear form after success
        setTimeout(() => {
          setMessage('')
        }, 3000)
      } else {
        setError(data.error || 'Gagal memperbarui profil')
      }
    } catch (err) {
      setError('Gagal memperbarui profil')
      console.error('Error updating profile:', err)
    } finally {
      setLoading(false)
    }
  }

  const testDatabase = async () => {
    try {
      const response = await fetch('/api/test/database')
      const data = await response.json()
      
      if (response.ok) {
        setMessage('Database terhubung! Total users: ' + data.userCount)
      } else {
        setError('Database error: ' + data.error)
      }
    } catch (err) {
      setError('Gagal menghubungi database')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>Update Profil Tanpa Token - Cyber Security Awareness</title>
      </Head>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">
            Update Profil Tanpa Token
          </h1>

          {/* Test Database Button */}
          <div className="mb-6">
            <button
              onClick={testDatabase}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Test Database Connection
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Users List */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Pilih User</h2>
              <div className="max-h-96 overflow-y-auto">
                {users.map((user) => (
                  <div
                    key={user.id}
                    onClick={() => handleUserSelect(user)}
                    className={`p-3 border rounded-lg cursor-pointer mb-2 transition-colors ${
                      selectedUser?.id === user.id
                        ? 'bg-blue-50 border-blue-500'
                        : 'hover:bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div className="font-semibold">{user.name}</div>
                    <div className="text-sm text-gray-600">{user.email}</div>
                    <div className="text-sm text-gray-500">
                      {user.rank && `${user.rank} - `}{user.unit || 'No unit'}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Update Form */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Update Profil</h2>
              
              {selectedUser && (
                <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                  <div className="text-sm text-blue-800">
                    <strong>User terpilih:</strong> {selectedUser.name} ({selectedUser.email})
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                    Nama *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                    disabled={!selectedUser}
                  />
                </div>

                <div>
                  <label htmlFor="rank" className="block text-sm font-medium text-gray-700 mb-1">
                    Pangkat
                  </label>
                  <input
                    type="text"
                    id="rank"
                    name="rank"
                    value={formData.rank}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    disabled={!selectedUser}
                  />
                </div>

                <div>
                  <label htmlFor="unit" className="block text-sm font-medium text-gray-700 mb-1">
                    Unit
                  </label>
                  <input
                    type="text"
                    id="unit"
                    name="unit"
                    value={formData.unit}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    disabled={!selectedUser}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || !selectedUser}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {loading ? 'Memperbarui...' : 'Update Profil'}
                </button>
              </form>

              {/* Success Message */}
              {message && (
                <div className="mt-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded">
                  {message}
                </div>
              )}

              {/* Error Message */}
              {error && (
                <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                  {error}
                </div>
              )}
            </div>
          </div>

          {/* Back to Dashboard */}
          <div className="mt-8 text-center">
            <Link
              href="/dashboard"
              className="inline-block bg-gray-600 text-white px-6 py-2 rounded hover:bg-gray-700"
            >
              Kembali ke Dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
