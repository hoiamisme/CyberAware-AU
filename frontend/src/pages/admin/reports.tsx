// src/pages/admin/reports.tsx
import { useState, useEffect } from 'react';
import Header from '../../components/MainHeader';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/router';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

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

  const [userRegistrationData, setUserRegistrationData] = useState<{date: string, count: number}[]>([]);
  const [courseCompletionData, setCourseCompletionData] = useState<{courseTitle: string, completionRate: number}[]>([]);

  // Fetch statistics data
  const fetchStatistics = async () => {
    try {
      setIsLoading(true);
      setError('');
      
      const token = localStorage.getItem('cyber_token');
      if (!token || token === 'null' || token === 'undefined') {
        setError('No valid authentication token found');
        router.push('/login');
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
      
      // Fetch additional chart data
      await fetchChartData(token);
    } catch (error) {
      console.error('Error fetching statistics:', error);
      setError('Failed to load statistics data');
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch chart data for user registration and course completion
  const fetchChartData = async (token: string) => {
    if (!token || token === 'null' || token === 'undefined') {
      console.error('Invalid token provided to fetchChartData');
      return;
    }

    try {
      // Fetch user registration data
      const userRegResponse = await fetch('/api/admin/user-registration-stats', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (userRegResponse.ok) {
        const userRegData = await userRegResponse.json();
        setUserRegistrationData(userRegData);
      } else {
        const errorData = await userRegResponse.json();
        console.error('Error fetching user registration stats:', errorData);
      }

      // Fetch course completion data
      const courseCompResponse = await fetch('/api/admin/course-completion-stats', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (courseCompResponse.ok) {
        const courseCompData = await courseCompResponse.json();
        setCourseCompletionData(courseCompData);
      } else {
        const errorData = await courseCompResponse.json();
        console.error('Error fetching course completion stats:', errorData);
      }
    } catch (error) {
      console.error('Error fetching chart data:', error);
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

  const exportReport = async (format: 'pdf') => {
    if (format !== 'pdf') return;
    
    try {
      // Show loading state
      const originalText = 'Export PDF';
      const exportButton = document.querySelector('button[onclick*="exportReport"]') as HTMLButtonElement;
      if (exportButton) {
        exportButton.textContent = 'Generating PDF...';
        exportButton.disabled = true;
      }

      // Create PDF instance with better settings
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      
      // Add TNI AU Logo space (if you have logo, uncomment and adjust)
      // pdf.addImage(logoBase64, 'PNG', 20, 10, 30, 30);
      
      // Add header with better styling
      pdf.setFontSize(18);
      pdf.setFont('helvetica', 'bold');
      pdf.text('LAPORAN CYBERSECURITY LMS', pageWidth / 2, 25, { align: 'center' });
      
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'normal');
      pdf.text('TNI AU Cyber Division', pageWidth / 2, 35, { align: 'center' });
      
      // Add line separator
      pdf.setDrawColor(0, 102, 204);
      pdf.setLineWidth(0.5);
      pdf.line(20, 45, pageWidth - 20, 45);
      
      // Add report metadata
      const currentDate = new Date().toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
      
      pdf.setFontSize(10);
      pdf.text(`Tanggal Generate: ${currentDate}`, 20, 55);
      pdf.text(`Jenis Laporan: ${reportType}`, 20, 62);
      pdf.text(`Periode: ${dateRange}`, 20, 69);
      
      // Overview Section
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('RINGKASAN STATISTIK', 20, 85);
      
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'normal');
      let yPos = 98;
      
      // Create a nice table for overview stats
      const overviewData = [
        ['Total Pengguna', reportData.overview.totalUsers.toString()],
        ['Total Kursus', reportData.overview.totalCourses.toString()],
        ['Total Enrollment', reportData.overview.totalEnrollments.toString()],
        ['Total Quiz', reportData.overview.totalQuizzes.toString()]
      ];
      
      // Table header
      pdf.setFillColor(230, 230, 230);
      pdf.rect(20, yPos - 5, 80, 10, 'F');
      pdf.rect(100, yPos - 5, 60, 10, 'F');
      pdf.setFont('helvetica', 'bold');
      pdf.text('Kategori', 25, yPos);
      pdf.text('Jumlah', 105, yPos);
      yPos += 12;
      
      // Table data
      pdf.setFont('helvetica', 'normal');
      overviewData.forEach(([category, value]) => {
        pdf.text(category, 25, yPos);
        pdf.text(value, 105, yPos);
        yPos += 8;
      });
      
      yPos += 15;
      
      // Course Completion Section
      if (chartData.courseCompletion.length > 0) {
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.text('COMPLETION RATE PER KURSUS', 20, yPos);
        yPos += 15;
        
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'normal');
        
        chartData.courseCompletion.forEach((course) => {
          if (yPos > pageHeight - 30) {
            pdf.addPage();
            yPos = 20;
          }
          
          const completionBar = Math.floor(course.completionRate / 5); // Scale to fit
          pdf.text(`${course.name}:`, 25, yPos);
          pdf.text(`${course.completionRate}%`, 25, yPos + 7);
          
          // Draw completion bar
          pdf.setFillColor(76, 175, 80);
          pdf.rect(25, yPos + 2, completionBar, 3, 'F');
          pdf.setDrawColor(200, 200, 200);
          pdf.rect(25, yPos + 2, 20, 3);
          
          yPos += 18;
        });
        
        yPos += 10;
      }
      
      // User Registration Section
      if (chartData.userRegistration.length > 0) {
        if (yPos > pageHeight - 80) {
          pdf.addPage();
          yPos = 20;
        }
        
        pdf.setFontSize(14);
        pdf.setFont('helvetica', 'bold');
        pdf.text('STATISTIK PENDAFTARAN PENGGUNA', 20, yPos);
        yPos += 15;
        
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'normal');
        
        chartData.userRegistration.forEach((data) => {
          pdf.text(`${data.month}: ${data.users} pengguna baru`, 25, yPos);
          yPos += 8;
        });
      }
      
      // Add footer on last page
      const totalPages = pdf.internal.pages.length - 1;
      for (let i = 1; i <= totalPages; i++) {
        pdf.setPage(i);
        pdf.setFontSize(8);
        pdf.setFont('helvetica', 'normal');
        pdf.text(`Halaman ${i} dari ${totalPages}`, pageWidth - 40, pageHeight - 15);
        pdf.text('Generated by CyberAware AU - TNI AU Cyber Division', 20, pageHeight - 15);
        pdf.text(`© ${new Date().getFullYear()} TNI AU. All rights reserved.`, 20, pageHeight - 8);
      }
      
      // Generate filename and save
      const fileName = `Laporan_CyberAware_${reportType.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
      pdf.save(fileName);
      
      // Show success notification
      const notification = document.createElement('div');
      notification.innerHTML = `
        <div style="position: fixed; top: 20px; right: 20px; background: #10B981; color: white; padding: 16px 24px; border-radius: 8px; box-shadow: 0 10px 25px rgba(0,0,0,0.1); z-index: 1000; font-family: system-ui;">
          ✅ PDF berhasil diunduh!<br>
          <small>File: ${fileName}</small>
        </div>
      `;
      document.body.appendChild(notification);
      
      setTimeout(() => {
        document.body.removeChild(notification);
      }, 3000);
      
      // Reset button
      if (exportButton) {
        exportButton.textContent = originalText;
        exportButton.disabled = false;
      }
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      
      // Error notification
      const errorNotification = document.createElement('div');
      errorNotification.innerHTML = `
        <div style="position: fixed; top: 20px; right: 20px; background: #EF4444; color: white; padding: 16px 24px; border-radius: 8px; box-shadow: 0 10px 25px rgba(0,0,0,0.1); z-index: 1000; font-family: system-ui;">
          ❌ Gagal membuat PDF<br>
          <small>Silakan coba lagi</small>
        </div>
      `;
      document.body.appendChild(errorNotification);
      
      setTimeout(() => {
        document.body.removeChild(errorNotification);
      }, 3000);
      
      // Reset button
      const exportButton = document.querySelector('button[onclick*="exportReport"]') as HTMLButtonElement;
      if (exportButton) {
        exportButton.textContent = 'Export PDF';
        exportButton.disabled = false;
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
            
            <div className="mt-12 flex justify-center">
              <button
                onClick={() => exportReport('pdf')}
                className="group relative inline-flex items-center px-8 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-xl font-semibold text-white shadow-xl shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all duration-300 transform hover:scale-105 hover:-translate-y-1"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-teal-500 rounded-xl blur opacity-30 group-hover:opacity-50 transition-opacity duration-300"></div>
                <span className="relative z-10 flex items-center">
                  <span className="text-xl mr-3">📄</span>
                  Export PDF Report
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
                {/* User Registration Chart */}
                <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-xl rounded-2xl p-8 border border-slate-700/30">
                  <h3 className="text-xl font-semibold text-white mb-6 flex items-center">
                    <span className="w-6 h-6 bg-gradient-to-r from-blue-400 to-blue-600 rounded-lg flex items-center justify-center mr-3">
                      <span className="text-white text-sm">📈</span>
                    </span>
                    Pendaftaran Pengguna (30 hari)
                  </h3>
                  <div className="h-64 relative">
                    {userRegistrationData.length > 0 ? (
                      <div className="space-y-3 h-full overflow-y-auto">
                        {userRegistrationData.slice(0, 8).map((data, index) => (
                          <div key={index} className="flex items-center justify-between p-3 bg-slate-700/30 rounded-lg hover:bg-slate-600/30 transition-colors">
                            <span className="text-gray-300 text-sm">{new Date(data.date).toLocaleDateString('id-ID')}</span>
                            <div className="flex items-center space-x-3">
                              <div className="w-24 bg-slate-600 rounded-full h-2">
                                <div 
                                  className="bg-gradient-to-r from-blue-400 to-blue-600 h-2 rounded-full"
                                  style={{ width: `${Math.min((data.count / Math.max(...userRegistrationData.map(d => d.count))) * 100, 100)}%` }}
                                ></div>
                              </div>
                              <span className="text-blue-400 font-semibold text-sm w-8">{data.count}</span>
                            </div>
                          </div>
                        ))}
                        <div className="text-center pt-4">
                          <p className="text-gray-400 text-sm">
                            Total: {userRegistrationData.reduce((sum, d) => sum + d.count, 0)} pengguna baru
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="h-full bg-gradient-to-t from-slate-700/20 to-transparent rounded-xl flex flex-col items-center justify-center">
                        <div className="w-16 h-16 bg-slate-600/30 rounded-full flex items-center justify-center mb-4">
                          <span className="text-2xl opacity-50">📊</span>
                        </div>
                        <p className="text-gray-400 mb-2">Belum ada data pendaftaran</p>
                        <p className="text-gray-500 text-sm">Data akan muncul setelah ada pengguna baru</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Course Completion Chart */}
                <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-xl rounded-2xl p-8 border border-slate-700/30">
                  <h3 className="text-xl font-semibold text-white mb-6 flex items-center">
                    <span className="w-6 h-6 bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-lg flex items-center justify-center mr-3">
                      <span className="text-white text-sm">🎯</span>
                    </span>
                    Completion Rate per Kursus
                  </h3>
                  <div className="h-64 relative">
                    {courseCompletionData.length > 0 ? (
                      <div className="space-y-4 h-full overflow-y-auto">
                        {courseCompletionData.map((course, index) => (
                          <div key={index} className="p-4 bg-slate-700/30 rounded-lg hover:bg-slate-600/30 transition-colors">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="text-white font-medium text-sm truncate flex-1 mr-4">{course.courseTitle}</h4>
                              <span className="text-emerald-400 font-bold text-lg">{course.completionRate}%</span>
                            </div>
                            <div className="w-full bg-slate-600 rounded-full h-3">
                              <div 
                                className={`h-3 rounded-full transition-all duration-500 ${
                                  course.completionRate >= 80 ? 'bg-gradient-to-r from-emerald-400 to-green-500' :
                                  course.completionRate >= 60 ? 'bg-gradient-to-r from-yellow-400 to-orange-500' :
                                  'bg-gradient-to-r from-red-400 to-red-600'
                                }`}
                                style={{ width: `${course.completionRate}%` }}
                              ></div>
                            </div>
                            <div className="flex justify-between text-xs text-gray-400 mt-1">
                              <span>
                                {course.completionRate >= 80 ? '🟢 Excellent' :
                                 course.completionRate >= 60 ? '🟡 Good' : '🔴 Needs Improvement'}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="h-full bg-gradient-to-t from-slate-700/20 to-transparent rounded-xl flex flex-col items-center justify-center">
                        <div className="w-16 h-16 bg-slate-600/30 rounded-full flex items-center justify-center mb-4">
                          <span className="text-2xl opacity-50">🎯</span>
                        </div>
                        <p className="text-gray-400 mb-2">Belum ada data completion</p>
                        <p className="text-gray-500 text-sm">Data akan muncul setelah ada enrollment</p>
                      </div>
                    )}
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
