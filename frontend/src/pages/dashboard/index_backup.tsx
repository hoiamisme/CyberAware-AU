// src/pages/dashboard/index.tsx
import React, { useState, useEffect } from 'react'
import Link from 'next/lin  const loadDashboardInsights = async () => {
    if (!token) return;

    try {
      setLoading(true);
      const response = await fetch('/api/user/dashboard-insights', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setUserStatus(data.userStatus);
        setDailyTip(data.dailyTip);
        setCyberThreatVideo(data.cyberThreatVideo);
        setRecommendedCourses(data.recommendedCourses);
        setRecommendedEbooks(data.recommendedEbooks);
      } else {
        console.error('Failed to load dashboard insights');
      }
    } catch (error) {
      console.error('Error loading dashboard insights:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUserStats = async () => {'
import { useRouter } from 'next/router'
import Header from '../../components/Header'
import { useAuth } from '../../contexts/AuthContext'
import { useEnrollment } from '../../contexts/EnrollmentContext'

interface Activity {
  id: number
  type: string
  title: string
  progress: number
  time: string
}

export default function Dashboard() {
  const { user, isAuthenticated } = useAuth()
  const { enrollments } = useEnrollment()
  const router = useRouter()
  const [stats, setStats] = useState({
    totalCourses: 0,
    completedCourses: 0,
    inProgressCourses: 0,
    totalEbooks: 0,
    totalProgress: 0
  })
  const [recentActivities, setRecentActivities] = useState<Activity[]>([])
  
  // New dashboard features state
  const [userStatus, setUserStatus] = useState({
    isActive: true,
    lastLogin: new Date().toISOString(),
    averageStudyTime: 0
  })
  const [dailyTip, setDailyTip] = useState('')
  const [cyberThreatVideo, setCyberThreatVideo] = useState({
    title: '',
    description: '',
    thumbnail: '',
    url: ''
  })
  const [recommendedCourses, setRecommendedCourses] = useState<any[]>([])
  const [recommendedEbooks, setRecommendedEbooks] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
    
    // Redirect admin to admin dashboard
    if (user?.role === 'admin') {
      router.push('/admin/dashboard')
      return
    }
    
    // Calculate stats for regular users
    const completed = enrollments.filter(e => e.status === 'completed' || e.progress === 100).length
    const inProgress = enrollments.filter(e => e.progress > 0 && e.status !== 'completed' && e.progress < 100).length
    const totalProgress = enrollments.length > 0 
      ? Math.round(enrollments.reduce((sum, e) => sum + e.progress, 0) / enrollments.length)
      : 0
    
    setStats({
      totalCourses: enrollments.length,
      completedCourses: completed,
      inProgressCourses: inProgress,
      totalEbooks: 0,
      totalProgress
    })
    
    // Set recent activities
    const activities = enrollments
      .sort((a, b) => new Date(b.enrolledAt).getTime() - new Date(a.enrolledAt).getTime())
      .slice(0, 5)
      .map(enrollment => ({
        id: enrollment.id,
        type: enrollment.progress === 100 ? 'completed' : 'progress',
        title: enrollment.course.title,
        progress: enrollment.progress,
        time: getTimeAgo(enrollment.enrolledAt)
      }))
    
    setRecentActivities(activities)
    
    // Fetch ebooks count
    fetchEbooksCount()
    
    // Load new dashboard features
    loadDashboardFeatures()
  }, [isAuthenticated, enrollments])

  // Load new dashboard features data
  const loadDashboardFeatures = async () => {
    setLoading(true)
    try {
      await Promise.all([
        loadUserStatus(),
        loadDailyTip(),
        loadCyberThreatVideo(),
        loadRecommendations()
      ])
    } catch (error) {
      console.error('Error loading dashboard features:', error)
    } finally {
      setLoading(false)
    }
  }

  // Load user status and study time
  const loadUserStatus = async () => {
    try {
      // Calculate average study time from enrollments
      const totalStudyTime = enrollments.reduce((total, enrollment) => {
        // Simulate study time based on progress (more realistic calculation can be added)
        return total + (enrollment.progress * 2) // 2 minutes per progress point
      }, 0)
      
      const averageStudyTime = enrollments.length > 0 ? Math.round(totalStudyTime / enrollments.length) : 0
      
      setUserStatus({
        isActive: true, // User is currently online
        lastLogin: new Date().toISOString(),
        averageStudyTime
      })
    } catch (error) {
      console.error('Error loading user status:', error)
    }
  }

  // Load daily security tip
  const loadDailyTip = async () => {
    const tips = [
      "🔐 Gunakan password yang kuat dengan kombinasi huruf, angka, dan simbol",
      "📧 Jangan pernah membuka lampiran email dari pengirim yang tidak dikenal",
      "🔄 Selalu update sistem operasi dan software ke versi terbaru",
      "🌐 Verifikasi URL sebelum memasukkan informasi sensitif",
      "📱 Aktifkan two-factor authentication (2FA) di semua akun penting",
      "💾 Backup data penting secara berkala ke tempat yang aman",
      "🚫 Hindari menggunakan Wi-Fi publik untuk aktivitas sensitif",
      "🔍 Periksa keaslian website sebelum melakukan transaksi online"
    ]
    
    // Get tip based on current day
    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24))
    const tipIndex = dayOfYear % tips.length
    setDailyTip(tips[tipIndex])
  }

  // Load cyber threat video
  const loadCyberThreatVideo = async () => {
    const videos = [
      {
        title: "Ancaman Ransomware Terkini 2025",
        description: "Pelajari tentang serangan ransomware terbaru dan cara melindungi sistem TNI AU",
        thumbnail: "🛡️",
        url: "#video-ransomware"
      },
      {
        title: "Phishing Attack pada Institusi Militer",
        description: "Analisis serangan phishing yang menargetkan personel militer dan cara menghindarinya",
        thumbnail: "🎣",
        url: "#video-phishing"
      },
      {
        title: "Keamanan IoT dalam Infrastruktur Pertahanan",
        description: "Tantangan keamanan Internet of Things dalam sistem pertahanan udara",
        thumbnail: "🌐",
        url: "#video-iot"
      }
    ]
    
    // Rotate video based on week
    const weekOfYear = Math.floor(Date.now() / (1000 * 60 * 60 * 24 * 7))
    const videoIndex = weekOfYear % videos.length
    setCyberThreatVideo(videos[videoIndex])
  }

  // Load course and ebook recommendations
  const loadRecommendations = async () => {
    try {
      // Get user's completed courses for recommendations
      const completedCourseIds = enrollments
        .filter(e => e.progress === 100)
        .map(e => e.course.id)
      
      // Simple recommendation: suggest courses not yet taken
      const allCourses = await fetch('/api/courses').then(res => res.json()).catch(() => [])
      const notTakenCourses = allCourses.filter((course: any) => 
        !enrollments.find(e => e.course.id === course.id)
      ).slice(0, 3)
      
      setRecommendedCourses(notTakenCourses)
      
      // Get recommended ebooks
      const allEbooks = await fetch('/api/ebooks').then(res => res.json()).catch(() => [])
      const recommendedEbooksData = allEbooks
        .filter((ebook: any) => ebook.isPublished)
        .sort(() => 0.5 - Math.random()) // Random selection
        .slice(0, 3)
      
      setRecommendedEbooks(recommendedEbooksData)
      
    } catch (error) {
      console.error('Error loading recommendations:', error)
    }
  }

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - date.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays === 1) return '1 hari yang lalu'
    if (diffDays < 7) return `${diffDays} hari yang lalu`
    if (diffDays < 30) return `${Math.ceil(diffDays / 7)} minggu yang lalu`
    return `${Math.ceil(diffDays / 30)} bulan yang lalu`
  }

  const fetchEbooksCount = async () => {
    try {
      const response = await fetch('/api/ebooks')
      if (response.ok) {
        const ebooks = await response.json()
        setStats(prev => ({ ...prev, totalEbooks: ebooks.length }))
      }
    } catch (error) {
      console.error('Error fetching ebooks:', error)
    }
  }

  if (!isAuthenticated) {
    return null
  }

  return (
    <>
      <Header />
      
      {/* Welcome Section with TNI AU Branding */}
      <section className="bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-yellow-400 mb-2">
              Selamat Datang, {user?.rank} {user?.name || 'Prajurit'}! 👋
            </h1>
            <p className="text-blue-200 text-xl">
              Dashboard Pembelajaran Cyber-Aware TNI AU
            </p>
            <p className="text-yellow-300 text-sm mt-2 italic">
              "Swa Bhuwana Paksa" - Melindungi Angkasa Indonesia
            </p>
            {user?.unit && (
              <p className="text-blue-200 text-sm mt-1">
                Unit: {user.unit} • Role: {user.role}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Stats Overview */}
      <section className="py-8 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <Link href="/learning-progress" className="block">
              <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-blue-500 hover:shadow-xl transition-all duration-300 cursor-pointer">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">Kursus Diikuti</p>
                    <p className="text-3xl font-bold text-blue-600">{stats.totalCourses}</p>
                  </div>
                  <div className="text-blue-500 text-3xl">📚</div>
                </div>
              </div>
            </Link>
            
            <Link href="/learning-progress" className="block">
              <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-green-500 hover:shadow-xl transition-all duration-300 cursor-pointer">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">Kursus Selesai</p>
                    <p className="text-3xl font-bold text-green-600">{stats.completedCourses}</p>
                  </div>
                  <div className="text-green-500 text-3xl">✅</div>
                </div>
              </div>
            </Link>
            
            <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-yellow-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Progress Total</p>
                  <p className="text-3xl font-bold text-yellow-600">{stats.totalProgress}%</p>
                </div>
                <div className="text-yellow-500 text-3xl">📊</div>
              </div>
            </div>
            
            <Link href="/learning-progress" className="block">
              <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-purple-500 hover:shadow-xl transition-all duration-300 cursor-pointer">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">Digital Resources</p>
                    <p className="text-3xl font-bold text-purple-600">{stats.totalEbooks}</p>
                  </div>
                  <div className="text-purple-500 text-3xl">📖</div>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Enhanced Dashboard Features */}
      <section className="py-8 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-4 gap-6 mb-8">
            
            {/* 1. User Status */}
            <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-lg shadow-lg border border-green-200">
              <h3 className="text-lg font-semibold text-green-800 mb-3 flex items-center">
                <span className="mr-2">🟢</span>
                Status Keaktifan
              </h3>
              <div className="space-y-2">
                <p className="text-green-700 font-medium">
                  {userStatus.isActive ? 'Sedang Aktif' : 'Offline'}
                </p>
                <p className="text-green-600 text-sm">
                  Terakhir login: {new Date(userStatus.lastLogin).toLocaleDateString('id-ID')}
                </p>
                <p className="text-green-600 text-sm">
                  Rata-rata belajar: {userStatus.averageStudyTime} menit/hari
                </p>
              </div>
            </div>

            {/* 2. Daily Security Tip */}
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-lg shadow-lg border border-blue-200">
              <h3 className="text-lg font-semibold text-blue-800 mb-3 flex items-center">
                <span className="mr-2">💡</span>
                Tips Keamanan Hari Ini
              </h3>
              <p className="text-blue-700 text-sm leading-relaxed">
                {dailyTip || 'Loading tip...'}
              </p>
              <div className="mt-3 text-xs text-blue-600">
                Tips diperbarui setiap hari • {new Date().toLocaleDateString('id-ID')}
              </div>
            </div>

            {/* 3. Cyber Threat Video */}
            <div className="bg-gradient-to-br from-red-50 to-red-100 p-6 rounded-lg shadow-lg border border-red-200">
              <h3 className="text-lg font-semibold text-red-800 mb-3 flex items-center">
                <span className="mr-2">🎥</span>
                Ancaman Cyber Terkini
              </h3>
              {cyberThreatVideo.title ? (
                <div>
                  <div className="text-3xl mb-2">{cyberThreatVideo.thumbnail}</div>
                  <p className="text-red-700 font-medium text-sm mb-1">
                    {cyberThreatVideo.title}
                  </p>
                  <p className="text-red-600 text-xs mb-3">
                    {cyberThreatVideo.description}
                  </p>
                  <button className="bg-red-600 text-white px-3 py-1 rounded text-xs hover:bg-red-700 transition-colors">
                    Tonton Video
                  </button>
                </div>
              ) : (
                <p className="text-red-600 text-sm">Loading video...</p>
              )}
            </div>

            {/* 4. Study Time Average */}
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-lg shadow-lg border border-purple-200">
              <h3 className="text-lg font-semibold text-purple-800 mb-3 flex items-center">
                <span className="mr-2">⏰</span>
                Waktu Belajar
              </h3>
              <div className="space-y-2">
                <div className="text-3xl font-bold text-purple-700">
                  {userStatus.averageStudyTime}
                  <span className="text-sm font-normal"> menit</span>
                </div>
                <p className="text-purple-600 text-sm">
                  Rata-rata per hari
                </p>
                <div className="w-full bg-purple-200 rounded-full h-2">
                  <div 
                    className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min((userStatus.averageStudyTime / 120) * 100, 100)}%` }}
                  ></div>
                </div>
                <p className="text-xs text-purple-500">
                  Target: 120 menit/hari
                </p>
              </div>
            </div>
          </div>

          {/* Recommendations Section */}
          <div className="grid lg:grid-cols-2 gap-6">
            
            {/* 5. Course Recommendations */}
            <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 p-6 rounded-lg shadow-lg border border-yellow-200">
              <h3 className="text-lg font-semibold text-yellow-800 mb-4 flex items-center">
                <span className="mr-2">🎯</span>
                Rekomendasi Materi Selanjutnya
              </h3>
              {loading ? (
                <p className="text-yellow-600">Loading recommendations...</p>
              ) : recommendedCourses.length > 0 ? (
                <div className="space-y-3">
                  {recommendedCourses.map((course, index) => (
                    <div key={course.id} className="bg-white p-3 rounded border border-yellow-200">
                      <h4 className="font-medium text-yellow-800 text-sm mb-1">
                        {course.title}
                      </h4>
                      <p className="text-yellow-600 text-xs mb-2">
                        Level: {course.level} • Durasi: {course.duration}
                      </p>
                      <Link href={`/courses/${course.id}`}>
                        <button className="bg-yellow-600 text-white px-3 py-1 rounded text-xs hover:bg-yellow-700 transition-colors">
                          Pelajari Sekarang
                        </button>
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-yellow-600 text-sm">
                  Selamat! Anda telah menyelesaikan semua kursus yang tersedia.
                </p>
              )}
            </div>

            {/* 6. E-book Recommendations */}
            <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 p-6 rounded-lg shadow-lg border border-indigo-200">
              <h3 className="text-lg font-semibold text-indigo-800 mb-4 flex items-center">
                <span className="mr-2">📚</span>
                E-book Rekomendasi
              </h3>
              {loading ? (
                <p className="text-indigo-600">Loading e-books...</p>
              ) : recommendedEbooks.length > 0 ? (
                <div className="space-y-3">
                  {recommendedEbooks.map((ebook, index) => (
                    <div key={ebook.id} className="bg-white p-3 rounded border border-indigo-200">
                      <h4 className="font-medium text-indigo-800 text-sm mb-1">
                        {ebook.title}
                      </h4>
                      <p className="text-indigo-600 text-xs mb-2">
                        Author: {ebook.author} • Category: {ebook.category}
                      </p>
                      <div className="flex space-x-2">
                        <Link href={`/ebooks/${ebook.id}`}>
                          <button className="bg-indigo-600 text-white px-3 py-1 rounded text-xs hover:bg-indigo-700 transition-colors">
                            Baca Sekarang
                          </button>
                        </Link>
                        <button className="bg-gray-500 text-white px-3 py-1 rounded text-xs hover:bg-gray-600 transition-colors">
                          Download
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-indigo-600 text-sm">
                  Belum ada e-book yang tersedia.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-3 gap-8">
            
            {/* Recent Activity & Continue Learning */}
            <div className="lg:col-span-2">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Aktivitas & Pembelajaran</h2>
              
              {/* Recent Activities */}
              <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Aktivitas Terbaru</h3>
                {recentActivities.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="text-4xl mb-2">📚</div>
                    <p className="text-gray-500 mb-4">Belum ada aktivitas pembelajaran</p>
                    <Link 
                      href="/courses"
                      className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Mulai Belajar Sekarang
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recentActivities.map((activity) => (
                      <div key={activity.id} className={`flex items-center space-x-4 p-4 rounded-lg ${
                        activity.type === 'completed' ? 'bg-green-50' : 'bg-blue-50'
                      }`}>
                        <div className={`text-2xl ${
                          activity.type === 'completed' ? 'text-green-500' : 'text-blue-500'
                        }`}>
                          {activity.type === 'completed' ? '✅' : '📖'}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-gray-800">
                            {activity.type === 'completed' 
                              ? `Menyelesaikan "${activity.title}"` 
                              : `Mempelajari "${activity.title}"`
                            }
                          </p>
                          <p className="text-gray-600 text-sm">
                            {activity.time} • Progress: {activity.progress}%
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Continue Learning */}
              {enrollments.length > 0 && (
                <div className="bg-white rounded-lg shadow-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Lanjutkan Belajar</h3>
                  <div className="space-y-4">
                    {enrollments
                      .filter(e => e.progress < 100 && e.progress > 0)
                      .slice(0, 3)
                      .map((enrollment) => (
                        <div key={enrollment.id} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium text-gray-800">{enrollment.course.title}</h4>
                            <span className="text-sm text-gray-600">Progress: {enrollment.progress}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                            <div 
                              className="bg-blue-600 h-2 rounded-full" 
                              style={{width: `${enrollment.progress}%`}}
                            ></div>
                          </div>
                          <Link 
                            href={`/courses/${enrollment.course.id}`} 
                            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                          >
                            Lanjutkan →
                          </Link>
                        </div>
                      ))
                    }
                  </div>
                </div>
              )}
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
                    href="/learning-progress" 
                    className="block w-full bg-green-600 text-white py-2 px-4 rounded-lg text-center hover:bg-green-700 transition-colors"
                  >
                    📖 Kursus Saya
                  </Link>
                  <Link 
                    href="/ebooks" 
                    className="block w-full bg-purple-600 text-white py-2 px-4 rounded-lg text-center hover:bg-purple-700 transition-colors"
                  >
                    � E-Book
                  </Link>
                  <Link 
                    href="/simple-profile" 
                    className="block w-full bg-gray-600 text-white py-2 px-4 rounded-lg text-center hover:bg-gray-700 transition-colors"
                  >
                    👤 Edit Profil
                  </Link>
                </div>
              </div>

              {/* Admin Panel (if user is admin) */}
              {user?.role === 'admin' && (
                <div className="bg-white rounded-lg shadow-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">⚙️ Panel Admin</h3>
                  <div className="space-y-3">
                    <Link 
                      href="/admin/courses" 
                      className="flex items-center p-3 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
                    >
                      <span className="text-xl mr-3">📚</span>
                      <div>
                        <div className="font-medium text-gray-800 text-sm">Kelola Kursus</div>
                        <div className="text-xs text-gray-600">CRUD kursus dan materi</div>
                      </div>
                    </Link>
                    
                    <Link 
                      href="/admin/users" 
                      className="flex items-center p-3 bg-yellow-50 rounded-lg hover:bg-yellow-100 transition-colors"
                    >
                      <span className="text-xl mr-3">👥</span>
                      <div>
                        <div className="font-medium text-gray-800 text-sm">Kelola User</div>
                        <div className="text-xs text-gray-600">Manajemen pengguna</div>
                      </div>
                    </Link>
                    
                    <Link 
                      href="/admin/ebooks" 
                      className="flex items-center p-3 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
                    >
                      <span className="text-xl mr-3">📚</span>
                      <div>
                        <div className="font-medium text-gray-800 text-sm">Kelola E-Book</div>
                        <div className="text-xs text-gray-600">Upload & manage ebooks</div>
                      </div>
                    </Link>
                    
                    <Link 
                      href="/multi-login-test" 
                      className="flex items-center p-3 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors"
                    >
                      <span className="text-xl mr-3">🔄</span>
                      <div>
                        <div className="font-medium text-gray-800 text-sm">Test Multiple Sessions</div>
                        <div className="text-xs text-gray-600">Test login & profile update</div>
                      </div>
                    </Link>
                  </div>
                </div>
              )}

              {/* Platform Info - TNI AU Branding */}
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
  )
}
