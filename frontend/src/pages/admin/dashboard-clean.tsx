// src/pages/admin/dashboard.tsx
import { useState, useEffect } from 'react';
import Header from '../../components/MainHeader';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { getValidToken } from '../../utils/tokenUtils';
import MonitoringWidget from '../../components/admin/MonitoringWidget';
import MetricsChart from '../../components/admin/MetricsChart';
import SystemStatusIndicator from '../../components/admin/SystemStatusIndicator';
import AlertsPanel from '../../components/admin/AlertsPanel';

interface AdminStats {
  totalUsers: number;
  totalCourses: number;
  totalQuizzes: number;
  totalEbooks: number;
  activeUsers: number;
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
  const { user } = useAuth();
  const router = useRouter();

  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalCourses: 0,
    totalQuizzes: 0,
    totalEbooks: 0,
    activeUsers: 0,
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
      const token = getValidToken();
      
      if (!token) {
        console.error('No valid token found');
        setError('Authentication token not found. Please login again.');
        router.push('/login');
        return;
      }
      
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
        console.error('Failed to fetch stats');
      }

      if (activitiesResponse.ok) {
        const activitiesData = await activitiesResponse.json();
        setActivities(activitiesData.activities || []);
      } else {
        console.error('Failed to fetch activities');
      }

    } catch (error) {
      console.error('Error fetching admin data:', error);
      setError('Failed to load admin data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchAdminData();
    }
  }, [user]);

  if (!user) {
    return <div>Loading...</div>;
  }

  if (user.role !== 'admin') {
    router.push('/dashboard');
    return <div>Redirecting...</div>;
  }

  return (
    <>
      <Header />
      <section className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-blue-900 py-20">
        {/* Futuristic Background Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-cyan-500/10 rounded-full blur-2xl animate-pulse delay-500"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-12 text-center">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h1 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent mb-4">
                  ⚡ Admin Dashboard
                </h1>
                <p className="text-slate-300 text-lg">Selamat datang, Administrator {user.name}</p>
                <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-500/20 text-green-400 border border-green-500/30 mt-2">
                  <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
                  System Operational
                </div>
              </div>
              
              <div className="text-right">
                <div className="text-slate-400 text-sm">Status Sistem: Excellent</div>
                <div className="text-slate-500 text-xs">Terakhir login: {new Date().toLocaleDateString('id-ID')}</div>
              </div>
            </div>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
            {/* Left Content - Stats & Activities */}
            <div className="xl:col-span-3 space-y-8">
              {/* Statistics Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Total Users Card */}
                <div className="group relative bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-xl rounded-2xl p-6 border border-slate-700/30 hover:border-cyan-500/50 transition-all duration-300 hover:scale-105">
                  <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <div className="relative">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/30">
                        <span className="text-2xl">👥</span>
                      </div>
                      <span className="text-xs px-2 py-1 bg-cyan-500/20 text-cyan-400 rounded-full">Terdaftar</span>
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-1">
                      {isLoading ? (
                        <div className="animate-pulse bg-slate-600 rounded w-16 h-8"></div>
                      ) : (
                        stats.totalUsers
                      )}
                    </h3>
                    <p className="text-slate-400 text-sm">Total Pengguna</p>
                  </div>
                </div>

                {/* Total Courses Card */}
                <div className="group relative bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-xl rounded-2xl p-6 border border-slate-700/30 hover:border-green-500/50 transition-all duration-300 hover:scale-105">
                  <div className="absolute inset-0 bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <div className="relative">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/30">
                        <span className="text-2xl">📚</span>
                      </div>
                      <span className="text-xs px-2 py-1 bg-green-500/20 text-green-400 rounded-full">Tersedia</span>
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-1">
                      {isLoading ? (
                        <div className="animate-pulse bg-slate-600 rounded w-16 h-8"></div>
                      ) : (
                        stats.totalCourses
                      )}
                    </h3>
                    <p className="text-slate-400 text-sm">Total Kursus</p>
                  </div>
                </div>

                {/* Total Quizzes Card */}
                <div className="group relative bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-xl rounded-2xl p-6 border border-slate-700/30 hover:border-yellow-500/50 transition-all duration-300 hover:scale-105">
                  <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/10 to-orange-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <div className="relative">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg shadow-yellow-500/30">
                        <span className="text-2xl">🎯</span>
                      </div>
                      <span className="text-xs px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded-full">Tersedia</span>
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-1">
                      {isLoading ? (
                        <div className="animate-pulse bg-slate-600 rounded w-16 h-8"></div>
                      ) : (
                        stats.totalQuizzes
                      )}
                    </h3>
                    <p className="text-slate-400 text-sm">Total Kuis</p>
                  </div>
                </div>

                {/* Total Ebooks Card */}
                <div className="group relative bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-xl rounded-2xl p-6 border border-slate-700/30 hover:border-purple-500/50 transition-all duration-300 hover:scale-105">
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <div className="relative">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/30">
                        <span className="text-2xl">📖</span>
                      </div>
                      <span className="text-xs px-2 py-1 bg-purple-500/20 text-purple-400 rounded-full">Tersedia</span>
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-1">
                      {isLoading ? (
                        <div className="animate-pulse bg-slate-600 rounded w-16 h-8"></div>
                      ) : (
                        stats.totalEbooks
                      )}
                    </h3>
                    <p className="text-slate-400 text-sm">Total Ebook</p>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-xl rounded-2xl p-8 border border-slate-700/30">
                <h3 className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent mb-6">⚡ Aksi Cepat</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Link href="/admin/courses/create" className="group p-4 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 rounded-xl border border-cyan-500/30 hover:border-cyan-400/50 transition-all duration-300 hover:scale-105">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/30">
                        <span className="text-2xl">➕</span>
                      </div>
                      <div>
                        <p className="font-semibold text-cyan-100 mb-1 text-lg">Tambah Kursus</p>
                        <p className="text-slate-300 text-sm">Buat kursus baru</p>
                      </div>
                    </div>
                  </Link>

                  <Link href="/admin/ebooks" className="group p-4 bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-xl border border-green-500/30 hover:border-green-400/50 transition-all duration-300 hover:scale-105">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/30">
                        <span className="text-2xl">📁</span>
                      </div>
                      <div>
                        <p className="font-semibold text-green-100 mb-1 text-lg">Kelola E-Book</p>
                        <p className="text-slate-300 text-sm">Upload & manage e-book</p>
                      </div>
                    </div>
                  </Link>
                </div>
              </div>

              {/* Recent Activities */}
              <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-xl rounded-2xl p-8 border border-slate-700/30">
                <h3 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-6">🔔 Aktivitas Terbaru</h3>
                
                {isLoading ? (
                  <div className="space-y-4">
                    <div className="animate-pulse p-4 bg-slate-700/20 rounded-xl border border-slate-600/30">
                      <div className="h-4 bg-slate-600/50 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-slate-700/50 rounded w-1/2"></div>
                    </div>
                    <div className="animate-pulse p-4 bg-slate-700/20 rounded-xl border border-slate-600/30">
                      <div className="h-4 bg-slate-600/50 rounded w-2/3 mb-2"></div>
                      <div className="h-3 bg-slate-700/50 rounded w-1/3"></div>
                    </div>
                  </div>
                ) : error ? (
                  <div className="text-center py-8">
                    <p className="text-red-400">{error}</p>
                  </div>
                ) : activities.length > 0 ? (
                  <div className="space-y-6">
                    {activities.map((activity, index) => (
                      <div key={index} className="flex items-center space-x-6 p-4 bg-slate-800/60 backdrop-blur-sm rounded-xl border border-slate-600/50 hover:border-slate-500/70 transition-all duration-300 hover:bg-slate-700/40">
                        <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/30">
                          <span className="text-2xl">{activity.icon}</span>
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-cyan-100 mb-1 text-lg">{activity.title}</p>
                          <p className="text-slate-300 text-sm leading-relaxed">{activity.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-3xl">📋</span>
                    </div>
                    <p className="text-blue-400 text-lg font-medium mb-2">Belum ada aktivitas</p>
                    <p className="text-gray-400 text-sm">Sistem siap menerima pengguna baru</p>
                  </div>
                )}
              </div>
            </div>

            {/* Right Sidebar - Monitoring Widgets */}
            <div className="space-y-8">
              {/* Monitoring Widget */}
              <MonitoringWidget />

              {/* System Status Indicator */}
              <SystemStatusIndicator />

              {/* Real-time Metrics Chart */}
              <MetricsChart />

              {/* Alerts Panel */}
              <AlertsPanel />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}