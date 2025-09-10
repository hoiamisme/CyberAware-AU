// src/pages/dashboard.tsx
import { useState, useEffect } from 'react';
import Header from '../components/Header';
import { useAuth } from '../contexts/AuthContext';
import Link from 'next/link';

export default function Dashboard() {
  const { user, isAuthenticated } = useAuth();
  const [userStats, setUserStats] = useState({
    coursesEnrolled: 3,
    coursesCompleted: 1,
    totalProgress: 65,
    lastActivity: 'Menyelesaikan quiz "Dasar-dasar Keamanan Siber"',
    achievements: ['Pemula Cyber Security', 'Quiz Master'],
    nextDeadline: 'Tugas Forensik Digital - 25 Agustus 2025'
  });

  return (
    <>
      <Header />
      
      {/* Welcome Section */}
      <section className="bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-yellow-400 mb-2">
              Selamat Datang, {user?.name || 'Prajurit'}! 👋
            </h1>
            <p className="text-blue-200 text-xl">
              Dashboard Pembelajaran Cyber-Aware TNI AU
            </p>
            <p className="text-yellow-300 text-sm mt-2 italic">
              "Swa Bhuwana Paksa" - Melindungi Angkasa Indonesia
            </p>
          </div>
        </div>
      </section>

      {/* Stats Overview */}
      <section className="py-8 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-blue-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Kursus Diikuti</p>
                  <p className="text-3xl font-bold text-blue-600">{userStats.coursesEnrolled}</p>
                </div>
                <div className="text-blue-500 text-3xl">📚</div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-green-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Kursus Selesai</p>
                  <p className="text-3xl font-bold text-green-600">{userStats.coursesCompleted}</p>
                </div>
                <div className="text-green-500 text-3xl">✅</div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-yellow-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Progress Total</p>
                  <p className="text-3xl font-bold text-yellow-600">{userStats.totalProgress}%</p>
                </div>
                <div className="text-yellow-500 text-3xl">📊</div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-purple-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Pencapaian</p>
                  <p className="text-3xl font-bold text-purple-600">{userStats.achievements.length}</p>
                </div>
                <div className="text-purple-500 text-3xl">🏆</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-3 gap-8">
            
            {/* Recent Activity */}
            <div className="lg:col-span-2">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Aktivitas Terbaru</h2>
              
              <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Aktivitas Terakhir</h3>
                <div className="space-y-4">
                  <div className="flex items-center space-x-4 p-4 bg-green-50 rounded-lg">
                    <div className="text-green-500 text-2xl">✅</div>
                    <div>
                      <p className="font-medium text-gray-800">{userStats.lastActivity}</p>
                      <p className="text-gray-600 text-sm">2 jam yang lalu</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4 p-4 bg-blue-50 rounded-lg">
                    <div className="text-blue-500 text-2xl">📖</div>
                    <div>
                      <p className="font-medium text-gray-800">Membaca materi "Teknik Social Engineering"</p>
                      <p className="text-gray-600 text-sm">1 hari yang lalu</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4 p-4 bg-yellow-50 rounded-lg">
                    <div className="text-yellow-500 text-2xl">🏆</div>
                    <div>
                      <p className="font-medium text-gray-800">Mendapat badge "Quiz Master"</p>
                      <p className="text-gray-600 text-sm">3 hari yang lalu</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Continue Learning */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Lanjutkan Belajar</h3>
                <div className="space-y-4">
                  <div className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-800">Forensik Digital Lanjutan</h4>
                      <span className="text-sm text-gray-600">Progress: 75%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                      <div className="bg-blue-600 h-2 rounded-full" style={{width: '75%'}}></div>
                    </div>
                    <Link href="/courses/forensik-digital" className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                      Lanjutkan →
                    </Link>
                  </div>
                  
                  <div className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-800">Keamanan Jaringan Dasar</h4>
                      <span className="text-sm text-gray-600">Progress: 45%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                      <div className="bg-green-600 h-2 rounded-full" style={{width: '45%'}}></div>
                    </div>
                    <Link href="/courses/keamanan-jaringan" className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                      Lanjutkan →
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Quick Actions */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Aksi Cepat</h3>
                <div className="space-y-3">
                  <Link 
                    href="/courses" 
                    className="block w-full bg-blue-600 text-white py-2 px-4 rounded-lg text-center hover:bg-blue-700 transition-colors"
                  >
                    📚 Jelajahi Kursus
                  </Link>
                  <Link 
                    href="/my-courses" 
                    className="block w-full bg-green-600 text-white py-2 px-4 rounded-lg text-center hover:bg-green-700 transition-colors"
                  >
                    📖 Kursus Saya
                  </Link>
                  <Link 
                    href="/test-profile" 
                    className="block w-full bg-purple-600 text-white py-2 px-4 rounded-lg text-center hover:bg-purple-700 transition-colors"
                  >
                    👤 Edit Profil
                  </Link>
                </div>
              </div>

              {/* Achievements */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Pencapaian Terbaru</h3>
                <div className="space-y-3">
                  {userStats.achievements.map((achievement, index) => (
                    <div key={index} className="flex items-center space-x-3 p-3 bg-yellow-50 rounded-lg">
                      <div className="text-yellow-500 text-xl">🏆</div>
                      <span className="text-sm font-medium text-gray-800">{achievement}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Upcoming Deadline */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Deadline Mendatang</h3>
                <div className="p-3 bg-red-50 rounded-lg border-l-4 border-red-500">
                  <p className="text-sm font-medium text-gray-800">{userStats.nextDeadline}</p>
                  <p className="text-xs text-red-600 mt-1">5 hari lagi</p>
                </div>
              </div>

              {/* Platform Info */}
              <div className="bg-gradient-to-br from-blue-900 to-indigo-900 text-white rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4">Tentang Platform</h3>
                <p className="text-blue-200 text-sm mb-4">
                  Platform pembelajaran keamanan siber terdepan untuk TNI Angkatan Udara dalam melindungi kedaulatan digital Indonesia.
                </p>
                <div className="text-center">
                  <p className="text-yellow-300 text-sm font-semibold italic">
                    "Swa Bhuwana Paksa"
                  </p>
                  <p className="text-blue-200 text-xs mt-1">
                    Melindungi Angkasa Indonesia
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
