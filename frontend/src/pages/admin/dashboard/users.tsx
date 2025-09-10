// src/pages/admin/dashboard/users.tsx
import { useState, useEffect } from 'react';
import MainHeader from '../../../components/MainHeader';
import { useAuth } from '../../../contexts/AuthContext';
import { useRouter } from 'next/router';
import Link from 'next/link';

interface User {
  id: number;
  name: string;
  email: string;
  rank: string;
  unit: string;
  role: string;
  joinDate: string;
  lastLogin: string;
  status: 'active' | 'inactive' | 'pending';
  coursesCompleted: number;
  totalCourses: number;
}

export default function AdminUsersDetail() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  
  const [users, setUsers] = useState<User[]>([
    {
      id: 1,
      name: "Letnan Budi Santoso",
      email: "budi.santoso@tni-au.mil.id",
      rank: "Letnan",
      unit: "Skadron 11",
      role: "user",
      joinDate: "2024-12-15",
      lastLogin: "2025-09-03",
      status: "active",
      coursesCompleted: 3,
      totalCourses: 5
    },
    {
      id: 2,
      name: "Mayor Ahmad Rahman",
      email: "ahmad.rahman@tni-au.mil.id",
      rank: "Mayor",
      unit: "Skadron 14",
      role: "user",
      joinDate: "2024-11-20",
      lastLogin: "2025-09-02",
      status: "active",
      coursesCompleted: 5,
      totalCourses: 5
    },
    {
      id: 3,
      name: "Kapten Sari Dewi",
      email: "sari.dewi@tni-au.mil.id",
      rank: "Kapten",
      unit: "Skadron 12",
      role: "user",
      joinDate: "2025-01-10",
      lastLogin: "2025-09-03",
      status: "active",
      coursesCompleted: 2,
      totalCourses: 4
    },
    {
      id: 4,
      name: "Letda Andi Wijaya",
      email: "andi.wijaya@tni-au.mil.id",
      rank: "Letda",
      unit: "Skadron 15",
      role: "user",
      joinDate: "2025-02-01",
      lastLogin: "2025-08-30",
      status: "inactive",
      coursesCompleted: 1,
      totalCourses: 3
    },
    {
      id: 5,
      name: "Kolonel Hendra Kusuma",
      email: "hendra.kusuma@tni-au.mil.id",
      rank: "Kolonel",
      unit: "Komando",
      role: "admin",
      joinDate: "2024-10-01",
      lastLogin: "2025-09-03",
      status: "active",
      coursesCompleted: 8,
      totalCourses: 10
    },
    {
      id: 6,
      name: "Letnan Siti Nurhaliza",
      email: "siti.nurhaliza@tni-au.mil.id",
      rank: "Letnan",
      unit: "Skadron 13",
      role: "user",
      joinDate: "2025-01-15",
      lastLogin: "2025-09-01",
      status: "pending",
      coursesCompleted: 0,
      totalCourses: 0
    }
  ]);

  const [stats, setStats] = useState({
    totalUsers: 156,
    activeUsers: 142,
    inactiveUsers: 8,
    pendingUsers: 6,
    newThisMonth: 12
  });

  // Redirect if not admin
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      router.push('/dashboard');
    }
  }, [isAuthenticated, user, router]);

  if (!isAuthenticated || user?.role !== 'admin') {
    return null;
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'inactive': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'pending': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getRoleColor = (role: string) => {
    return role === 'admin' ? 'bg-purple-500/20 text-purple-400 border-purple-500/30' : 'bg-blue-500/20 text-blue-400 border-blue-500/30';
  };

  return (
    <>
      <MainHeader />
      
      <section className="relative min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 text-white overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-4 h-4 bg-blue-400 rounded-full animate-ping opacity-70"></div>
          <div className="absolute top-40 right-32 w-6 h-6 bg-cyan-400 rounded-full animate-pulse opacity-50"></div>
          <div className="absolute bottom-40 left-16 w-3 h-3 bg-indigo-400 rounded-full animate-bounce opacity-60"></div>
        </div>
        
        <div className="container mx-auto px-6 pt-32 pb-16 relative z-10">
          {/* Header */}
          <div className="mb-12">
            <div className="flex items-center justify-between mb-8">
              <div>
                <Link href="/admin/dashboard" className="inline-flex items-center text-blue-400 hover:text-blue-300 transition-colors mb-4">
                  <span className="mr-2">←</span>
                  Back to Dashboard
                </Link>
                <h1 className="text-5xl font-black bg-gradient-to-r from-blue-400 via-cyan-400 to-indigo-400 bg-clip-text text-transparent">
                  User Management
                </h1>
                <p className="text-xl text-blue-300 mt-2">TNI AU Personnel Database & Analytics</p>
              </div>
              <div className="text-right">
                <div className="text-6xl font-black text-blue-400">{stats.totalUsers}</div>
                <div className="text-blue-300">Total Users</div>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid md:grid-cols-4 gap-6 mb-8">
              <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/30 backdrop-blur-xl rounded-2xl p-6 border border-green-500/30">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-green-300">Active Users</h3>
                    <p className="text-3xl font-black text-white">{stats.activeUsers}</p>
                  </div>
                  <div className="w-12 h-12 bg-green-500/30 rounded-xl flex items-center justify-center">
                    <span className="text-2xl">✅</span>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-red-500/20 to-red-600/30 backdrop-blur-xl rounded-2xl p-6 border border-red-500/30">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-red-300">Inactive Users</h3>
                    <p className="text-3xl font-black text-white">{stats.inactiveUsers}</p>
                  </div>
                  <div className="w-12 h-12 bg-red-500/30 rounded-xl flex items-center justify-center">
                    <span className="text-2xl">❌</span>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-yellow-500/20 to-amber-600/30 backdrop-blur-xl rounded-2xl p-6 border border-yellow-500/30">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-yellow-300">Pending</h3>
                    <p className="text-3xl font-black text-white">{stats.pendingUsers}</p>
                  </div>
                  <div className="w-12 h-12 bg-yellow-500/30 rounded-xl flex items-center justify-center">
                    <span className="text-2xl">⏳</span>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-blue-500/20 to-cyan-600/30 backdrop-blur-xl rounded-2xl p-6 border border-blue-500/30">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-blue-300">New This Month</h3>
                    <p className="text-3xl font-black text-white">{stats.newThisMonth}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-500/30 rounded-xl flex items-center justify-center">
                    <span className="text-2xl">📈</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Users Table */}
          <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-600/30 overflow-hidden">
            <div className="p-6 border-b border-gray-600/30">
              <h2 className="text-2xl font-bold text-white flex items-center">
                <span className="mr-3 text-3xl">👥</span>
                Personnel Database
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-700/50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-300 uppercase tracking-wider">Personnel</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-300 uppercase tracking-wider">Contact</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-300 uppercase tracking-wider">Unit</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-300 uppercase tracking-wider">Role</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-300 uppercase tracking-wider">Progress</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-300 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-300 uppercase tracking-wider">Last Login</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-600/30">
                  {users.map((user, index) => (
                    <tr key={user.id} className="hover:bg-gray-700/30 transition-colors" style={{ animationDelay: `${index * 0.1}s` }}>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center mr-4">
                            <span className="text-white font-bold text-lg">{user.name.split(' ')[0][0]}{user.name.split(' ')[1][0]}</span>
                          </div>
                          <div>
                            <div className="text-white font-semibold">{user.name}</div>
                            <div className="text-gray-400 text-sm">{user.rank}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-blue-400 text-sm">{user.email}</div>
                        <div className="text-gray-400 text-xs">Joined: {new Date(user.joinDate).toLocaleDateString('id-ID')}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-cyan-400 font-medium">{user.unit}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${getRoleColor(user.role)}`}>
                          {user.role.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="w-24 bg-gray-600/50 rounded-full h-2 mr-3">
                            <div 
                              className="bg-gradient-to-r from-green-400 to-emerald-500 h-2 rounded-full transition-all duration-500"
                              style={{ width: user.totalCourses > 0 ? `${(user.coursesCompleted / user.totalCourses) * 100}%` : '0%' }}
                            ></div>
                          </div>
                          <span className="text-white text-sm">{user.coursesCompleted}/{user.totalCourses}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${getStatusColor(user.status)}`}>
                          {user.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-gray-300 text-sm">{new Date(user.lastLogin).toLocaleDateString('id-ID')}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-6 border-t border-gray-600/30 bg-gray-700/30">
              <div className="flex items-center justify-between">
                <div className="text-gray-400 text-sm">
                  Showing {users.length} of {stats.totalUsers} users
                </div>
                <div className="flex space-x-2">
                  <button className="px-4 py-2 bg-blue-500/20 text-blue-400 rounded-lg border border-blue-500/30 hover:bg-blue-500/30 transition-colors">
                    Previous
                  </button>
                  <button className="px-4 py-2 bg-blue-500/20 text-blue-400 rounded-lg border border-blue-500/30 hover:bg-blue-500/30 transition-colors">
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
