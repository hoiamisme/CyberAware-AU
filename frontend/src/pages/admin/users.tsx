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
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddUser, setShowAddUser] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    admins: 0,
    pending: 0
  });

  // Form data for adding new user
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    rank: '',
    unit: '',
    role: 'user'
  });
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [passwordValid, setPasswordValid] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showErrorPopup, setShowErrorPopup] = useState(false);
  const [errorField, setErrorField] = useState('');

  // Form data for editing user
  const [editFormData, setEditFormData] = useState({
    name: '',
    email: '',
    role: 'user',
    rank: '',
    unit: ''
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
    if (!authLoading && (!isAuthenticated || user?.role !== 'admin')) {
      router.push('/dashboard');
    } else if (isAuthenticated && user?.role === 'admin') {
      fetchUsers()
    }
  }, [isAuthenticated, user, router, authLoading]);

  // Handle form input changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Calculate password strength when password changes
    if (name === 'password') {
      handlePasswordStrengthChange(value);
    }
  };

  // Handle password strength calculation
  const handlePasswordStrengthChange = (password: string) => {
    let strength = 0;
    const requirements = {
      length: password.length >= 8,
      lowercase: /[a-z]/.test(password),
      uppercase: /[A-Z]/.test(password),
      number: /[0-9]/.test(password),
      symbol: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    };

    if (requirements.length) strength += 1;
    if (requirements.lowercase) strength += 1;
    if (requirements.uppercase) strength += 1;
    if (requirements.number) strength += 1;
    if (requirements.symbol) strength += 1;

    const isValid = Object.values(requirements).every(req => req);
    
    setPasswordStrength(strength);
    setPasswordValid(isValid);
  };

  // Validate form
  const validateForm = () => {
    if (!formData.name.trim()) {
      setError('Nama lengkap harus diisi');
      return false;
    }
    if (!formData.email.trim()) {
      setError('Email harus diisi');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Format email tidak valid');
      return false;
    }
    if (!passwordValid) {
      setError('Password tidak memenuhi persyaratan keamanan');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Password dan konfirmasi password tidak sama');
      return false;
    }
    return true;
  };

  // Handle form submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setShowErrorPopup(false);
    
    if (!validateForm()) return;

    try {
      const token = localStorage.getItem('cyber_token');
      const response = await fetch('/api/admin/users', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          rank: formData.rank,
          unit: formData.unit,
          role: formData.role
        })
      });

      if (response.ok) {
        setShowAddUser(false);
        setFormData({
          name: '',
          email: '',
          password: '',
          confirmPassword: '',
          rank: '',
          unit: '',
          role: 'user'
        });
        fetchUsers(); // Refresh user list
      } else {
        const errorData = await response.json();
        if (errorData.field) {
          setErrorField(errorData.field);
          setShowErrorPopup(true);
        }
        setError(errorData.error || 'Gagal menambahkan user');
      }
    } catch (error) {
      setError('Terjadi kesalahan saat menambahkan user');
      console.error('Add user error:', error);
    }
  };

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

  // Handle edit user form input changes
  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({ ...prev, [name]: value }));
  };

  // Handle user edit
  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setEditFormData({
      name: user.name,
      email: user.email,
      role: user.role,
      rank: user.rank,
      unit: user.unit
    });
  };

  // Handle update user submit
  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    setIsUpdating(true);
    setError('');

    try {
      const token = localStorage.getItem('cyber_token');
      const response = await fetch('/api/admin/users', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId: selectedUser.id,
          name: editFormData.name,
          email: editFormData.email,
          role: editFormData.role,
          rank: editFormData.rank,
          unit: editFormData.unit
        })
      });

      if (response.ok) {
        const result = await response.json();
        console.log('User updated successfully:', result);
        
        // Update user in local state
        setUsers(users.map(u => 
          u.id === selectedUser.id 
            ? {
                ...u,
                name: editFormData.name,
                email: editFormData.email,
                role: editFormData.role as 'admin' | 'user',
                rank: editFormData.rank,
                unit: editFormData.unit
              }
            : u
        ));
        
        setSelectedUser(null);
        // Optionally refresh user list
        await fetchUsers();
      } else {
        const errorData = await response.json();
        console.error('Update failed:', errorData);
        setError(errorData.error || 'Gagal memperbarui user');
      }
    } catch (error) {
      console.error('Error updating user:', error);
      setError('Terjadi kesalahan saat memperbarui user');
    } finally {
      setIsUpdating(false);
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
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <h3 className="text-2xl font-bold text-white mb-4">Loading Users...</h3>
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400 mx-auto"></div>
        </div>
      </div>
    )
  }

  // Show loading spinner while auth is loading
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-400 mx-auto mb-4"></div>
          <p className="text-blue-300 text-lg">Loading...</p>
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
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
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
                <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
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
                <div className="flex justify-center mb-2">
                  <svg className="w-12 h-12 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <p className="text-4xl font-bold text-blue-400 mb-1 animate-pulse">{stats.total}</p>
                <p className="text-blue-300 text-sm uppercase tracking-wider">Total Personnel</p>
              </div>
            </div>
            
            <div className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md p-6 rounded-2xl border border-green-500/30 hover:border-green-400 transition-all duration-300 hover:shadow-2xl hover:shadow-green-500/20">
              <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10 text-center">
                <div className="flex justify-center mb-2">
                  <svg className="w-12 h-12 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-4xl font-bold text-green-400 mb-1 animate-pulse">{stats.active}</p>
                <p className="text-green-300 text-sm uppercase tracking-wider">Active Users</p>
              </div>
            </div>
            
            <div className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md p-6 rounded-2xl border border-yellow-500/30 hover:border-yellow-400 transition-all duration-300 hover:shadow-2xl hover:shadow-yellow-500/20">
              <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10 text-center">
                <div className="flex justify-center mb-2">
                  <svg className="w-12 h-12 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-4xl font-bold text-yellow-400 mb-1 animate-pulse">{users.filter(u => u.status === 'pending').length}</p>
                <p className="text-yellow-300 text-sm uppercase tracking-wider">Pending Approval</p>
              </div>
            </div>
            
            <div className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md p-6 rounded-2xl border border-purple-500/30 hover:border-purple-400 transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/20">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10 text-center">
                <div className="flex justify-center mb-2">
                  <svg className="w-12 h-12 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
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
                <div className="relative flex items-center">
                  <svg className="absolute left-6 w-5 h-5 text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input
                    type="text"
                    placeholder="Search personnel, email, rank, unit..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="relative w-full pl-14 pr-6 py-4 bg-gray-800/50 backdrop-blur-md border border-blue-500/30 rounded-2xl text-white placeholder-blue-300 focus:outline-none focus:border-blue-400 focus:shadow-2xl focus:shadow-blue-500/20 transition-all duration-300"
                  />
                </div>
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
                  <option value="all" className="bg-gray-800">All Status</option>
                  <option value="active" className="bg-gray-800">Active</option>
                  <option value="inactive" className="bg-gray-800">Inactive</option>
                  <option value="pending" className="bg-gray-800">Pending</option>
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
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          {u.role === 'admin' ? (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                          ) : (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          )}
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white mb-1 group-hover:text-blue-300 transition-colors duration-300">
                          {u.name}
                        </h3>
                        <p className="text-gray-300 text-sm mb-1">{u.email}</p>
                        <div className="flex items-center space-x-3 text-sm">
                          <span className="text-blue-400 flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                            </svg>
                            {u.rank}
                          </span>
                          <span className="text-purple-400 flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                            {u.unit}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 flex-1 lg:max-w-md">
                      <div className="text-center">
                        <div className={`inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-full border ${
                          u.status === 'active' ? 'bg-green-500/20 text-green-400 border-green-500/30' :
                          u.status === 'inactive' ? 'bg-red-500/20 text-red-400 border-red-500/30' :
                          'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
                        }`}>
                          {u.status === 'active' ? (
                            <>
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                              ACTIVE
                            </>
                          ) : u.status === 'inactive' ? (
                            <>
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                              INACTIVE
                            </>
                          ) : (
                            <>
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              PENDING
                            </>
                          )}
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
                          <option value="active" className="bg-gray-800">Active</option>
                          <option value="inactive" className="bg-gray-800">Inactive</option>
                          <option value="pending" className="bg-gray-800">Pending</option>
                        </select>
                      </div>
                      <button
                        onClick={() => handleEditUser(u)}
                        className="group relative bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-blue-500/30 inline-flex items-center gap-2"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        <span className="relative z-10">Edit</span>
                      </button>
                      <button
                        onClick={() => handleDeleteUser(u.id)}
                        className="group relative bg-gradient-to-r from-red-500 to-red-600 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-red-500/30"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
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
                  <svg className="w-20 h-20 text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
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
                  className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl font-semibold hover:from-green-600 hover:to-green-700 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-green-500/30 inline-flex items-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Tambah Personel Pertama
                </button>
              ) : (
                <button 
                  onClick={() => {setSearchTerm(''); setFilter('all')}}
                  className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl font-semibold hover:from-blue-600 hover:to-purple-600 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-blue-500/30 inline-flex items-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Reset Filters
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
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">Tambah Personel Baru</h3>
                <p className="text-gray-300">Input data personel TNI AU</p>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-blue-300 mb-2">Nama Lengkap</label>
                  <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl blur opacity-20 group-hover:opacity-30 transition-opacity duration-300"></div>
                    <input 
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="relative w-full px-4 py-3 bg-gray-800/50 backdrop-blur-md border border-blue-500/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:shadow-lg focus:shadow-blue-500/20 transition-all duration-300" 
                      placeholder="Masukkan nama lengkap..."
                      required
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-blue-300 mb-2">Email</label>
                  <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl blur opacity-20 group-hover:opacity-30 transition-opacity duration-300"></div>
                    <input 
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="relative w-full px-4 py-3 bg-gray-800/50 backdrop-blur-md border border-blue-500/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:shadow-lg focus:shadow-blue-500/20 transition-all duration-300" 
                      placeholder="email@tni.au.mil.id"
                      required
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-blue-300 mb-2">Pangkat</label>
                    <div className="relative group">
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl blur opacity-20 group-hover:opacity-30 transition-opacity duration-300"></div>
                      <select 
                        name="rank"
                        value={formData.rank}
                        onChange={handleChange}
                        className="relative w-full px-4 py-3 bg-gray-800/50 backdrop-blur-md border border-blue-500/30 rounded-xl text-white focus:outline-none focus:border-blue-400 transition-all duration-300"
                        required
                      >
                        <option value="" className="bg-gray-800">-- Pilih Pangkat --</option>
                        <option value="Prajurit" className="bg-gray-800">Prajurit</option>
                        <option value="Kopral" className="bg-gray-800">Kopral</option>
                        <option value="Sersan" className="bg-gray-800">Sersan</option>
                        <option value="Serka" className="bg-gray-800">Serka</option>
                        <option value="Serda" className="bg-gray-800">Serda</option>
                        <option value="Sertu" className="bg-gray-800">Sertu</option>
                        <option value="Lettu" className="bg-gray-800">Lettu</option>
                        <option value="Letda" className="bg-gray-800">Letda</option>
                        <option value="Kapten" className="bg-gray-800">Kapten</option>
                        <option value="Mayor" className="bg-gray-800">Mayor</option>
                        <option value="Letkol" className="bg-gray-800">Letkol</option>
                        <option value="Kolonel" className="bg-gray-800">Kolonel</option>
                        <option value="Brigjen" className="bg-gray-800">Brigjen</option>
                        <option value="Mayjen" className="bg-gray-800">Mayjen</option>
                        <option value="Letjen" className="bg-gray-800">Letjen</option>
                        <option value="Marsekal Muda" className="bg-gray-800">Marsekal Muda</option>
                        <option value="Marsekal Madya" className="bg-gray-800">Marsekal Madya</option>
                        <option value="Marsekal" className="bg-gray-800">Marsekal</option>
                      </select>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-blue-300 mb-2">Role</label>
                    <div className="relative group">
                      <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl blur opacity-20 group-hover:opacity-30 transition-opacity duration-300"></div>
                      <select 
                        name="role"
                        value={formData.role}
                        onChange={handleChange}
                        className="relative w-full px-4 py-3 bg-gray-800/50 backdrop-blur-md border border-blue-500/30 rounded-xl text-white focus:outline-none focus:border-blue-400 transition-all duration-300"
                        required
                      >
                        <option value="user" className="bg-gray-800">User</option>
                        <option value="admin" className="bg-gray-800">Admin</option>
                      </select>
                    </div>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-blue-300 mb-2">Satuan</label>
                  <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl blur opacity-20 group-hover:opacity-30 transition-opacity duration-300"></div>
                    <input 
                      type="text"
                      name="unit"
                      value={formData.unit}
                      onChange={handleChange}
                      className="relative w-full px-4 py-3 bg-gray-800/50 backdrop-blur-md border border-blue-500/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:shadow-lg focus:shadow-blue-500/20 transition-all duration-300" 
                      placeholder="Skuadron / Wing / Unit..."
                      required
                    />
                  </div>
                </div>

                {/* Password Section */}
                <div>
                  <label className="block text-sm font-medium text-blue-300 mb-2">Password</label>
                  <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl blur opacity-20 group-hover:opacity-30 transition-opacity duration-300"></div>
                    <input 
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      className="relative w-full px-4 py-3 pr-12 bg-gray-800/50 backdrop-blur-md border border-blue-500/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:shadow-lg focus:shadow-blue-500/20 transition-all duration-300" 
                      placeholder="Buat password yang kuat..."
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-blue-400 transition-colors duration-200"
                    >
                      {showPassword ? '🙈' : '👁️'}
                    </button>
                  </div>
                  
                  {/* Password Strength */}
                  {formData.password && (
                    <div className="mt-3 space-y-3">
                      {/* Strength Bar */}
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium text-blue-300">Kekuatan Password</span>
                          <span className={`text-sm font-bold ${
                            passwordStrength <= 2 ? 'text-red-400' :
                            passwordStrength <= 3 ? 'text-yellow-400' :
                            passwordStrength <= 4 ? 'text-blue-400' : 'text-green-400'
                          }`}>
                            {passwordStrength <= 2 ? 'Lemah' :
                             passwordStrength <= 3 ? 'Sedang' :
                             passwordStrength <= 4 ? 'Kuat' : 'Sangat Kuat'}
                          </span>
                        </div>
                        
                        <div className="w-full bg-gray-700 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full transition-all duration-300 ${
                              passwordStrength <= 2 ? 'bg-red-500' :
                              passwordStrength <= 3 ? 'bg-yellow-500' :
                              passwordStrength <= 4 ? 'bg-blue-500' : 'bg-green-500'
                            }`}
                            style={{ width: `${(passwordStrength / 5) * 100}%` }}
                          ></div>
                        </div>
                      </div>

                      {/* Password Status */}
                      {formData.password.length > 0 && (
                        <div className={`text-sm font-medium ${passwordValid ? 'text-green-400' : 'text-red-400'}`}>
                          {passwordValid 
                            ? '✅ Password memenuhi persyaratan keamanan!'
                            : '❌ Password belum memenuhi persyaratan keamanan.'
                          }
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-blue-300 mb-2">Konfirmasi Password</label>
                  <div className="relative group">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl blur opacity-20 group-hover:opacity-30 transition-opacity duration-300"></div>
                    <input 
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className="relative w-full px-4 py-3 pr-12 bg-gray-800/50 backdrop-blur-md border border-blue-500/30 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-400 focus:shadow-lg focus:shadow-blue-500/20 transition-all duration-300" 
                      placeholder="Ulangi password..."
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-blue-400 transition-colors duration-200"
                    >
                      {showConfirmPassword ? '🙈' : '👁️'}
                    </button>
                  </div>
                  
                  {/* Password Match Indicator */}
                  {formData.confirmPassword && (
                    <p className={`text-sm mt-2 ${formData.password === formData.confirmPassword ? 'text-green-400' : 'text-red-400'}`}>
                      {formData.password === formData.confirmPassword ? '✅ Password cocok' : '❌ Password tidak cocok'}
                    </p>
                  )}
                </div>
                
                <div className="flex space-x-4 pt-6">
                  <button 
                    type="submit"
                    disabled={!passwordValid || formData.password !== formData.confirmPassword}
                    className={`flex-1 group relative py-3 rounded-xl font-semibold transition-all duration-300 hover:scale-105 ${
                      passwordValid && formData.password === formData.confirmPassword
                        ? 'bg-gradient-to-r from-green-500 to-green-600 text-white hover:shadow-lg hover:shadow-green-500/30'
                        : 'bg-gray-600 text-gray-300 cursor-not-allowed'
                    }`}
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
              
              <form onSubmit={handleUpdateUser} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-2">Nama Lengkap</label>
                  <div className="relative group">
                    <input 
                      type="text"
                      name="name"
                      value={editFormData.name}
                      onChange={handleEditChange}
                      className="relative w-full px-4 py-3 bg-gray-800/50 backdrop-blur-md border border-purple-500/30 rounded-xl text-white focus:outline-none focus:border-purple-400 focus:shadow-lg focus:shadow-purple-500/20 transition-all duration-300"
                      required
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-2">Email</label>
                  <div className="relative group">
                    <input 
                      type="email"
                      name="email"
                      value={editFormData.email}
                      onChange={handleEditChange}
                      className="relative w-full px-4 py-3 bg-gray-800/50 backdrop-blur-md border border-purple-500/30 rounded-xl text-white focus:outline-none focus:border-purple-400 focus:shadow-lg focus:shadow-purple-500/20 transition-all duration-300"
                      required
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-purple-300 mb-2">Pangkat</label>
                    <select 
                      name="rank"
                      value={editFormData.rank}
                      onChange={handleEditChange}
                      className="w-full px-4 py-3 bg-gray-800/50 backdrop-blur-md border border-purple-500/30 rounded-xl text-white focus:outline-none focus:border-purple-400 transition-all duration-300"
                      required
                    >
                      <option value="" className="bg-gray-800">-- Pilih Pangkat --</option>
                      <option value="Prajurit" className="bg-gray-800">Prajurit</option>
                      <option value="Kopral" className="bg-gray-800">Kopral</option>
                      <option value="Sersan" className="bg-gray-800">Sersan</option>
                      <option value="Serka" className="bg-gray-800">Serka</option>
                      <option value="Serda" className="bg-gray-800">Serda</option>
                      <option value="Sertu" className="bg-gray-800">Sertu</option>
                      <option value="Lettu" className="bg-gray-800">Lettu</option>
                      <option value="Letda" className="bg-gray-800">Letda</option>
                      <option value="Kapten" className="bg-gray-800">Kapten</option>
                      <option value="Mayor" className="bg-gray-800">Mayor</option>
                      <option value="Letkol" className="bg-gray-800">Letkol</option>
                      <option value="Kolonel" className="bg-gray-800">Kolonel</option>
                      <option value="Brigjen" className="bg-gray-800">Brigjen</option>
                      <option value="Mayjen" className="bg-gray-800">Mayjen</option>
                      <option value="Letjen" className="bg-gray-800">Letjen</option>
                      <option value="Marsekal Muda" className="bg-gray-800">Marsekal Muda</option>
                      <option value="Marsekal Madya" className="bg-gray-800">Marsekal Madya</option>
                      <option value="Marsekal" className="bg-gray-800">Marsekal</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-purple-300 mb-2">Role</label>
                    <select 
                      name="role"
                      value={editFormData.role}
                      onChange={handleEditChange}
                      className="w-full px-4 py-3 bg-gray-800/50 backdrop-blur-md border border-purple-500/30 rounded-xl text-white focus:outline-none focus:border-purple-400 transition-all duration-300"
                      required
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
                    name="unit"
                    value={editFormData.unit}
                    onChange={handleEditChange}
                    className="w-full px-4 py-3 bg-gray-800/50 backdrop-blur-md border border-purple-500/30 rounded-xl text-white focus:outline-none focus:border-purple-400 focus:shadow-lg focus:shadow-purple-500/20 transition-all duration-300"
                    placeholder="Skuadron / Wing / Unit..."
                    required
                  />
                </div>

                {error && (
                  <div className="p-3 bg-red-500/20 border border-red-500/30 rounded-xl text-red-300 text-sm">
                    {error}
                  </div>
                )}
                
                <div className="flex space-x-4 pt-6">
                  <button 
                    type="submit"
                    disabled={isUpdating}
                    className="flex-1 bg-gradient-to-r from-purple-500 to-purple-600 text-white py-3 rounded-xl font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-purple-500/30 disabled:opacity-50"
                  >
                    {isUpdating ? '💾 Menyimpan...' : '💾 Update'}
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

      {/* Error Popup */}
      {showErrorPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="relative bg-gradient-to-br from-red-900/90 to-red-800/90 backdrop-blur-md rounded-2xl border border-red-500/30 p-8 max-w-md w-full mx-4 shadow-2xl shadow-red-500/20">
            {/* Modal Glow Effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-red-600/10 rounded-2xl"></div>
            
            <div className="relative z-10 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r from-red-500 to-red-600 mb-4 shadow-lg shadow-red-500/30">
                <span className="text-2xl">⚠️</span>
              </div>
              
              <h3 className="text-2xl font-bold text-white mb-2">Data Sudah Terdaftar</h3>
              <p className="text-red-100 mb-6 leading-relaxed">
                {errorField === 'name' && 'Nama yang Anda masukkan sudah terdaftar dalam sistem.'}
                {errorField === 'email' && 'Email yang Anda masukkan sudah terdaftar dalam sistem.'}
                {errorField === 'password' && 'Password yang Anda masukkan sudah digunakan oleh user lain.'}
                <br />
                <span className="text-red-300 font-semibold">Silakan gunakan data yang berbeda.</span>
              </p>
              
              <button
                onClick={() => {
                  setShowErrorPopup(false)
                  setErrorField('')
                  setError('')
                }}
                className="group relative bg-gradient-to-r from-red-500 to-red-600 text-white py-3 px-8 rounded-xl font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-red-500/30"
              >
                <span className="relative z-10">Tutup</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
