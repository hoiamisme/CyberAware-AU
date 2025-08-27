// src/pages/admin/reports.tsx
import { useState, useEffect } from 'react';
import Header from '../../components/Header';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/router';

export default function AdminReports() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  
  const [dateRange, setDateRange] = useState('30days');
  const [reportType, setReportType] = useState('overview');
  
  const [reportData, setReportData] = useState({
    overview: {
      totalUsers: 156,
      activeUsers: 89,
      newRegistrations: 12,
      totalCourses: 12,
      completedCourses: 234,
      totalQuizzes: 45,
      quizAttempts: 567,
      averageScore: 76
    },
    userProgress: [
      { name: 'Letnan Budi Santoso', course: 'Keamanan Siber Dasar', progress: 85, lastActivity: '2025-08-20' },
      { name: 'Mayor Ahmad Wijaya', course: 'Forensik Digital', progress: 92, lastActivity: '2025-08-19' },
      { name: 'Kapten Sari Indah', course: 'Network Security', progress: 67, lastActivity: '2025-08-18' }
    ],
    courseStats: [
      { course: 'Keamanan Siber Dasar', enrolled: 89, completed: 67, completion_rate: 75 },
      { course: 'Forensik Digital Lanjutan', enrolled: 45, completed: 28, completion_rate: 62 },
      { course: 'Keamanan Jaringan', enrolled: 34, completed: 20, completion_rate: 59 }
    ],
    quizPerformance: [
      { quiz: 'Quiz Dasar Keamanan Siber', attempts: 89, avg_score: 78, pass_rate: 82 },
      { quiz: 'Evaluasi Forensik Digital', attempts: 42, avg_score: 72, pass_rate: 71 },
      { quiz: 'Network Security Test', attempts: 56, avg_score: 74, pass_rate: 75 }
    ]
  });

  // Redirect if not admin
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      router.push('/dashboard');
    }
  }, [isAuthenticated, user, router]);

  const exportReport = (format: 'excel' | 'pdf') => {
    // Implementation for export functionality
    alert(`Mengekspor laporan dalam format ${format.toUpperCase()}...`);
  };

  if (!isAuthenticated || user?.role !== 'admin') {
    return null;
  }

  return (
    <>
      <Header />
      
      {/* Page Header */}
      <section className="bg-gradient-to-r from-emerald-600 via-emerald-700 to-emerald-800 text-white py-8">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Laporan & Analytics</h1>
              <p className="text-emerald-200">Monitor performa dan aktivitas platform pembelajaran</p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => exportReport('excel')}
                className="bg-white text-emerald-700 px-4 py-2 rounded-lg font-semibold hover:bg-emerald-50 transition-colors"
              >
                📊 Export Excel
              </button>
              <button
                onClick={() => exportReport('pdf')}
                className="bg-emerald-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-emerald-600 transition-colors"
              >
                📄 Export PDF
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="py-6 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div className="flex space-x-4">
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="overview">Overview</option>
                <option value="users">User Progress</option>
                <option value="courses">Course Statistics</option>
                <option value="quizzes">Quiz Performance</option>
              </select>
              
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="7days">7 Hari Terakhir</option>
                <option value="30days">30 Hari Terakhir</option>
                <option value="90days">3 Bulan Terakhir</option>
                <option value="1year">1 Tahun Terakhir</option>
              </select>
            </div>
            
            <div className="text-sm text-gray-600">
              Data per: {new Date().toLocaleDateString('id-ID')}
            </div>
          </div>
        </div>
      </section>

      {/* Report Content */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          
          {/* Overview Report */}
          {reportType === 'overview' && (
            <div className="space-y-8">
              {/* Key Metrics */}
              <div className="grid md:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-blue-500">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-sm">Total Pengguna</p>
                      <p className="text-3xl font-bold text-blue-600">{reportData.overview.totalUsers}</p>
                      <p className="text-green-600 text-xs mt-1">+{reportData.overview.newRegistrations} baru</p>
                    </div>
                    <div className="text-blue-500 text-3xl">👥</div>
                  </div>
                </div>
                
                <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-green-500">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-sm">Pengguna Aktif</p>
                      <p className="text-3xl font-bold text-green-600">{reportData.overview.activeUsers}</p>
                      <p className="text-gray-500 text-xs mt-1">{Math.round((reportData.overview.activeUsers/reportData.overview.totalUsers)*100)}% dari total</p>
                    </div>
                    <div className="text-green-500 text-3xl">⚡</div>
                  </div>
                </div>
                
                <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-purple-500">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-sm">Kursus Selesai</p>
                      <p className="text-3xl font-bold text-purple-600">{reportData.overview.completedCourses}</p>
                      <p className="text-gray-500 text-xs mt-1">Dari {reportData.overview.totalCourses} kursus</p>
                    </div>
                    <div className="text-purple-500 text-3xl">🎓</div>
                  </div>
                </div>
                
                <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-yellow-500">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-600 text-sm">Rata-rata Skor Quiz</p>
                      <p className="text-3xl font-bold text-yellow-600">{reportData.overview.averageScore}%</p>
                      <p className="text-gray-500 text-xs mt-1">{reportData.overview.quizAttempts} percobaan</p>
                    </div>
                    <div className="text-yellow-500 text-3xl">📊</div>
                  </div>
                </div>
              </div>

              {/* Charts placeholder */}
              <div className="grid lg:grid-cols-2 gap-8">
                <div className="bg-white p-6 rounded-lg shadow-lg">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Pendaftaran Pengguna (30 hari)</h3>
                  <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
                    <p className="text-gray-500">Chart: User Registration Trend</p>
                  </div>
                </div>
                
                <div className="bg-white p-6 rounded-lg shadow-lg">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Completion Rate per Kursus</h3>
                  <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
                    <p className="text-gray-500">Chart: Course Completion Rates</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* User Progress Report */}
          {reportType === 'users' && (
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800">Progress Pengguna</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nama</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Kursus</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Progress</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Aktivitas Terakhir</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {reportData.userProgress.map((user, index) => (
                      <tr key={index}>
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{user.name}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{user.course}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                              <div className="bg-emerald-600 h-2 rounded-full" style={{width: `${user.progress}%`}}></div>
                            </div>
                            <span className="text-sm font-medium text-gray-900">{user.progress}%</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">{new Date(user.lastActivity).toLocaleDateString('id-ID')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Course Statistics */}
          {reportType === 'courses' && (
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800">Statistik Kursus</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Kursus</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Terdaftar</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Selesai</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Completion Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {reportData.courseStats.map((course, index) => (
                      <tr key={index}>
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{course.course}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{course.enrolled}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{course.completed}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <div className="w-20 bg-gray-200 rounded-full h-2 mr-2">
                              <div className="bg-emerald-600 h-2 rounded-full" style={{width: `${course.completion_rate}%`}}></div>
                            </div>
                            <span className="text-sm font-medium text-gray-900">{course.completion_rate}%</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Quiz Performance */}
          {reportType === 'quizzes' && (
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800">Performa Quiz</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quiz</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Percobaan</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rata-rata Skor</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Pass Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {reportData.quizPerformance.map((quiz, index) => (
                      <tr key={index}>
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{quiz.quiz}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{quiz.attempts}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{quiz.avg_score}%</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            quiz.pass_rate >= 80 ? 'bg-green-100 text-green-800' :
                            quiz.pass_rate >= 70 ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {quiz.pass_rate}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      </section>
    </>
  );
}
