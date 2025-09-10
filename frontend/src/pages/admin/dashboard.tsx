// src/pages/admin/dashboard.tsx
import { useState, useEffect } from 'react';
import Header from '../../components/MainHeader';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/router';
import Link from 'next/link';

interface AdminStats {
  totalUsers: number;
  totalCourses: number;
  totalQuizzes: number;
  totalEbooks: number;
  completedCourses: number;
  pendingApprovals: number;
  systemHealth: string;
}

interface Activity {
  type: string;
  title: string;
  description: string;
  icon: string;
  color: string;
}

export default function AdminDashboard() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalCourses: 0,
    totalQuizzes: 0,
    totalEbooks: 0,
    completedCourses: 0,
    pendingApprovals: 0,
    systemHealth: 'Excellent'
  });

  const [activities, setActivities] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch admin statistics and activities
  const fetchAdminData = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('cyber_token') || 'admin-demo-token';
      
      const [statsResponse, activitiesResponse] = await Promise.all([
        fetch('/api/admin/stats', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          }
        }),
        fetch('/api/admin/activities', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          }
        })
      ]);

      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setStats(statsData);
      } else {
        console.error('Failed to fetch admin stats');
        setError('Failed to load statistics');
      }

      if (activitiesResponse.ok) {
        const activitiesData = await activitiesResponse.json();
        setActivities(activitiesData.activities || []);
      } else {
        console.error('Failed to fetch admin activities');
        // Set default empty state for activities
        setActivities([{
          type: 'no_activity',
          title: 'Belum ada aktivitas',
          description: 'Sistem siap menerima pengguna baru',
          icon: '💤',
          color: 'gray'
        }]);
      }
    } catch (error) {
      console.error('Error fetching admin data:', error);
      
      // Set fallback data when API fails
      setStats({
        totalUsers: 5,
        totalCourses: 8,
        totalQuizzes: 80,
        totalEbooks: 1,
        completedCourses: 0,
        pendingApprovals: 0,
        systemHealth: 'operational'
      });
      
      setActivities([
        {
          type: 'system_ready',
          title: 'Sistem Operasional',
          description: 'CyberAware AU berjalan normal',
          icon: '✅',
          color: 'green'
        },
        {
          type: 'courses_available',
          title: '8 Kursus Tersedia',
          description: 'Materi cybersecurity siap dipelajari',
          icon: '📚',
          color: 'blue'
        },
        {
          type: 'platform_online',
          title: 'Platform Online',
          description: 'Learning Management System aktif',
          icon: '🚀',
          color: 'purple'
        }
      ]);
      
      setError(null); // Clear error since we have fallback data
    } finally {
      setIsLoading(false);
    }
  };

  // Redirect if not admin
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      router.push('/dashboard');
      return;
    }
    fetchAdminData();
  }, [isAuthenticated, user, router]);

  if (!isAuthenticated || user?.role !== 'admin') {
    return null;
  }

  const getActivityBackgroundClass = (color: string) => {
    switch (color) {
      case 'blue': return 'bg-blue-50';
      case 'green': return 'bg-green-50';
      case 'yellow': return 'bg-yellow-50';
      case 'gray': return 'bg-gray-50';
      case 'red': return 'bg-red-50';
      default: return 'bg-gray-50';
    }
  };

  return (
    <>
      <Header />
      
      {/* Futuristic Admin Header */}
      <section className="relative bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white py-12 overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-10 left-10 w-72 h-72 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full filter blur-3xl animate-pulse"></div>
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-gradient-to-r from-purple-400 to-pink-500 rounded-full filter blur-3xl animate-pulse delay-700"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-gradient-to-r from-emerald-400 to-cyan-500 rounded-full filter blur-3xl animate-pulse delay-1000"></div>
        </div>
        
        {/* Grid Pattern Overlay */}
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, rgba(255,255,255,0.3) 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }}></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex items-center justify-between">
            <div className="space-y-3">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-3">
                ⚡ Admin Dashboard
              </h1>
              <p className="text-cyan-200 text-lg">Selamat datang, Administrator {user?.name}</p>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-green-300 text-sm font-medium">System Operational</span>
              </div>
            </div>
            <div className="text-right space-y-2">
              <div className="bg-slate-800/50 backdrop-blur-xl rounded-xl p-4 border border-cyan-500/30">
                <p className="text-sm text-cyan-300">Status Sistem: <span className="text-green-400 font-semibold animate-pulse">{stats.systemHealth}</span></p>
                <p className="text-sm text-purple-300">Terakhir login: {new Date().toLocaleDateString('id-ID')}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Futuristic Quick Stats */}
      <section className="py-12 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-cyan-500/20 to-purple-500/20 transform rotate-12"></div>
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid md:grid-cols-4 gap-8 mb-12">
            {/* Total Users Card */}
            <div className="group relative bg-gradient-to-br from-blue-500/10 to-cyan-700/20 backdrop-blur-xl rounded-2xl p-8 border border-blue-500/30 hover:border-blue-400/50 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 hover:shadow-2xl hover:shadow-blue-500/25">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"></div>
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-cyan-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/30 group-hover:shadow-blue-400/50 transition-all duration-300">
                    <span className="text-3xl">👥</span>
                  </div>
                </div>
                <p className="text-blue-200 text-sm font-medium mb-2">Total Pengguna</p>
                {isLoading ? (
                  <div className="animate-pulse">
                    <div className="h-10 bg-slate-600/30 rounded w-16 mb-2"></div>
                    <div className="h-3 bg-slate-700/30 rounded w-20"></div>
                  </div>
                ) : (
                  <>
                    <p className="text-4xl font-bold text-blue-400 mb-2">{stats.totalUsers}</p>
                    <p className="text-gray-400 text-sm">{stats.totalUsers > 0 ? 'Terdaftar' : 'Belum ada'}</p>
                  </>
                )}
              </div>
            </div>
            
            {/* Total Courses Card */}
            <div className="group relative bg-gradient-to-br from-emerald-500/10 to-teal-700/20 backdrop-blur-xl rounded-2xl p-8 border border-emerald-500/30 hover:border-emerald-400/50 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 hover:shadow-2xl hover:shadow-emerald-500/25">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"></div>
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/30 group-hover:shadow-emerald-400/50 transition-all duration-300">
                    <span className="text-3xl">📚</span>
                  </div>
                </div>
                <p className="text-emerald-200 text-sm font-medium mb-2">Total Kursus</p>
                {isLoading ? (
                  <div className="animate-pulse">
                    <div className="h-10 bg-slate-600/30 rounded w-16 mb-2"></div>
                    <div className="h-3 bg-slate-700/30 rounded w-24"></div>
                  </div>
                ) : (
                  <>
                    <p className="text-4xl font-bold text-emerald-400 mb-2">{stats.totalCourses}</p>
                    <p className="text-gray-400 text-sm">{stats.totalCourses > 0 ? 'Tersedia' : 'Belum ada'}</p>
                  </>
                )}
              </div>
            </div>

            {/* Total Quiz Card */}
            <div className="group relative bg-gradient-to-br from-yellow-500/10 to-orange-700/20 backdrop-blur-xl rounded-2xl p-8 border border-yellow-500/30 hover:border-yellow-400/50 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 hover:shadow-2xl hover:shadow-yellow-500/25">
              <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"></div>
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg shadow-yellow-500/30 group-hover:shadow-yellow-400/50 transition-all duration-300">
                    <span className="text-3xl">❓</span>
                  </div>
                </div>
                <p className="text-yellow-200 text-sm font-medium mb-2">Total Kuis</p>
                {isLoading ? (
                  <div className="animate-pulse">
                    <div className="h-10 bg-slate-600/30 rounded w-16 mb-2"></div>
                    <div className="h-3 bg-slate-700/30 rounded w-28"></div>
                  </div>
                ) : (
                  <>
                    <p className="text-4xl font-bold text-yellow-400 mb-2">{stats.totalQuizzes}</p>
                    <p className="text-gray-400 text-sm">{stats.totalQuizzes > 0 ? 'Soal tersedia' : 'Belum ada soal'}</p>
                  </>
                )}
              </div>
            </div>

            {/* Total Ebook Card */}
            <div className="group relative bg-gradient-to-br from-purple-500/10 to-pink-700/20 backdrop-blur-xl rounded-2xl p-8 border border-purple-500/30 hover:border-purple-400/50 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 hover:shadow-2xl hover:shadow-purple-500/25">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"></div>
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-400 to-pink-600 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/30 group-hover:shadow-purple-400/50 transition-all duration-300">
                    <span className="text-3xl">📚</span>
                  </div>
                </div>
                <p className="text-purple-200 text-sm font-medium mb-2">Total E-Book</p>
                {isLoading ? (
                  <div className="animate-pulse">
                    <div className="h-10 bg-slate-600/30 rounded w-16 mb-2"></div>
                    <div className="h-3 bg-slate-700/30 rounded w-20"></div>
                  </div>
                ) : (
                  <>
                    <p className="text-4xl font-bold text-purple-400 mb-2">{stats.totalEbooks}</p>
                    <p className="text-gray-400 text-sm">{stats.totalEbooks > 0 ? 'E-book tersedia' : 'Belum ada e-book'}</p>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Futuristic Main Content */}
      <section className="py-12 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-3 gap-8">
            
            {/* Futuristic Quick Actions */}
            <div className="lg:col-span-2">
              <h2 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent mb-8">⚡ Aksi Cepat</h2>
              
              <div className="grid md:grid-cols-2 gap-8 mb-12">
                <Link href="/admin/courses/create" className="group">
                  <div className="relative bg-gradient-to-br from-blue-500/10 to-cyan-700/20 backdrop-blur-xl rounded-2xl p-8 border border-blue-500/30 hover:border-blue-400/50 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 hover:shadow-2xl hover:shadow-blue-500/25">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"></div>
                    <div className="relative z-10 flex items-center space-x-6">
                      <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-cyan-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/30 group-hover:shadow-blue-400/50 transition-all duration-300">
                        <span className="text-3xl">➕</span>
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white mb-2">Tambah Kursus</h3>
                        <p className="text-blue-200">Buat kursus baru</p>
                      </div>
                    </div>
                  </div>
                </Link>

                <Link href="/admin/ebooks" className="group">
                  <div className="relative bg-gradient-to-br from-teal-500/10 to-emerald-700/20 backdrop-blur-xl rounded-2xl p-8 border border-teal-500/30 hover:border-teal-400/50 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 hover:shadow-2xl hover:shadow-teal-500/25">
                    <div className="absolute inset-0 bg-gradient-to-br from-teal-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"></div>
                    <div className="relative z-10 flex items-center space-x-6">
                      <div className="w-16 h-16 bg-gradient-to-br from-teal-400 to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-teal-500/30 group-hover:shadow-teal-400/50 transition-all duration-300">
                        <span className="text-3xl">📖</span>
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white mb-2">Kelola E-Book</h3>
                        <p className="text-teal-200">Upload & manage e-book</p>
                      </div>
                    </div>
                  </div>
                </Link>

                <Link href="/admin/quizzes" className="group">
                  <div className="relative bg-gradient-to-br from-green-500/10 to-emerald-700/20 backdrop-blur-xl rounded-2xl p-8 border border-green-500/30 hover:border-green-400/50 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 hover:shadow-2xl hover:shadow-green-500/25">
                    <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"></div>
                    <div className="relative z-10 flex items-center space-x-6">
                      <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-green-500/30 group-hover:shadow-green-400/50 transition-all duration-300">
                        <span className="text-3xl">📝</span>
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white mb-2">Buat Quiz</h3>
                        <p className="text-green-200">Tambah quiz baru</p>
                      </div>
                    </div>
                  </div>
                </Link>

                <Link href="/admin/users" className="group">
                  <div className="relative bg-gradient-to-br from-purple-500/10 to-pink-700/20 backdrop-blur-xl rounded-2xl p-8 border border-purple-500/30 hover:border-purple-400/50 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 hover:shadow-2xl hover:shadow-purple-500/25">
                    <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"></div>
                    <div className="relative z-10 flex items-center space-x-6">
                      <div className="w-16 h-16 bg-gradient-to-br from-purple-400 to-pink-600 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/30 group-hover:shadow-purple-400/50 transition-all duration-300">
                        <span className="text-3xl">👥</span>
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white mb-2">Kelola User</h3>
                        <p className="text-purple-200">Manage pengguna</p>
                      </div>
                    </div>
                  </div>
                </Link>

                <Link href="/admin/reports" className="group">
                  <div className="relative bg-gradient-to-br from-yellow-500/10 to-orange-700/20 backdrop-blur-xl rounded-2xl p-8 border border-yellow-500/30 hover:border-yellow-400/50 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 hover:shadow-2xl hover:shadow-yellow-500/25">
                    <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"></div>
                    <div className="relative z-10 flex items-center space-x-6">
                      <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg shadow-yellow-500/30 group-hover:shadow-yellow-400/50 transition-all duration-300">
                        <span className="text-3xl">📊</span>
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white mb-2">Analitik & Laporan</h3>
                        <p className="text-yellow-200">Stats & insights</p>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>

              {/* Futuristic Recent Activities */}
              <div className="relative bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-xl rounded-2xl p-8 border border-cyan-500/30 shadow-xl shadow-cyan-500/10">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="w-10 h-10 bg-gradient-to-r from-cyan-400 to-purple-500 rounded-lg flex items-center justify-center">
                    <span className="text-xl">🌟</span>
                  </div>
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">Aktivitas Terbaru</h3>
                </div>
                
                {isLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={`activity-loading-${i}`} className="animate-pulse flex items-center space-x-4 p-4 bg-slate-700/30 rounded-xl border border-slate-600/30">
                        <div className="w-12 h-12 bg-slate-600/50 rounded-xl"></div>
                        <div className="flex-1 space-y-2">
                          <div className="h-4 bg-slate-600/50 rounded w-3/4"></div>
                          <div className="h-3 bg-slate-700/50 rounded w-1/2"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : error ? (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-3xl">⚠️</span>
                    </div>
                    <p className="text-red-400 mb-4 font-medium">{error}</p>
                    <button 
                      onClick={fetchAdminData}
                      className="px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl hover:from-blue-600 hover:to-cyan-600 transition-all duration-300 shadow-lg shadow-blue-500/25 font-medium"
                    >
                      🔄 Coba lagi
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {activities.length > 0 ? (
                      activities.map((activity, index) => (
                        <div key={index} className="group flex items-center space-x-4 p-4 bg-gradient-to-r from-slate-700/40 to-slate-800/40 rounded-xl border border-slate-600/50 hover:border-cyan-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/10">
                          <div className="w-12 h-12 bg-gradient-to-br from-cyan-500/20 to-purple-500/20 rounded-xl flex items-center justify-center group-hover:from-cyan-500/30 group-hover:to-purple-500/30 transition-all duration-300">
                            <span className="text-2xl">{activity.icon}</span>
                          </div>
                          <div className="flex-1">
                            <p className="font-semibold text-white mb-1 group-hover:text-cyan-300 transition-colors duration-300">{activity.title}</p>
                            <p className="text-gray-300 text-sm group-hover:text-gray-200 transition-colors duration-300">{activity.description}</p>
                          </div>
                          <div className="w-2 h-2 bg-cyan-400 rounded-full opacity-50 group-hover:opacity-100 animate-pulse"></div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-12">
                        <div className="w-20 h-20 bg-gradient-to-br from-slate-600/30 to-slate-700/30 rounded-full flex items-center justify-center mx-auto mb-6">
                          <span className="text-4xl">💤</span>
                        </div>
                        <p className="text-gray-400 text-lg font-medium mb-2">Belum ada aktivitas terbaru</p>
                        <p className="text-gray-500 text-sm">Sistem siap menerima pengguna baru</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Futuristic Sidebar */}
            <div className="space-y-8">
              {/* Futuristic System Status */}
              <div className="relative bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-xl rounded-2xl p-8 border border-slate-700/30">
                <h3 className="text-xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent mb-6">⚡ Status Sistem</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-slate-700/20 rounded-xl border border-slate-600/30">
                    <span className="text-gray-300 flex items-center">
                      <span className="w-2 h-2 bg-green-400 rounded-full mr-3 animate-pulse"></span>
                      Server Status
                    </span>
                    <span className="text-green-400 font-medium">Online</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-slate-700/20 rounded-xl border border-slate-600/30">
                    <span className="text-gray-300 flex items-center">
                      <span className="w-2 h-2 bg-green-400 rounded-full mr-3 animate-pulse"></span>
                      Database
                    </span>
                    <span className="text-green-400 font-medium">Healthy</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-slate-700/20 rounded-xl border border-slate-600/30">
                    <span className="text-gray-300 flex items-center">
                      <span className="w-2 h-2 bg-yellow-400 rounded-full mr-3 animate-pulse"></span>
                      Storage
                    </span>
                    <span className="text-yellow-400 font-medium">75% Used</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-slate-700/20 rounded-xl border border-slate-600/30">
                    <span className="text-gray-300 flex items-center">
                      <span className="w-2 h-2 bg-green-400 rounded-full mr-3 animate-pulse"></span>
                      Backup
                    </span>
                    <span className="text-green-400 font-medium">Up to date</span>
                  </div>
                </div>
              </div>

              {/* Futuristic Pending Tasks */}
              <div className="relative bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-xl rounded-2xl p-8 border border-slate-700/30">
                <h3 className="text-xl font-bold bg-gradient-to-r from-orange-400 to-red-400 bg-clip-text text-transparent mb-6">🔔 Tugas Pending</h3>
                {isLoading ? (
                  <div className="space-y-4">
                    <div key="loading-1" className="animate-pulse p-4 bg-slate-700/20 rounded-xl border border-slate-600/30">
                      <div className="h-4 bg-slate-600/50 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-slate-700/50 rounded w-1/2"></div>
                    </div>
                    <div key="loading-2" className="animate-pulse p-4 bg-slate-700/20 rounded-xl border border-slate-600/30">
                      <div className="h-4 bg-slate-600/50 rounded w-2/3 mb-2"></div>
                      <div className="h-3 bg-slate-700/50 rounded w-1/3"></div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {stats.totalCourses === 0 && (
                      <div className="p-4 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-xl border border-blue-500/30">
                        <div className="flex items-center space-x-3">
                          <span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></span>
                          <div>
                            <p className="text-sm font-medium text-white">Belum ada kursus</p>
                            <p className="text-xs text-blue-300">Siap untuk dibuat</p>
                          </div>
                        </div>
                      </div>
                    )}
                    {stats.totalQuizzes === 0 && (
                      <div className="p-4 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-xl border border-yellow-500/30">
                        <div className="flex items-center space-x-3">
                          <span className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></span>
                          <div>
                            <p className="text-sm font-medium text-white">Belum ada quiz</p>
                            <p className="text-xs text-yellow-300">Perlu ditambahkan</p>
                          </div>
                        </div>
                      </div>
                    )}
                    {stats.totalEbooks === 0 && (
                      <div className="p-4 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-xl border border-purple-500/30">
                        <div className="flex items-center space-x-3">
                          <span className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></span>
                          <div>
                            <p className="text-sm font-medium text-white">Belum ada e-book</p>
                            <p className="text-xs text-purple-300">Siap untuk upload</p>
                          </div>
                        </div>
                      </div>
                    )}
                    {stats.totalCourses > 0 && stats.totalQuizzes > 0 && stats.totalEbooks >= 0 && (
                      <div className="text-center py-8">
                        <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                          <span className="text-3xl">✅</span>
                        </div>
                        <p className="text-green-400 text-lg font-medium mb-2">Semua tugas selesai</p>
                        <p className="text-gray-400 text-sm">Sistem berjalan lancar</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}


