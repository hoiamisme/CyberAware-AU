// src/pages/pimpinan/dashboard.tsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/router';
import { getValidToken } from '../../utils/tokenUtils';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

interface Statistics {
  summary: {
    totalUsers: number;
    totalCourses: number;
    totalCertificates: number;
    completionRate: number;
    activeUsers: number;
  };
  courses: Array<{
    courseId: number;
    courseName: string;
    level: string;
    totalEnrolled: number;
    completed: number;
    completionRate: number;
    averageQuizScore: number;
    totalQuizAttempts: number;
  }>;
  recentActivity: {
    newEnrollments: number;
    newCertificates: number;
    quizAttempts: number;
  };
  generatedAt: string;
}

export default function PimpinanDashboard() {
  const { user, isAuthenticated, isLoading: authLoading, logout } = useAuth();
  const router = useRouter();
  const [statistics, setStatistics] = useState<Statistics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
      return;
    }

    if (user && user.role !== 'pimpinan') {
      router.push('/dashboard');
      return;
    }

    if (user && user.role === 'pimpinan') {
      fetchStatistics();
    }
  }, [user, isAuthenticated, authLoading, router]);

  const fetchStatistics = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      const token = getValidToken();
      const response = await fetch('/api/pimpinan/statistics', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch statistics');
      }

      const data = await response.json();
      setStatistics(data);
    } catch (err) {
      setError('Gagal memuat statistik');
      console.error('Error fetching statistics:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    console.log('[LOGOUT] Logging out pimpinan user...');
    logout();
    router.push('/login');
  };

  const exportReport = async () => {
    setIsExporting(true);
    
    try {
      const token = getValidToken();
      console.log('[EXPORT] Calling export-report API...');
      
      const response = await fetch('/api/pimpinan/export-report', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('[EXPORT ERROR] API response:', errorData);
        throw new Error(errorData.message || 'Failed to export report');
      }

      const data = await response.json();
      console.log('[EXPORT SUCCESS] Data received:', data);
      
      // Generate PDF with the data (data is already in correct format)
      generatePDF(data);
    } catch (err) {
      console.error('[EXPORT ERROR] Failed to export report:', err);
      alert(`❌ Gagal mengekspor laporan: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setIsExporting(false);
    }
  };

  const generatePDF = (data: any) => {
    try {
      console.log('[PDF] Starting PDF generation with data:', data);
      
      // Validate data
      if (!data || !data.summary || !data.courses) {
        console.error('[PDF ERROR] Invalid data structure:', data);
        alert('❌ Data tidak valid untuk generate PDF');
        return;
      }

      const pdf = new jsPDF();
      const pageWidth = pdf.internal.pageSize.getWidth();
      
      // Header
      pdf.setFontSize(18);
      pdf.setFont('helvetica', 'bold');
      pdf.text('LAPORAN CYBER AWARENESS', pageWidth / 2, 20, { align: 'center' });
      pdf.text('TNI ANGKATAN UDARA', pageWidth / 2, 28, { align: 'center' });
      
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Tanggal: ${new Date().toLocaleDateString('id-ID', { 
        day: '2-digit', 
        month: 'long', 
        year: 'numeric' 
      })}`, pageWidth / 2, 35, { align: 'center' });
      
      // Line separator
      pdf.setLineWidth(0.5);
      pdf.line(14, 40, pageWidth - 14, 40);
      
      // Summary Section
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('RINGKASAN STATISTIK', 14, 48);
      
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      let yPos = 56;
      
      pdf.text(`Total Pengguna Aktif: ${data.summary.totalUsers} personel`, 20, yPos);
      yPos += 7;
      pdf.text(`Total Program Kursus: ${data.summary.totalCourses} program`, 20, yPos);
      yPos += 7;
      pdf.text(`Sertifikat Diterbitkan: ${data.summary.totalCertificates} sertifikat`, 20, yPos);
      yPos += 7;
      pdf.text(`Tingkat Penyelesaian: ${data.summary.completionRate}%`, 20, yPos);
      yPos += 7;
      pdf.text(`Pengguna Aktif: ${data.summary.activeUsers} personel`, 20, yPos);
      yPos += 12;
      
      // Course Statistics Table
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text('STATISTIK DETAIL PER KURSUS', 14, yPos);
      yPos += 5;
      
      // Prepare course data for table
      const courseData = data.courses.map((course: any) => [
        course.courseName,
        course.level.toUpperCase(),
        course.totalEnrolled.toString(),
        course.completed.toString(),
        `${course.completionRate}%`,
        course.totalQuizAttempts.toString(),
        course.averageQuizScore ? `${Math.round(course.averageQuizScore)}%` : 'N/A'
      ]);
      
      autoTable(pdf, {
        startY: yPos,
        head: [['Nama Kursus', 'Level', 'Terdaftar', 'Selesai', 'Rate', 'Quiz', 'Avg Score']],
        body: courseData,
        theme: 'grid',
        headStyles: { 
          fillColor: [41, 128, 185], 
          textColor: 255, 
          fontStyle: 'bold',
          fontSize: 9
        },
        styles: { 
          fontSize: 8, 
          cellPadding: 2,
          overflow: 'linebreak'
        },
        columnStyles: {
          0: { cellWidth: 60 },
          1: { cellWidth: 22 },
          2: { cellWidth: 20 },
          3: { cellWidth: 18 },
          4: { cellWidth: 18 },
          5: { cellWidth: 18 },
          6: { cellWidth: 24 }
        }
      });
      
      // Get position after table
      const finalY = (pdf as any).lastAutoTable.finalY + 10;
      
      // Recent Activity Section
      if (finalY < 250) { // Check if there's space on current page
        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'bold');
        pdf.text('AKTIVITAS 7 HARI TERAKHIR', 14, finalY);
        
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'normal');
        let activityY = finalY + 8;
        pdf.text(`- Pendaftaran Baru: ${data.recentActivity.newEnrollments} pendaftaran`, 20, activityY);
        activityY += 7;
        pdf.text(`- Sertifikat Baru: ${data.recentActivity.newCertificates} sertifikat`, 20, activityY);
        activityY += 7;
        pdf.text(`- Percobaan Quiz: ${data.recentActivity.quizAttempts} percobaan`, 20, activityY);
      }
      
      // Footer
      const pageHeight = pdf.internal.pageSize.getHeight();
      pdf.setFontSize(8);
      pdf.setTextColor(128);
      pdf.text('Dokumen ini dihasilkan secara otomatis oleh Sistem Cyber Awareness TNI AU', pageWidth / 2, pageHeight - 10, { align: 'center' });
      pdf.text(`Dicetak pada: ${new Date().toLocaleString('id-ID')}`, pageWidth / 2, pageHeight - 6, { align: 'center' });
      
      // Save PDF
      const fileName = `Laporan-CyberAware-${new Date().toISOString().split('T')[0]}.pdf`;
      pdf.save(fileName);
      console.log('[PDF SUCCESS] PDF saved:', fileName);
      alert('✅ Laporan berhasil diunduh!');
      
    } catch (error) {
      console.error('[PDF ERROR] Failed to generate PDF:', error);
      alert('❌ Gagal membuat PDF. Silakan coba lagi.');
    }
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-white text-xl">Memuat dashboard...</div>
      </div>
    );
  }

  if (!statistics) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-white text-xl">Gagal memuat data</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 shadow-2xl">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Dashboard Pimpinan</h1>
              <p className="text-blue-100">Monitoring & Laporan Cyber Awareness TNI AU</p>
            </div>
            <div className="text-right">
              <div className="text-white font-semibold">{user?.name}</div>
              <div className="text-blue-200 text-sm">{user?.rank} - {user?.unit}</div>
              <button
                onClick={handleLogout}
                className="mt-2 px-4 py-1 text-sm bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors shadow-md"
              >
                🚪 Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
            <div className="text-blue-100 text-sm font-semibold mb-2">Total Users</div>
            <div className="text-4xl font-bold">{statistics.summary.totalUsers}</div>
            <div className="text-blue-200 text-xs mt-2">Pengguna Aktif</div>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
            <div className="text-green-100 text-sm font-semibold mb-2">Total Courses</div>
            <div className="text-4xl font-bold">{statistics.summary.totalCourses}</div>
            <div className="text-green-200 text-xs mt-2">Kursus Tersedia</div>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
            <div className="text-purple-100 text-sm font-semibold mb-2">Total Certificates</div>
            <div className="text-4xl font-bold">{statistics.summary.totalCertificates}</div>
            <div className="text-purple-200 text-xs mt-2">Sertifikat Diterbitkan</div>
          </div>

          <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg p-6 text-white">
            <div className="text-orange-100 text-sm font-semibold mb-2">Completion Rate</div>
            <div className="text-4xl font-bold">{statistics.summary.completionRate}%</div>
            <div className="text-orange-200 text-xs mt-2">Tingkat Penyelesaian</div>
          </div>

          <div className="bg-gradient-to-br from-cyan-500 to-cyan-600 rounded-xl shadow-lg p-6 text-white">
            <div className="text-cyan-100 text-sm font-semibold mb-2">Active Users</div>
            <div className="text-4xl font-bold">{statistics.summary.activeUsers}</div>
            <div className="text-cyan-200 text-xs mt-2">User Terdaftar di Kursus</div>
          </div>
        </div>

        {/* Export Button */}
        <div className="flex justify-end mb-6">
          <button
            onClick={exportReport}
            disabled={isExporting}
            className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-8 py-3 rounded-xl font-semibold hover:from-green-600 hover:to-emerald-700 transition-all duration-300 transform hover:scale-105 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
          >
            {isExporting ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Generating...</span>
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span>Export Report (PDF)</span>
              </>
            )}
          </button>
        </div>

        {/* Course Statistics Table */}
        <div className="bg-white rounded-xl shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4">
            <h2 className="text-xl font-bold text-white">Statistik Per Kursus</h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Nama Kursus</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase">Level</th>
                  <th className="px-6 py-3 text-center text-xs font-semibold text-gray-700 uppercase">Total Peserta</th>
                  <th className="px-6 py-3 text-center text-xs font-semibold text-gray-700 uppercase">Selesai</th>
                  <th className="px-6 py-3 text-center text-xs font-semibold text-gray-700 uppercase">Completion Rate</th>
                  <th className="px-6 py-3 text-center text-xs font-semibold text-gray-700 uppercase">Avg Quiz Score</th>
                  <th className="px-6 py-3 text-center text-xs font-semibold text-gray-700 uppercase">Total Quiz Attempts</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {statistics.courses.map((course, index) => (
                  <tr key={course.courseId} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{course.courseName}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        course.level === 'beginner' ? 'bg-green-100 text-green-700' :
                        course.level === 'intermediate' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {course.level}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-center text-gray-900 font-semibold">{course.totalEnrolled}</td>
                    <td className="px-6 py-4 text-sm text-center text-gray-900">{course.completed}</td>
                    <td className="px-6 py-4 text-sm text-center">
                      <div className="flex items-center justify-center">
                        <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                          <div 
                            className={`h-2 rounded-full ${
                              course.completionRate >= 80 ? 'bg-green-500' :
                              course.completionRate >= 50 ? 'bg-yellow-500' :
                              'bg-red-500'
                            }`}
                            style={{ width: `${course.completionRate}%` }}
                          ></div>
                        </div>
                        <span className="font-semibold text-gray-700">{course.completionRate}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-center text-gray-900">{course.averageQuizScore.toFixed(1)}</td>
                    <td className="px-6 py-4 text-sm text-center text-gray-900">{course.totalQuizAttempts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="mt-8 bg-white rounded-xl shadow-2xl p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Aktivitas 7 Hari Terakhir</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="text-blue-600 font-semibold text-sm">Pendaftaran Baru</div>
              <div className="text-3xl font-bold text-blue-700 mt-2">{statistics.recentActivity.newEnrollments}</div>
            </div>
            <div className="bg-green-50 rounded-lg p-4">
              <div className="text-green-600 font-semibold text-sm">Sertifikat Diterbitkan</div>
              <div className="text-3xl font-bold text-green-700 mt-2">{statistics.recentActivity.newCertificates}</div>
            </div>
            <div className="bg-purple-50 rounded-lg p-4">
              <div className="text-purple-600 font-semibold text-sm">Quiz Attempts</div>
              <div className="text-3xl font-bold text-purple-700 mt-2">{statistics.recentActivity.quizAttempts}</div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-gray-400 text-sm">
          <p>Data diperbarui: {new Date(statistics.generatedAt).toLocaleString('id-ID')}</p>
          <p className="mt-2">© {new Date().getFullYear()} Cyber Awareness TNI AU - Confidential Report</p>
        </div>
      </div>
    </div>
  );
}
