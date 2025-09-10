// src/pages/admin/reports.tsx
import { useState, useEffect } from 'react';
import Header from '../../components/MainHeader';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/router';

// Interfaces untuk type safety
interface UserProgress {
  userName: string;
  userRank: string;
  userUnit: string;
  courseTitle: string;
  courseLevel: string;
  progress: number;
  status: string;
  enrolledAt: string;
}

interface CourseStats {
  id: number;
  title: string;
  level: string;
  duration: string;
  createdAt: string;
  completionRate: number;
  _count: {
    enrollments: number;
    certificates: number;
    chapters: number;
    quizzes: number;
  };
}

interface Overview {
  totalUsers: number;
  totalCourses: number;
  totalChapters: number;
  totalQuizzes: number;
  totalEnrollments: number;
  totalCertificates: number;
  totalEbooks: number;
  activeUsers: number;
  adminUsers: number;
}

interface ReportData {
  overview: Overview;
  userProgress: UserProgress[];
  courseStats: CourseStats[];
}

export default function AdminReports() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  
  const [dateRange, setDateRange] = useState('30days');
  const [reportType, setReportType] = useState('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [reportData, setReportData] = useState<ReportData>({
    overview: {
      totalUsers: 0,
      totalCourses: 0,
      totalChapters: 0,
      totalQuizzes: 0,
      totalEnrollments: 0,
      totalCertificates: 0,
      totalEbooks: 0,
      activeUsers: 0,
      adminUsers: 0
    },
    courseStats: [],
    userProgress: []
  });

  // Fetch statistics data
  const fetchStatistics = async () => {
    try {
      setIsLoading(true);
      setError('');
      
      const token = localStorage.getItem('cyber_token');
      if (!token) {
        setError('No authentication token found');
        return;
      }

      const response = await fetch('/api/admin/statistics', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch statistics: ${response.status}`);
      }

      const statisticsData = await response.json();
      setReportData(statisticsData);
    } catch (error) {
      console.error('Error fetching statistics:', error);
      setError('Failed to load statistics data');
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
    fetchStatistics();
  }, [isAuthenticated, user, router]);

  const exportReport = (format: 'excel' | 'pdf') => {
    // Implementation for export functionality
    alert(`Mengekspor laporan dalam format ${format.toUpperCase()}...`);
  };

  if (!isAuthenticated || user?.role !== 'admin') {
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-cyan-400 mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading statistics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <h2 className="text-2xl font-bold text-white mb-2">Error Loading Data</h2>
          <p className="text-red-400 mb-4">{error}</p>
          <button 
            onClick={fetchStatistics}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-900 to-teal-900">
      {/* Animated Background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.15)_1px,transparent_0)] bg-[size:40px_40px] opacity-20"></div>
        <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-emerald-500/10 to-transparent"></div>
        <div className="absolute bottom-0 left-0 right-0 h-96 bg-gradient-to-t from-teal-500/10 to-transparent"></div>
      </div>

      <Header />
      
      {/* Futuristic Page Header */}
      <section className="relative z-10 pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center px-6 py-3 rounded-full bg-gradient-to-r from-emerald-500/20 to-teal-600/20 backdrop-blur-xl border border-emerald-500/30 mb-8">
              <div className="w-6 h-6 bg-gradient-to-r from-emerald-400 to-teal-500 rounded-lg flex items-center justify-center mr-3">
                <span className="text-white text-sm">📊</span>
              </div>
              <span className="text-emerald-200 font-semibold">Analytics Command Center</span>
            </div>
            
            <h1 className="text-6xl font-bold bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent mb-6">
              Laporan & Analytics
            </h1>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
              Monitor performa dan aktivitas platform pembelajaran
            </p>
            
            <div className="mt-12 flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => exportReport('excel')}
                className="group relative inline-flex items-center px-6 py-3 bg-gradient-to-r from-emerald-600/20 to-emerald-700/20 backdrop-blur-sm border border-emerald-500/30 rounded-xl text-emerald-400 hover:text-white hover:border-emerald-400/50 transition-all duration-300"
              >
                <span className="text-xl mr-3">📊</span>
                Export Excel
              </button>
              <button
                onClick={() => exportReport('pdf')}
                className="group relative inline-flex items-center px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-xl font-semibold text-white shadow-xl shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all duration-300 transform hover:scale-105 hover:-translate-y-1"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-teal-500 rounded-xl blur opacity-30 group-hover:opacity-50 transition-opacity duration-300"></div>
                <span className="relative z-10 flex items-center">
                  <span className="text-xl mr-3">📄</span>
                  Export PDF
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Controls */}
      <section className="relative z-10 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-xl rounded-2xl p-8 border border-slate-700/30">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0 md:space-x-6">
              {/* Report Type Selector */}
              <div className="flex space-x-4">
                <div className="relative">
                  <select
                    value={reportType}
                    onChange={(e) => setReportType(e.target.value)}
                    className="px-6 py-3 bg-slate-700/50 backdrop-blur-sm border border-slate-600/50 rounded-xl text-white focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20 transition-all duration-300 appearance-none cursor-pointer min-w-[200px]"
                  >
                    <option value="overview">Overview</option>
                    <option value="users">User Progress</option>
                    <option value="courses">Course Statistics</option>
                    <option value="quizzes">Quiz Performance</option>
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                    <span className="text-gray-400">▼</span>
                  </div>
                </div>
                
                <div className="relative">
                  <select
                    value={dateRange}
                    onChange={(e) => setDateRange(e.target.value)}
                    className="px-6 py-3 bg-slate-700/50 backdrop-blur-sm border border-slate-600/50 rounded-xl text-white focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20 transition-all duration-300 appearance-none cursor-pointer min-w-[180px]"
                  >
                    <option value="7days">7 Hari Terakhir</option>
                    <option value="30days">30 Hari Terakhir</option>
                    <option value="90days">3 Bulan Terakhir</option>
                    <option value="1year">1 Tahun Terakhir</option>
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                    <span className="text-gray-400">▼</span>
                  </div>
                </div>
              </div>
              
              <div className="text-sm text-gray-400">
                Data per: {new Date().toLocaleDateString('id-ID')}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Report Content */}
      <section className="relative z-10 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Overview Report */}
          {reportType === 'overview' && (
            <div className="space-y-8">
              {/* Key Metrics */}
              <div className="grid md:grid-cols-4 gap-8">
                <div className="group relative bg-gradient-to-br from-blue-500/10 to-blue-700/20 backdrop-blur-xl rounded-2xl p-8 border border-blue-500/30 hover:border-blue-400/50 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 hover:shadow-2xl hover:shadow-blue-500/25">
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"></div>
                  <div className="relative z-10">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-blue-500/30 group-hover:shadow-blue-400/50 transition-all duration-300">
                      <span className="text-3xl">👥</span>
                    </div>
                    <p className="text-4xl font-bold text-blue-400 mb-2">{reportData.overview.totalUsers}</p>
                    <p className="text-blue-200 font-medium">Total Pengguna</p>
                    <p className="text-gray-400 text-sm mt-2">+{reportData.overview.adminUsers} admin</p>
                  </div>
                </div>

                <div className="group relative bg-gradient-to-br from-emerald-500/10 to-emerald-700/20 backdrop-blur-xl rounded-2xl p-8 border border-emerald-500/30 hover:border-emerald-400/50 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 hover:shadow-2xl hover:shadow-emerald-500/25">
                  <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"></div>
                  <div className="relative z-10">
                    <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-emerald-500/30 group-hover:shadow-emerald-400/50 transition-all duration-300">
                      <span className="text-3xl">⚡</span>
                    </div>
                    <p className="text-4xl font-bold text-emerald-400 mb-2">{reportData.overview.activeUsers}</p>
                    <p className="text-emerald-200 font-medium">Pengguna Aktif</p>
                    <p className="text-gray-400 text-sm mt-2">
                      {reportData.overview.totalUsers > 0 
                        ? Math.round((reportData.overview.activeUsers / reportData.overview.totalUsers) * 100)
                        : 0
                      }% dari total
                    </p>
                  </div>
                </div>

                <div className="group relative bg-gradient-to-br from-purple-500/10 to-purple-700/20 backdrop-blur-xl rounded-2xl p-8 border border-purple-500/30 hover:border-purple-400/50 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 hover:shadow-2xl hover:shadow-purple-500/25">
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"></div>
                  <div className="relative z-10">
                    <div className="w-16 h-16 bg-gradient-to-br from-purple-400 to-purple-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-purple-500/30 group-hover:shadow-purple-400/50 transition-all duration-300">
                      <span className="text-3xl">🎓</span>
                    </div>
                    <p className="text-4xl font-bold text-purple-400 mb-2">{reportData.overview.totalCertificates}</p>
                    <p className="text-purple-200 font-medium">Sertifikat Diterbitkan</p>
                    <p className="text-gray-400 text-sm mt-2">Dari {reportData.overview.totalEnrollments} enrollment</p>
                  </div>
                </div>

                <div className="group relative bg-gradient-to-br from-cyan-500/10 to-cyan-700/20 backdrop-blur-xl rounded-2xl p-8 border border-cyan-500/30 hover:border-cyan-400/50 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2 hover:shadow-2xl hover:shadow-cyan-500/25">
                  <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"></div>
                  <div className="relative z-10">
                    <div className="w-16 h-16 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-cyan-500/30 group-hover:shadow-cyan-400/50 transition-all duration-300">
                      <span className="text-3xl">📊</span>
                    </div>
                    <p className="text-4xl font-bold text-cyan-400 mb-2">{reportData.overview.totalQuizzes}</p>
                    <p className="text-cyan-200 font-medium">Total Quiz</p>
                    <p className="text-gray-400 text-sm mt-2">{reportData.overview.totalChapters} chapters</p>
                  </div>
                </div>
              </div>

              {/* Charts Section */}
              <div className="grid md:grid-cols-2 gap-8">
                <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-xl rounded-2xl p-8 border border-slate-700/30">
                  <h3 className="text-xl font-semibold text-white mb-6">Pendaftaran Pengguna (30 hari)</h3>
                  <div className="h-64 bg-gradient-to-t from-slate-700/20 to-transparent rounded-xl flex items-center justify-center">
                    <p className="text-gray-400">Chart: User Registration Trend</p>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-xl rounded-2xl p-8 border border-slate-700/30">
                  <h3 className="text-xl font-semibold text-white mb-6">Completion Rate per Kursus</h3>
                  <div className="h-64 bg-gradient-to-t from-slate-700/20 to-transparent rounded-xl flex items-center justify-center">
                    <p className="text-gray-400">Chart: Course Completion Rates</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* User Progress Report */}
          {reportType === 'users' && (
            <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-xl rounded-2xl border border-slate-700/30 overflow-hidden">
              <div className="bg-gradient-to-r from-slate-700/50 to-slate-800/50 backdrop-blur-sm px-8 py-6 border-b border-slate-600/30">
                <h3 className="text-xl font-semibold text-white">Progress Pengguna</h3>
              </div>
              <div className="divide-y divide-slate-700/30">
                {reportData.userProgress && reportData.userProgress.length > 0 ? (
                  reportData.userProgress.map((user, index) => (
                    <div key={index} className="px-8 py-6 hover:bg-slate-700/20 transition-all duration-300">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-semibold text-white">{user.userName}</h4>
                          <p className="text-gray-400">{user.courseTitle}</p>
                          <p className="text-sm text-gray-500">{user.userRank} - {user.userUnit}</p>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center space-x-4">
                            <div className="w-24 bg-slate-700 rounded-full h-2">
                              <div 
                                className="bg-gradient-to-r from-emerald-400 to-teal-500 h-2 rounded-full transition-all duration-500"
                                style={{ width: `${user.progress}%` }}
                              ></div>
                            </div>
                            <span className="text-emerald-400 font-semibold">{user.progress}%</span>
                          </div>
                          <p className="text-gray-500 text-sm mt-1">Status: {user.status || 'active'}</p>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="px-8 py-12 text-center">
                    <div className="w-16 h-16 bg-slate-600/30 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl opacity-50">📊</span>
                    </div>
                    <p className="text-gray-400 text-lg mb-2">Belum Ada Data Progress</p>
                    <p className="text-gray-500 text-sm">Progress pengguna akan muncul setelah ada enrollment aktif</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Course Statistics */}
          {reportType === 'courses' && (
            <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-xl rounded-2xl border border-slate-700/30 overflow-hidden">
              <div className="bg-gradient-to-r from-slate-700/50 to-slate-800/50 backdrop-blur-sm px-8 py-6 border-b border-slate-600/30">
                <h3 className="text-xl font-semibold text-white">Statistik Kursus</h3>
              </div>
              <div className="p-8">
                <div className="grid gap-6">
                  {reportData.courseStats && reportData.courseStats.length > 0 ? (
                    reportData.courseStats.map((course, index) => (
                      <div key={index} className="bg-slate-700/20 rounded-xl p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h4 className="font-semibold text-white">{course.title}</h4>
                            <p className="text-sm text-gray-400">Level: {course.level}</p>
                          </div>
                          <span className="text-emerald-400 font-semibold">{course.completionRate}%</span>
                        </div>
                        <div className="grid grid-cols-4 gap-4 text-center">
                          <div>
                            <p className="text-2xl font-bold text-blue-400">{course._count.enrollments}</p>
                            <p className="text-gray-400 text-sm">Terdaftar</p>
                          </div>
                          <div>
                            <p className="text-2xl font-bold text-emerald-400">{course._count.certificates}</p>
                            <p className="text-gray-400 text-sm">Selesai</p>
                          </div>
                          <div>
                            <p className="text-2xl font-bold text-purple-400">{course._count.chapters}</p>
                            <p className="text-gray-400 text-sm">Chapters</p>
                          </div>
                          <div>
                            <p className="text-2xl font-bold text-cyan-400">{course._count.quizzes}</p>
                            <p className="text-gray-400 text-sm">Quiz</p>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 bg-slate-600/30 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-2xl opacity-50">📚</span>
                      </div>
                      <p className="text-gray-400 text-lg mb-2">Belum Ada Data Kursus</p>
                      <p className="text-gray-500 text-sm">Statistik kursus akan muncul setelah ada kursus yang dibuat</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Quiz Performance */}
          {reportType === 'quizzes' && (
            <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-xl rounded-2xl border border-slate-700/30 overflow-hidden">
              <div className="bg-gradient-to-r from-slate-700/50 to-slate-800/50 backdrop-blur-sm px-8 py-6 border-b border-slate-600/30">
                <h3 className="text-xl font-semibold text-white">Statistik Quiz</h3>
              </div>
              <div className="p-8">
                <div className="grid gap-6">
                  {reportData.courseStats && reportData.courseStats.length > 0 ? (
                    reportData.courseStats.filter(course => course._count.quizzes > 0).map((course, index) => (
                      <div key={index} className="bg-slate-700/20 rounded-xl p-6">
                        <h4 className="font-semibold text-white mb-4">{course.title}</h4>
                        <div className="grid grid-cols-3 gap-4 text-center">
                          <div>
                            <p className="text-2xl font-bold text-purple-400">{course._count.quizzes}</p>
                            <p className="text-gray-400 text-sm">Total Quiz</p>
                          </div>
                          <div>
                            <p className="text-2xl font-bold text-cyan-400">{course._count.enrollments}</p>
                            <p className="text-gray-400 text-sm">Peserta</p>
                          </div>
                          <div>
                            <p className="text-2xl font-bold text-emerald-400">{course.completionRate}%</p>
                            <p className="text-gray-400 text-sm">Completion Rate</p>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 bg-slate-600/30 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-2xl opacity-50">🧩</span>
                      </div>
                      <p className="text-gray-400 text-lg mb-2">Belum Ada Data Quiz</p>
                      <p className="text-gray-500 text-sm">Statistik quiz akan muncul setelah ada quiz yang dibuat</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
