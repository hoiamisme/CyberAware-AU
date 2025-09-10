// src/pages/admin/users.tsx
import { useState, useEffect } from 'react';
import Header from '../../components/MainHeader';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/router';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  rank: string;
  unit: string;
  status: 'active' | 'inactive' | 'pending';
  lastLogin: string;
  joinDate: string;
  coursesCompleted: number;
}

export default function AdminUsers() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddUser, setShowAddUser] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    admins: 0,
    pending: 0
  });

  // Fetch users data from API
  const fetchUsers = async () => {
    try {
      setIsLoading(true)
      const token = localStorage.getItem('cyber_token')
      
      const response = await fetch('/api/admin/users', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.ok) {
        const data = await response.json()
        setUsers(data.users || [])
        setStats({
          total: data.total || 0,
          active: data.active || 0,
          admins: data.admins || 0,
          pending: 0 // Will be calculated from status
        })
      } else {
        console.error('Failed to fetch users')
        setError('Failed to load users data')
        // Set empty state
        setUsers([])
        setStats({ total: 0, active: 0, admins: 0, pending: 0 })
      }
    } catch (error) {
      console.error('Error fetching users:', error)
      setError('Error loading users')
      setUsers([])
      setStats({ total: 0, active: 0, admins: 0, pending: 0 })
    } finally {
      setIsLoading(false)
    }
  }

  // Redirect if not admin
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      router.push('/dashboard');
    } else {
      fetchUsers()
    }
  }, [isAuthenticated, user, router]);

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         u.rank.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'all' || u.status === filter;
    return matchesSearch && matchesFilter;
  });

  const handleStatusChange = async (userId: string, newStatus: 'active' | 'inactive' | 'pending') => {
    try {
      // For now, just update locally since we don't have a status field in the database yet
      setUsers(users.map(u => u.id === userId ? { ...u, status: newStatus } : u));
      
      // TODO: Add API call to update user status in database
      // const token = localStorage.getItem('cyber_token')
      // await fetch('/api/admin/users', {
      //   method: 'PUT',
      //   headers: {
      //     'Authorization': `Bearer ${token}`,
      //     'Content-Type': 'application/json'
      //   },
      //   body: JSON.stringify({ userId, status: newStatus })
      // })
    } catch (error) {
      console.error('Error updating user status:', error)
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus user ini?')) {
      try {
        const token = localStorage.getItem('cyber_token')
        
        const response = await fetch('/api/admin/users', {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ userId })
        })

        if (response.ok) {
          setUsers(users.filter(u => u.id !== userId));
          // Update stats
          setStats(prev => ({
            ...prev,
            total: prev.total - 1
          }))
        } else {
          const data = await response.json()
          alert(`Error: ${data.error}`)
        }
      } catch (error) {
        console.error('Error deleting user:', error)
        alert('Error deleting user')
      }
    }
  };

  if (!isAuthenticated || user?.role !== 'admin') {
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 mb-6 shadow-2xl shadow-blue-500/50 animate-pulse">
            <span className="text-3xl">👥</span>
          </div>
          <h3 className="text-2xl font-bold text-white mb-4">Loading Users...</h3>
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400 mx-auto"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 opacity-20 -z-10">
        <div className="absolute top-20 left-32 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
        <div className="absolute top-48 right-20 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-2000"></div>
        <div className="absolute -bottom-32 left-48 w-96 h-96 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-4000"></div>
      </div>
      
      <Header />
      
      {/* Futuristic Page Header */}
      <section className="relative pt-24 pb-12">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 mb-6 shadow-2xl shadow-blue-500/50 animate-pulse">
              <span className="text-3xl">👥</span>
            </div>
            <h1 className="text-6xl font-extrabold mb-4 bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent animate-pulse">
              USER MANAGEMENT
            </h1>
            <p className="text-xl text-blue-300 font-light tracking-wide">
              Personnel Command Center • TNI AU Digital Workforce
            </p>
            <div className="w-32 h-1 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto mt-4 rounded-full"></div>
          </div>
          
          <div className="flex items-center justify-center">
            <button
              onClick={() => setShowAddUser(true)}
              className="group relative px-8 py-4 bg-gradient-to-r from-green-500 to-green-600 rounded-2xl font-bold text-white transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-green-500/50 border border-green-400/30"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-green-600 to-green-700 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <span className="relative z-10 flex items-center">
                <span className="mr-3 text-xl">➕</span>
                TAMBAH PERSONEL BARU
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Stats Grid */}
      <section className="py-8 relative z-10">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <div className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md p-6 rounded-2xl border border-blue-500/30 hover:border-blue-400 transition-all duration-300 hover:shadow-2xl hover:shadow-blue-500/20">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10 text-center">
                <div className="text-4xl mb-2">👥</div>
                <p className="text-4xl font-bold text-blue-400 mb-1 animate-pulse">{stats.total}</p>
                <p className="text-blue-300 text-sm uppercase tracking-wider">Total Personnel</p>
              </div>
            </div>
            
            <div className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md p-6 rounded-2xl border border-green-500/30 hover:border-green-400 transition-all duration-300 hover:shadow-2xl hover:shadow-green-500/20">
              <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10 text-center">
                <div className="text-4xl mb-2">✅</div>
                <p className="text-4xl font-bold text-green-400 mb-1 animate-pulse">{stats.active}</p>
                <p className="text-green-300 text-sm uppercase tracking-wider">Active Users</p>
              </div>
            </div>
            
            <div className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md p-6 rounded-2xl border border-yellow-500/30 hover:border-yellow-400 transition-all duration-300 hover:shadow-2xl hover:shadow-yellow-500/20">
              <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10 text-center">
                <div className="text-4xl mb-2">⏳</div>
                <p className="text-4xl font-bold text-yellow-400 mb-1 animate-pulse">{users.filter(u => u.status === 'pending').length}</p>
                <p className="text-yellow-300 text-sm uppercase tracking-wider">Pending Approval</p>
              </div>
            </div>
            
            <div className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md p-6 rounded-2xl border border-purple-500/30 hover:border-purple-400 transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/20">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10 text-center">
                <div className="text-4xl mb-2">👑</div>
                <p className="text-4xl font-bold text-purple-400 mb-1 animate-pulse">{stats.admins}</p>
                <p className="text-purple-300 text-sm uppercase tracking-wider">Administrators</p>
              </div>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-6 lg:space-y-0 lg:space-x-6 mb-8">
            <div className="flex-1 max-w-2xl">
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl blur opacity-30 group-hover:opacity-50 transition-opacity duration-300"></div>
                <input
                  type="text"
                  placeholder="🔍 Search personnel, email, rank, unit..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="relative w-full px-6 py-4 bg-gray-800/50 backdrop-blur-md border border-blue-500/30 rounded-2xl text-white placeholder-blue-300 focus:outline-none focus:border-blue-400 focus:shadow-2xl focus:shadow-blue-500/20 transition-all duration-300"
                />
              </div>
            </div>
            <div className="flex space-x-4">
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl blur opacity-30 group-hover:opacity-50 transition-opacity duration-300"></div>
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="relative px-6 py-4 bg-gray-800/50 backdrop-blur-md border border-purple-500/30 rounded-xl text-white focus:outline-none focus:border-purple-400 focus:shadow-2xl focus:shadow-purple-500/20 transition-all duration-300"
                >
                  <option value="all" className="bg-gray-800">🎯 All Status</option>
                  <option value="active" className="bg-gray-800">✅ Active</option>
                  <option value="inactive" className="bg-gray-800">❌ Inactive</option>
                  <option value="pending" className="bg-gray-800">⏳ Pending</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Users Grid */}
      <section className="py-8 relative z-10">
        <div className="container mx-auto px-4">
          <div className="grid gap-6">
            {filteredUsers.map((u, index) => (
              <div 
                key={u.id} 
                className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md rounded-2xl border border-gray-600/30 hover:border-blue-400/50 transition-all duration-300 overflow-hidden hover:shadow-2xl hover:shadow-blue-500/20"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                {/* Status Indicator */}
                <div className={`h-1 ${
                  u.status === 'active' ? 'bg-gradient-to-r from-green-400 to-cyan-400' :
                  u.status === 'inactive' ? 'bg-gradient-to-r from-red-400 to-pink-400' :
                  'bg-gradient-to-r from-yellow-400 to-orange-400'
                } shadow-lg`}></div>
                
                {/* Hover Glow Effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                
                <div className="relative z-10 p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
                    {/* User Info */}
                    <div className="flex items-center space-x-4">
                      <div className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold ${
                        u.role === 'admin' 
                          ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/30' 
                          : 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/30'
                      }`}>
                        {u.role === 'admin' ? '👑' : '👤'}
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white mb-1 group-hover:text-blue-300 transition-colors duration-300">
                          {u.name}
                        </h3>
                        <p className="text-gray-300 text-sm mb-1">{u.email}</p>
                        <div className="flex items-center space-x-3 text-sm">
                          <span className="text-blue-400">🎖️ {u.rank}</span>
                          <span className="text-purple-400">🏢 {u.unit}</span>
                        </div>
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 flex-1 lg:max-w-md">
                      <div className="text-center">
                        <div className={`inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full border ${
                          u.status === 'active' ? 'bg-green-500/20 text-green-400 border-green-500/30' :
                          u.status === 'inactive' ? 'bg-red-500/20 text-red-400 border-red-500/30' :
                          'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
                        }`}>
                          {u.status === 'active' ? '✅ ACTIVE' : 
                           u.status === 'inactive' ? '❌ INACTIVE' : '⏳ PENDING'}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-cyan-400 text-lg font-bold">{u.coursesCompleted}</div>
                        <div className="text-gray-400 text-xs">Courses</div>
                      </div>
                      <div className="text-center">
                        <div className="text-purple-400 text-sm font-semibold">
                          {u.lastLogin === '-' ? 'Never' : new Date(u.lastLogin).toLocaleDateString('id-ID')}
                        </div>
                        <div className="text-gray-400 text-xs">Last Login</div>
                      </div>
                      <div className="text-center">
                        <div className="text-pink-400 text-sm font-semibold">
                          {new Date(u.joinDate).toLocaleDateString('id-ID')}
                        </div>
                        <div className="text-gray-400 text-xs">Joined</div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center space-x-3">
                      <div className="relative group">
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl blur opacity-30 group-hover:opacity-50 transition-opacity duration-300"></div>
                        <select
                          value={u.status}
                          onChange={(e) => handleStatusChange(u.id, e.target.value as any)}
                          className="relative px-4 py-2 bg-gray-800/50 backdrop-blur-md border border-blue-500/30 rounded-xl text-white text-sm focus:outline-none focus:border-blue-400 transition-all duration-300"
                        >
                          <option value="active" className="bg-gray-800">✅ Active</option>
                          <option value="inactive" className="bg-gray-800">❌ Inactive</option>
                          <option value="pending" className="bg-gray-800">⏳ Pending</option>
                        </select>
                      </div>
                      <button
                        onClick={() => setSelectedUser(u)}
                        className="group relative bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-blue-500/30"
                      >
                        <span className="relative z-10">✏️ Edit</span>
                      </button>
                      <button
                        onClick={() => handleDeleteUser(u.id)}
                        className="group relative bg-gradient-to-r from-red-500 to-red-600 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-red-500/30"
                      >
                        <span className="relative z-10">🗑️</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredUsers.length === 0 && !isLoading && (
            <div className="text-center py-20">
              <div className="relative mx-auto w-32 h-32 mb-8">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full animate-pulse opacity-30"></div>
                <div className="relative z-10 flex items-center justify-center w-full h-full">
                  <span className="text-6xl">👥</span>
                </div>
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">
                {users.length === 0 ? 'Belum Ada Personel Terdaftar' : 'No Personnel Found'}
              </h3>
              <p className="text-blue-300 mb-6">
                {users.length === 0 
                  ? 'Sistem siap menerima registrasi personel TNI AU baru'
                  : 'Try adjusting your search filters or keywords'
                }
              </p>
              {users.length === 0 ? (
                <button 
                  onClick={() => setShowAddUser(true)}
                  className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl font-semibold hover:from-green-600 hover:to-green-700 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-green-500/30"
                >
                  ➕ Tambah Personel Pertama
                </button>
              ) : (
                <button 
                  onClick={() => {setSearchTerm(''); setFilter('all')}}
                  className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl font-semibold hover:from-blue-600 hover:to-purple-600 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-blue-500/30"
                >
                  🔄 Reset Filters
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Add User Modal */}
      {showAddUser && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="relative bg-gradient-to-br from-gray-800/90 to-gray-900/90 backdrop-blur-md rounded-2xl border border-blue-500/30 p-8 max-w-md w-full shadow-2xl shadow-blue-500/20">
            {/* Modal Glow Effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-2xl"></div>
            
            <div className="relative z-10">
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r from-green-500 to-green-600 mb-4 shadow-lg shadow-green-500/30">
                  <span className="text-2xl">➕</span>
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">Tambah Personel Baru</h3>
                <p className="text-gray-300">Input data personel TNI AU</p>
              </div>
              
              <form className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-blue-300 mb-2">Nama Lengkap</label>
                  <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl blur opacity-20 group-hover:opacity-30 transition-opacity duration-300"></div>
                    <input 
                      type="text" 
                      className="relative w-full px-4 py-3 bg-gray-800/50 backdrop-blur-md border border-blue-500/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:shadow-lg focus:shadow-blue-500/20 transition-all duration-300" 
                      placeholder="Masukkan nama lengkap..."
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-blue-300 mb-2">Email</label>
                  <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl blur opacity-20 group-hover:opacity-30 transition-opacity duration-300"></div>
                    <input 
                      type="email" 
                      className="relative w-full px-4 py-3 bg-gray-800/50 backdrop-blur-md border border-blue-500/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:shadow-lg focus:shadow-blue-500/20 transition-all duration-300" 
                      placeholder="email@tni.au.mil.id"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-blue-300 mb-2">Pangkat</label>
                    <div className="relative group">
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl blur opacity-20 group-hover:opacity-30 transition-opacity duration-300"></div>
                      <select className="relative w-full px-4 py-3 bg-gray-800/50 backdrop-blur-md border border-blue-500/30 rounded-xl text-white focus:outline-none focus:border-blue-400 transition-all duration-300">
                        <option className="bg-gray-800">Letnan</option>
                        <option className="bg-gray-800">Kapten</option>
                        <option className="bg-gray-800">Mayor</option>
                        <option className="bg-gray-800">Kolonel</option>
                      </select>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-blue-300 mb-2">Role</label>
                    <div className="relative group">
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl blur opacity-20 group-hover:opacity-30 transition-opacity duration-300"></div>
                      <select className="relative w-full px-4 py-3 bg-gray-800/50 backdrop-blur-md border border-blue-500/30 rounded-xl text-white focus:outline-none focus:border-blue-400 transition-all duration-300">
                        <option value="user" className="bg-gray-800">👤 User</option>
                        <option value="admin" className="bg-gray-800">👑 Admin</option>
                      </select>
                    </div>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-blue-300 mb-2">Unit</label>
                  <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl blur opacity-20 group-hover:opacity-30 transition-opacity duration-300"></div>
                    <input 
                      type="text" 
                      className="relative w-full px-4 py-3 bg-gray-800/50 backdrop-blur-md border border-blue-500/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:shadow-lg focus:shadow-blue-500/20 transition-all duration-300" 
                      placeholder="Skuadron / Wing / Unit..."
                    />
                  </div>
                </div>
                
                <div className="flex space-x-4 pt-6">
                  <button 
                    type="submit" 
                    className="flex-1 group relative bg-gradient-to-r from-green-500 to-green-600 text-white py-3 rounded-xl font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-green-500/30"
                  >
                    <span className="relative z-10">✅ Tambah Personel</span>
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setShowAddUser(false)}
                    className="flex-1 group relative bg-gradient-to-r from-gray-600 to-gray-700 text-white py-3 rounded-xl font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-gray-500/30"
                  >
                    <span className="relative z-10">❌ Batal</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="relative bg-gradient-to-br from-gray-800/90 to-gray-900/90 backdrop-blur-md rounded-2xl border border-purple-500/30 p-8 max-w-md w-full shadow-2xl shadow-purple-500/20">
            {/* Modal Glow Effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-2xl"></div>
            
            <div className="relative z-10">
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 mb-4 shadow-lg shadow-purple-500/30">
                  <span className="text-2xl">✏️</span>
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">Edit Personel</h3>
                <p className="text-gray-300">Update data {selectedUser.name}</p>
              </div>
              
              <form className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-2">Nama Lengkap</label>
                  <div className="relative group">
                    <input 
                      type="text" 
                      defaultValue={selectedUser.name}
                      className="relative w-full px-4 py-3 bg-gray-800/50 backdrop-blur-md border border-purple-500/30 rounded-xl text-white focus:outline-none focus:border-purple-400 focus:shadow-lg focus:shadow-purple-500/20 transition-all duration-300" 
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-2">Email</label>
                  <div className="relative group">
                    <input 
                      type="email" 
                      defaultValue={selectedUser.email}
                      className="relative w-full px-4 py-3 bg-gray-800/50 backdrop-blur-md border border-purple-500/30 rounded-xl text-white focus:outline-none focus:border-purple-400 focus:shadow-lg focus:shadow-purple-500/20 transition-all duration-300" 
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-purple-300 mb-2">Pangkat</label>
                    <select 
                      defaultValue={selectedUser.rank}
                      className="w-full px-4 py-3 bg-gray-800/50 backdrop-blur-md border border-purple-500/30 rounded-xl text-white focus:outline-none focus:border-purple-400 transition-all duration-300"
                    >
                      <option className="bg-gray-800">Letnan</option>
                      <option className="bg-gray-800">Kapten</option>
                      <option className="bg-gray-800">Mayor</option>
                      <option className="bg-gray-800">Kolonel</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-purple-300 mb-2">Role</label>
                    <select 
                      defaultValue={selectedUser.role}
                      className="w-full px-4 py-3 bg-gray-800/50 backdrop-blur-md border border-purple-500/30 rounded-xl text-white focus:outline-none focus:border-purple-400 transition-all duration-300"
                    >
                      <option value="user" className="bg-gray-800">👤 User</option>
                      <option value="admin" className="bg-gray-800">👑 Admin</option>
                    </select>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-2">Unit</label>
                  <input 
                    type="text" 
                    defaultValue={selectedUser.unit}
                    className="w-full px-4 py-3 bg-gray-800/50 backdrop-blur-md border border-purple-500/30 rounded-xl text-white focus:outline-none focus:border-purple-400 focus:shadow-lg focus:shadow-purple-500/20 transition-all duration-300" 
                  />
                </div>
                
                <div className="flex space-x-4 pt-6">
                  <button 
                    type="submit" 
                    className="flex-1 bg-gradient-to-r from-purple-500 to-purple-600 text-white py-3 rounded-xl font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-purple-500/30"
                  >
                    💾 Update
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setSelectedUser(null)}
                    className="flex-1 bg-gradient-to-r from-gray-600 to-gray-700 text-white py-3 rounded-xl font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-gray-500/30"
                  >
                    ❌ Batal
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
