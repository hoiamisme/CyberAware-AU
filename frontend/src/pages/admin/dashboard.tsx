// src/pages/admin/dashboard.tsx
import { useState, useEffect } from 'react';
import Header from '../../components/Header';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/router';
import Link from 'next/link';

export default function AdminDashboard() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  
  const [stats, setStats] = useState({
    totalUsers: 156,
    totalCourses: 12,
    totalQuizzes: 45,
    activeUsers: 89,
    completedCourses: 234,
    pendingApprovals: 8,
    systemHealth: 'Excellent'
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

  return (
    <>
      <Header />
      
      {/* Admin Header */}
      <section className="bg-gradient-to-r from-red-600 via-red-700 to-red-800 text-white py-8">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
              <p className="text-red-200">Selamat datang, Administrator {user?.name}</p>
            </div>
            <div className="text-red-200">
              <p className="text-sm">Status Sistem: <span className="text-green-300 font-semibold">{stats.systemHealth}</span></p>
              <p className="text-sm">Terakhir login: {new Date().toLocaleDateString('id-ID')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="py-8 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-blue-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Total Pengguna</p>
                  <p className="text-3xl font-bold text-blue-600">{stats.totalUsers}</p>
                  <p className="text-green-600 text-xs mt-1">+12 bulan ini</p>
                </div>
                <div className="text-blue-500 text-3xl">👥</div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-green-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Total Kursus</p>
                  <p className="text-3xl font-bold text-green-600">{stats.totalCourses}</p>
                  <p className="text-green-600 text-xs mt-1">+3 bulan ini</p>
                </div>
                <div className="text-green-500 text-3xl">📚</div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-yellow-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Pengguna Aktif</p>
                  <p className="text-3xl font-bold text-yellow-600">{stats.activeUsers}</p>
                  <p className="text-green-600 text-xs mt-1">Online hari ini</p>
                </div>
                <div className="text-yellow-500 text-3xl">⚡</div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-purple-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Pending Approval</p>
                  <p className="text-3xl font-bold text-purple-600">{stats.pendingApprovals}</p>
                  <p className="text-orange-600 text-xs mt-1">Perlu review</p>
                </div>
                <div className="text-purple-500 text-3xl">⏳</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-3 gap-8">
            
            {/* Quick Actions */}
            <div className="lg:col-span-2">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Aksi Cepat</h2>
              
              <div className="grid md:grid-cols-2 gap-6 mb-8">
                <Link href="/admin/courses/create" className="group">
                  <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200 group-hover:border-blue-500 transition-all duration-200">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-500 group-hover:text-white transition-all duration-200">
                        <span className="text-2xl">➕</span>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800">Tambah Kursus</h3>
                        <p className="text-gray-600 text-sm">Buat kursus baru</p>
                      </div>
                    </div>
                  </div>
                </Link>

                <Link href="/admin/ebooks" className="group">
                  <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200 group-hover:border-teal-500 transition-all duration-200">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center group-hover:bg-teal-500 group-hover:text-white transition-all duration-200">
                        <span className="text-2xl">📖</span>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800">Kelola E-Book</h3>
                        <p className="text-gray-600 text-sm">Upload & manage e-book</p>
                      </div>
                    </div>
                  </div>
                </Link>

                <Link href="/admin/quiz/create" className="group">
                  <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200 group-hover:border-green-500 transition-all duration-200">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center group-hover:bg-green-500 group-hover:text-white transition-all duration-200">
                        <span className="text-2xl">📝</span>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800">Buat Quiz</h3>
                        <p className="text-gray-600 text-sm">Tambah quiz baru</p>
                      </div>
                    </div>
                  </div>
                </Link>

                <Link href="/admin/users" className="group">
                  <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200 group-hover:border-purple-500 transition-all duration-200">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center group-hover:bg-purple-500 group-hover:text-white transition-all duration-200">
                        <span className="text-2xl">👥</span>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800">Kelola User</h3>
                        <p className="text-gray-600 text-sm">Manage pengguna</p>
                      </div>
                    </div>
                  </div>
                </Link>

                <Link href="/admin/reports" className="group">
                  <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200 group-hover:border-yellow-500 transition-all duration-200">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center group-hover:bg-yellow-500 group-hover:text-white transition-all duration-200">
                        <span className="text-2xl">📊</span>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800">Analitik & Laporan</h3>
                        <p className="text-gray-600 text-sm">Stats & insights</p>
                      </div>
                    </div>
                  </div>
                </Link>

                <Link href="/admin/settings" className="group">
                  <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200 group-hover:border-indigo-500 transition-all duration-200">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center group-hover:bg-indigo-500 group-hover:text-white transition-all duration-200">
                        <span className="text-2xl">⚙️</span>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800">Pengaturan Sistem</h3>
                        <p className="text-gray-600 text-sm">Config & settings</p>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>

              {/* Recent Activities */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Aktivitas Terbaru</h3>
                <div className="space-y-4">
                  <div className="flex items-center space-x-4 p-3 bg-blue-50 rounded-lg">
                    <div className="text-blue-500 text-xl">👤</div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-800">User baru mendaftar</p>
                      <p className="text-gray-600 text-sm">Letnan Budi Santoso - 5 menit lalu</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4 p-3 bg-green-50 rounded-lg">
                    <div className="text-green-500 text-xl">✅</div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-800">Kursus diselesaikan</p>
                      <p className="text-gray-600 text-sm">Keamanan Siber Dasar - Mayor Ahmad</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4 p-3 bg-yellow-50 rounded-lg">
                    <div className="text-yellow-500 text-xl">📝</div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-800">Quiz submission</p>
                      <p className="text-gray-600 text-sm">Forensik Digital - Kapten Sari</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* System Status */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Status Sistem</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Server Status</span>
                    <span className="text-green-600 font-medium">Online</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Database</span>
                    <span className="text-green-600 font-medium">Healthy</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Storage</span>
                    <span className="text-yellow-600 font-medium">75% Used</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Backup</span>
                    <span className="text-green-600 font-medium">Up to date</span>
                  </div>
                </div>
              </div>

              {/* Pending Approvals */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Perlu Persetujuan</h3>
                <div className="space-y-3">
                  <div className="p-3 bg-orange-50 rounded-lg border-l-4 border-orange-500">
                    <p className="text-sm font-medium text-gray-800">8 Pendaftaran baru</p>
                    <p className="text-xs text-orange-600">Menunggu verifikasi</p>
                  </div>
                  <div className="p-3 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                    <p className="text-sm font-medium text-gray-800">3 Kursus draft</p>
                    <p className="text-xs text-blue-600">Siap dipublikasi</p>
                  </div>
                  <div className="p-3 bg-purple-50 rounded-lg border-l-4 border-purple-500">
                    <p className="text-sm font-medium text-gray-800">5 Quiz review</p>
                    <p className="text-xs text-purple-600">Perlu validasi</p>
                  </div>
                </div>
              </div>

              {/* Quick Links */}
              <div className="bg-gradient-to-br from-blue-900 to-indigo-900 text-white rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4">Link Cepat</h3>
                <div className="space-y-3">
                  <Link href="/admin/backup" className="block text-blue-200 hover:text-white text-sm transition-colors">
                    💾 Backup System
                  </Link>
                  <Link href="/admin/logs" className="block text-blue-200 hover:text-white text-sm transition-colors">
                    📋 System Logs
                  </Link>
                  <Link href="/admin/security" className="block text-blue-200 hover:text-white text-sm transition-colors">
                    🔒 Security Settings
                  </Link>
                  <Link href="/admin/notifications" className="block text-blue-200 hover:text-white text-sm transition-colors">
                    🔔 Send Notifications
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
