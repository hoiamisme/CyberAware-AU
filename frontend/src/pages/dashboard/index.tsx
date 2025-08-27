// src/pages/dashboard/index.tsx
import React, { useState, useEffect } from 'react'
import Link from 'next/link'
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

interface Stats {
  totalCourses: number
  completedCourses: number
  totalProgress: number
  totalEbooks: number
}

interface UserStatus {
  isActive: boolean
  lastLogin: string
  averageStudyTime: number
}

interface CyberThreatVideo {
  title: string
  description: string
  thumbnail: string
  url: string
}

interface RecommendedCourse {
  id: number
  title: string
  description: string
  level: string
  duration: string
}

interface RecommendedEbook {
  id: number
  title: string
  author: string
  category: string
  description: string
}

export default function Dashboard() {
  const { user, isAuthenticated } = useAuth()
  const { enrollments } = useEnrollment()
  const router = useRouter()
  
  // Get token from localStorage for API calls
  const [token, setToken] = useState<string | null>(null)
  
  useEffect(() => {
    const storedToken = localStorage.getItem('token') || localStorage.getItem('demo-token')
    setToken(storedToken)
  }, [])
  
  // Existing state
  const [recentActivities, setRecentActivities] = useState<Activity[]>([])
  const [stats, setStats] = useState<Stats>({
    totalCourses: 0,
    completedCourses: 0,
    totalProgress: 0,
    totalEbooks: 0
  })

  // New state for dashboard enhancements
  const [userStatus, setUserStatus] = useState<UserStatus>({
    isActive: true,
    lastLogin: new Date().toISOString(),
    averageStudyTime: 0
  })
  const [dailyTip, setDailyTip] = useState<string>('')
  const [cyberThreatVideo, setCyberThreatVideo] = useState<CyberThreatVideo>({
    title: '',
    description: '',
    thumbnail: '',
    url: ''
  })
  const [recommendedCourses, setRecommendedCourses] = useState<RecommendedCourse[]>([])
  const [recommendedEbooks, setRecommendedEbooks] = useState<RecommendedEbook[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
    
    if (enrollments.length === 0) return
    
    // Calculate stats
    const completed = enrollments.filter(e => e.status === 'completed' || e.progress === 100).length
    const inProgress = enrollments.filter(e => e.progress > 0 && e.status !== 'completed' && e.progress < 100).length
    const totalProgress = enrollments.length > 0 
      ? Math.round(enrollments.reduce((sum, e) => sum + e.progress, 0) / enrollments.length)
      : 0

    setStats({
      totalCourses: enrollments.length,
      completedCourses: completed,
      totalProgress,
      totalEbooks: 0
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
    loadDashboardInsights()
  }, [isAuthenticated, enrollments])

  const loadDashboardInsights = async () => {
    if (!token) return

    try {
      setLoading(true)
      const response = await fetch('/api/user/dashboard-insights', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        const data = await response.json()
        setUserStatus(data.userStatus)
        setDailyTip(data.dailyTip)
        setCyberThreatVideo(data.cyberThreatVideo)
        setRecommendedCourses(data.recommendedCourses)
        setRecommendedEbooks(data.recommendedEbooks)
      } else {
        console.error('Failed to load dashboard insights')
      }
    } catch (error) {
      console.error('Error loading dashboard insights:', error)
    } finally {
      setLoading(false)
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
                    <h3 className="text-lg font-semibold text-gray-800">Kursus Diikuti</h3>
                    <p className="text-3xl font-bold text-blue-600">{stats.totalCourses}</p>
                  </div>
                  <span className="text-4xl">📚</span>
                </div>
              </div>
            </Link>

            <Link href="/achievements" className="block">
              <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-green-500 hover:shadow-xl transition-all duration-300 cursor-pointer">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">Kursus Selesai</h3>
                    <p className="text-3xl font-bold text-green-600">{stats.completedCourses}</p>
                  </div>
                  <span className="text-4xl">🏆</span>
                </div>
              </div>
            </Link>

            <Link href="/progress-tracking" className="block">
              <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-yellow-500 hover:shadow-xl transition-all duration-300 cursor-pointer">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">Progress Rata-rata</h3>
                    <p className="text-3xl font-bold text-yellow-600">{stats.totalProgress}%</p>
                  </div>
                  <span className="text-4xl">📊</span>
                </div>
              </div>
            </Link>

            <Link href="/ebooks" className="block">
              <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-purple-500 hover:shadow-xl transition-all duration-300 cursor-pointer">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">E-books Tersedia</h3>
                    <p className="text-3xl font-bold text-purple-600">{stats.totalEbooks}</p>
                  </div>
                  <span className="text-4xl">📖</span>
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
      <section className="py-8 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-8">
            
            {/* Quick Actions */}
            <div className="bg-white p-6 rounded-lg shadow-lg">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                <span className="mr-3 text-3xl">⚡</span>
                Menu Cepat
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <Link href="/courses" className="group">
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200 hover:bg-blue-100 transition-all duration-300 group-hover:shadow-md">
                    <div className="text-2xl mb-2">📚</div>
                    <h3 className="font-semibold text-blue-800 group-hover:text-blue-900">
                      Jelajahi Kursus
                    </h3>
                    <p className="text-blue-600 text-sm">
                      Temukan kursus keamanan siber terbaru
                    </p>
                  </div>
                </Link>

                <Link href="/kursus-saya" className="group">
                  <div className="p-4 bg-green-50 rounded-lg border border-green-200 hover:bg-green-100 transition-all duration-300 group-hover:shadow-md">
                    <div className="text-2xl mb-2">🎯</div>
                    <h3 className="font-semibold text-green-800 group-hover:text-green-900">
                      Kursus Saya
                    </h3>
                    <p className="text-green-600 text-sm">
                      Lanjutkan pembelajaran Anda
                    </p>
                  </div>
                </Link>

                <Link href="/ebooks" className="group">
                  <div className="p-4 bg-purple-50 rounded-lg border border-purple-200 hover:bg-purple-100 transition-all duration-300 group-hover:shadow-md">
                    <div className="text-2xl mb-2">📖</div>
                    <h3 className="font-semibold text-purple-800 group-hover:text-purple-900">
                      Digital Library
                    </h3>
                    <p className="text-purple-600 text-sm">
                      Akses e-book dan materi digital
                    </p>
                  </div>
                </Link>

                <Link href="/simple-profile" className="group">
                  <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200 hover:bg-yellow-100 transition-all duration-300 group-hover:shadow-md">
                    <div className="text-2xl mb-2">👤</div>
                    <h3 className="font-semibold text-yellow-800 group-hover:text-yellow-900">
                      Profil Saya
                    </h3>
                    <p className="text-yellow-600 text-sm">
                      Update informasi pribadi
                    </p>
                  </div>
                </Link>
              </div>
            </div>

            {/* Recent Activities */}
            <div className="bg-white p-6 rounded-lg shadow-lg">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                <span className="mr-3 text-3xl">📋</span>
                Aktivitas Terbaru
              </h2>
              {recentActivities.length > 0 ? (
                <div className="space-y-4">
                  {recentActivities.map((activity, index) => (
                    <div key={activity.id} className="flex items-center p-3 bg-gray-50 rounded-lg border">
                      <div className="mr-3 text-2xl">
                        {activity.type === 'completed' ? '✅' : '📖'}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-800">{activity.title}</h3>
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-sm text-gray-600">{activity.time}</span>
                          <div className="flex items-center">
                            <span className="text-sm text-gray-600 mr-2">Progress:</span>
                            <div className="w-20 bg-gray-200 rounded-full h-2">
                              <div 
                                className={`h-2 rounded-full ${
                                  activity.progress === 100 ? 'bg-green-500' : 'bg-blue-500'
                                }`}
                                style={{ width: `${activity.progress}%` }}
                              ></div>
                            </div>
                            <span className="text-sm text-gray-600 ml-2">{activity.progress}%</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-6xl mb-4">📚</div>
                  <p className="text-gray-600 mb-4">Belum ada aktivitas pembelajaran</p>
                  <Link href="/courses">
                    <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                      Mulai Belajar Sekarang
                    </button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* TNI AU Footer */}
      <footer className="bg-blue-900 text-white py-8">
        <div className="container mx-auto px-4 text-center">
          <div className="mb-4">
            <h3 className="text-xl font-bold text-yellow-400 mb-2">Cyber-Aware TNI AU</h3>
            <p className="text-blue-200">
              Sistem Pembelajaran Keamanan Siber Tentara Nasional Indonesia Angkatan Udara
            </p>
          </div>
          <div className="border-t border-blue-700 pt-4">
            <p className="text-blue-300 text-sm">
              © 2025 TNI AU - Pengembangan Kapabilitas Keamanan Siber
            </p>
          </div>
        </div>
      </footer>
    </>
  )
}
