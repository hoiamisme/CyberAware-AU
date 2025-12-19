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

interface SystemStatus {
  timestamp: string;
  server: {
    status: string;
    info: string;
  };
  database: {
    status: string;
    info: string;
  };
  storage: {
    status: string;
    info: string;
  };
  backup: {
    status: string;
    info: string;
  };
  systemStats: {
    totalUsers: number;
    totalCourses: number;
    totalEbooks: number;
    activeEnrollments: number;
  };
}

interface Activity {
  type: string;
  title: string;
  description: string;
  icon: string;
  color: string;
}

export default function AdminDashboard() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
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

  const [systemStatus, setSystemStatus] = useState<SystemStatus | null>(null);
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
      
      const [statsResponse, activitiesResponse, systemStatusResponse] = await Promise.all([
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
        }),
        fetch('/api/admin/system-status', {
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

      if (systemStatusResponse.ok) {
        const systemStatusData = await systemStatusResponse.json();
        setSystemStatus(systemStatusData);
      } else {
        console.error('Failed to fetch system status');
        setSystemStatus(null);
      }
    } catch (error) {
      console.error('Error fetching admin data:', error);
      setError('Failed to load admin data');
      // Set empty state on error
      setActivities([{
        type: 'error',
        title: 'Gagal memuat aktivitas',
        description: 'Silakan refresh halaman',
        icon: '❌',
        color: 'red'
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  // Redirect if not admin
  useEffect(() => {
    // Don't redirect while still loading
    if (authLoading) return;
    
    if (!isAuthenticated || user?.role !== 'admin') {
      router.push('/dashboard');
      return;
    }
    fetchAdminData();
  }, [isAuthenticated, user, router, authLoading]);

  // Auto-refresh system status every 30 seconds
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') return;

    const interval = setInterval(async () => {
      try {
        const token = getValidToken();
        if (!token) return;

        const response = await fetch('/api/admin/system-status', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          }
        });

        if (response.ok) {
          const systemStatusData = await response.json();
          setSystemStatus(systemStatusData);
        }
      } catch (error) {
        console.error('Error refreshing system status:', error);
      }
    }, 30000); // Refresh every 30 seconds

    return () => clearInterval(interval);
  }, [isAuthenticated, user]);

  // Show loading spinner while checking auth
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== 'admin') {
    return null;
  }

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
              <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-3 flex items-center gap-3">
                <svg className="w-10 h-10 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Admin Dashboard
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
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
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
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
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

            {/* Total Quizzes Card */}
            <div className="group relative bg-gradient-to-br from-yellow-500/10 to-orange-700/20 backdrop-blur-xl rounded-2xl p-8 border border-yellow-500/30 hover:border-yellow-400/50 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 hover:shadow-2xl hover:shadow-yellow-500/25">
              <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"></div>
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg shadow-yellow-500/30 group-hover:shadow-yellow-400/50 transition-all duration-300">
                    <span className="text-3xl">🧠</span>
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
                    <p className="text-gray-400 text-sm">{stats.totalQuizzes > 0 ? 'Tersedia' : 'Belum ada'}</p>
                  </>
                )}
              </div>
            </div>

            {/* Total Ebooks Card */}
            <div className="group relative bg-gradient-to-br from-purple-500/10 to-pink-700/20 backdrop-blur-xl rounded-2xl p-8 border border-purple-500/30 hover:border-purple-400/50 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 hover:shadow-2xl hover:shadow-purple-500/25">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"></div>
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-400 to-pink-600 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/30 group-hover:shadow-purple-400/50 transition-all duration-300">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                  </div>
                </div>
                <p className="text-purple-200 text-sm font-medium mb-2">Total Ebook</p>
                {isLoading ? (
                  <div className="animate-pulse">
                    <div className="h-10 bg-slate-600/30 rounded w-16 mb-2"></div>
                    <div className="h-3 bg-slate-700/30 rounded w-20"></div>
                  </div>
                ) : (
                  <>
                    <p className="text-4xl font-bold text-purple-400 mb-2">{stats.totalEbooks || 0}</p>
                    <p className="text-gray-400 text-sm">{(stats.totalEbooks || 0) > 0 ? 'Tersedia' : 'Belum ada'}</p>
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
              <h2 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent mb-8 flex items-center gap-3">
                <svg className="w-8 h-8 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Aksi Cepat
              </h2>
              
              <div className="grid md:grid-cols-2 gap-8 mb-12">
                <Link href="/admin/courses/create" className="group">
                  <div className="relative bg-gradient-to-br from-blue-500/10 to-cyan-700/20 backdrop-blur-xl rounded-2xl p-8 border border-blue-500/30 hover:border-blue-400/50 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 hover:shadow-2xl hover:shadow-blue-500/25">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"></div>
                    <div className="relative z-10 flex items-center space-x-6">
                      <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-cyan-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/30 group-hover:shadow-blue-400/50 transition-all duration-300">
                        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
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
                        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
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
                        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white mb-2">Kelola Kuis</h3>
                        <p className="text-green-200">Tambah & edit kuis</p>
                      </div>
                    </div>
                  </div>
                </Link>

                <Link href="/admin/users" className="group">
                  <div className="relative bg-gradient-to-br from-purple-500/10 to-pink-700/20 backdrop-blur-xl rounded-2xl p-8 border border-purple-500/30 hover:border-purple-400/50 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 hover:shadow-2xl hover:shadow-purple-500/25">
                    <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"></div>
                    <div className="relative z-10 flex items-center space-x-6">
                      <div className="w-16 h-16 bg-gradient-to-br from-purple-400 to-pink-600 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/30 group-hover:shadow-purple-400/50 transition-all duration-300">
                        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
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
                        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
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
              <div className="relative bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-xl rounded-2xl p-8 border border-slate-700/30">
                <h3 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent mb-6">🌟 Aktivitas Terbaru</h3>
                {isLoading ? (
                  <div className="space-y-6">
                    <div key="activity-loading-1" className="animate-pulse flex items-center space-x-6 p-4 bg-slate-700/20 rounded-xl border border-slate-600/30">
                      <div className="w-12 h-12 bg-slate-600/50 rounded-xl"></div>
                      <div className="flex-1 space-y-3">
                        <div className="h-4 bg-slate-600/50 rounded w-3/4"></div>
                        <div className="h-3 bg-slate-700/50 rounded w-1/2"></div>
                      </div>
                    </div>
                    <div key="activity-loading-2" className="animate-pulse flex items-center space-x-6 p-4 bg-slate-700/20 rounded-xl border border-slate-600/30">
                      <div className="w-12 h-12 bg-slate-600/50 rounded-xl"></div>
                      <div className="flex-1 space-y-3">
                        <div className="h-4 bg-slate-600/50 rounded w-2/3"></div>
                        <div className="h-3 bg-slate-700/50 rounded w-1/3"></div>
                      </div>
                    </div>
                  </div>
                ) : error ? (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl">⚠️</span>
                    </div>
                    <p className="text-red-400 mb-4">{error}</p>
                    <button 
                      onClick={fetchAdminData}
                      className="px-6 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg hover:from-blue-600 hover:to-cyan-600 transition-all duration-300 shadow-lg shadow-blue-500/25"
                    >
                      Coba lagi
                    </button>
                  </div>
                ) : (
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
                )}
              </div>
            </div>

            {/* Futuristic Sidebar */}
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
