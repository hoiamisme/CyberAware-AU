// src/pages/dashboard/index.tsx
import React, { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import MainHeader from '../../components/MainHeader'
import { useAuth } from '../../contexts/AuthContext'
import { getValidToken } from '../../utils/tokenUtils'

interface Stats {
  totalCourses: number
  completedCourses: number
  totalProgress: number
  totalEbooks: number
}

interface CourseDetail {
  id: number
  courseId: number
  title: string
  description: string
  progress: number
  status: 'active' | 'completed' | 'paused'
  category: string
  level: string
  enrolledAt: string
}

interface RecommendedCourse {
  id: number
  title: string
  description: string
  level: string
  category: string
}

interface WeeklyGoal {
  courseId: number
  title: string
  targetProgress: number
  currentProgress: number
  daysLeft: number
}

const Dashboard: React.FC = () => {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()
  
  const [stats, setStats] = useState<Stats>({
    totalCourses: 0,
    completedCourses: 0,
    totalProgress: 0,
    totalEbooks: 0
  })

  const [courseDetails, setCourseDetails] = useState<CourseDetail[]>([])
  const [recommendedCourses, setRecommendedCourses] = useState<RecommendedCourse[]>([])
  const [weeklyGoals, setWeeklyGoals] = useState<WeeklyGoal[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const loadDashboardData = useCallback(async () => {
    setIsLoading(true)
    try {
      const token = getValidToken()
      if (!token) {
        router.push('/login')
        return
      }
      
      // Load user enrollments
      const enrollmentsResponse = await fetch('/api/enrollments/me', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })
      
      if (enrollmentsResponse.ok) {
        const enrollments = await enrollmentsResponse.json()
        
        // Transform enrollments to course details format
        const courseDetailsData: CourseDetail[] = enrollments.map((enrollment: any) => ({
          id: enrollment.id,
          courseId: enrollment.courseId,
          title: enrollment.course.title,
          description: enrollment.course.description,
          progress: enrollment.progressPct || 0,
          status: enrollment.progressPct === 100 ? 'completed' : 
                  enrollment.progressPct > 0 ? 'active' : 'active',
          category: 'Cyber Security',
          level: 'Pemula',
          enrolledAt: enrollment.enrolledAt || new Date().toISOString()
        }))
        
        setCourseDetails(courseDetailsData)
        
        // Calculate stats from enrollments
        const totalCourses = enrollments.length
        const completedCourses = enrollments.filter((e: any) => e.progressPct === 100).length
        const totalProgress = totalCourses > 0 ? 
          Math.round(enrollments.reduce((sum: number, e: any) => sum + (e.progressPct || 0), 0) / totalCourses) : 0
        
        // Load total ebooks count
        const ebooksResponse = await fetch('/api/ebooks')
        let totalEbooks = 0
        if (ebooksResponse.ok) {
          const ebooks = await ebooksResponse.json()
          totalEbooks = ebooks.length
        }
        
        setStats({
          totalCourses,
          completedCourses,
          totalProgress,
          totalEbooks
        })

        // Load all available courses for recommendations
        const allCoursesResponse = await fetch('/api/courses')
        if (allCoursesResponse.ok) {
          const allCourses = await allCoursesResponse.json()
          
          // Filter courses that user hasn't enrolled in yet
          const enrolledCourseIds = enrollments.map((e: any) => e.courseId)
          const notEnrolledCourses = allCourses.filter((course: any) => !enrolledCourseIds.includes(course.id))
          
          // Set recommended courses (limit to 3)
          const recommendedCoursesData: RecommendedCourse[] = notEnrolledCourses.slice(0, 3).map((course: any) => ({
            id: course.id,
            title: course.title,
            description: course.description,
            level: 'Pemula',
            category: 'Cyber Security'
          }))
          
          setRecommendedCourses(recommendedCoursesData)
        }

        // Generate weekly goals based on active courses
        const activeCourses = courseDetailsData.filter(course => course.status === 'active' && course.progress < 100)
        const weeklyGoalsData: WeeklyGoal[] = activeCourses.slice(0, 3).map((course) => {
          const targetProgress = Math.min(course.progress + 30, 100) // Target to complete 30% more this week
          return {
            courseId: course.courseId,
            title: course.title,
            targetProgress,
            currentProgress: course.progress,
            daysLeft: 7 // Always 7 days for weekly goal
          }
        })
        
        setWeeklyGoals(weeklyGoalsData)

      } else {
        // If no enrollments or error, set empty data
        setCourseDetails([])
        setRecommendedCourses([])
        setWeeklyGoals([])
        setStats({
          totalCourses: 0,
          completedCourses: 0,
          totalProgress: 0,
          totalEbooks: 0
        })
      }
      
    } catch (error) {
      console.error('Error loading dashboard data:', error)
      // Set empty data on error
      setCourseDetails([])
      setRecommendedCourses([])
      setWeeklyGoals([])
      setStats({
        totalCourses: 0,
        completedCourses: 0,
        totalProgress: 0,
        totalEbooks: 0
      })
    } finally {
      setIsLoading(false)
    }
  }, [router])

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
    
    // Load real data from database
    loadDashboardData()
  }, [isAuthenticated, router, loadDashboardData])

  // Check if user is admin (for future use)
  const isAdmin = user?.role === 'admin'

  if (!isAuthenticated || isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900">
        <MainHeader />
        <div className="pt-20 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="w-20 h-20 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
            <p className="text-xl text-white font-medium">Memuat dashboard...</p>
          </div>
        </div>
      </div>
    )
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <span className="bg-green-500 text-white px-3 py-1 rounded-full text-xs font-medium">✅ Selesai</span>
      case 'active':
        return <span className="bg-blue-500 text-white px-3 py-1 rounded-full text-xs font-medium">📚 Berlangsung</span>
      case 'paused':
        return <span className="bg-yellow-500 text-white px-3 py-1 rounded-full text-xs font-medium">⏸️ Ditunda</span>
      default:
        return <span className="bg-gray-500 text-white px-3 py-1 rounded-full text-xs font-medium">❓ Unknown</span>
    }
  }

  const getProgressColor = (progress: number) => {
    if (progress === 100) return 'bg-green-500'
    if (progress >= 75) return 'bg-blue-500'
    if (progress >= 50) return 'bg-yellow-500'
    if (progress >= 25) return 'bg-orange-500'
    return 'bg-red-500'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900">
      <MainHeader />
      
      <div className="container mx-auto px-6 pt-24 pb-16">
        {/* Welcome Section */}
        <div className="text-center mb-8 bg-gradient-to-r from-blue-600/80 to-purple-600/80 backdrop-blur-md text-white py-12 rounded-2xl border border-blue-500/30">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-yellow-400 via-yellow-300 to-yellow-200 bg-clip-text text-transparent">
            👋 Selamat Datang, {user?.rank || 'Letnan'} {user?.name || 'Demo User TNI AU'}!
          </h1>
          <h2 className="text-xl md:text-2xl mb-4 text-blue-200">
            Dashboard Pembelajaran Cyber-Aware TNI AU
          </h2>
          <div className="text-lg italic text-yellow-300 font-semibold">
            &ldquo;Swa Bhuwana Paksa&rdquo;
          </div>
          
          {user?.unit && (
            <div className="mt-6 flex justify-center space-x-6">
              <div className="text-sm px-4 py-2 bg-blue-500/30 rounded-xl border border-blue-400/50">
                <span className="text-blue-200">Unit: </span>
                <span className="font-bold text-yellow-300">{user.unit}</span>
              </div>
              <div className="text-sm px-4 py-2 bg-purple-500/30 rounded-xl border border-purple-400/50">
                <span className="text-purple-200">Role: </span>
                <span className="font-bold text-yellow-300 capitalize">{user.role}</span>
              </div>
            </div>
          )}
        </div>

        {/* Stats Cards - Single Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* Kursus Diikuti */}
          <Link href="/dashboard/courses">
            <div className="group relative bg-gray-800/60 backdrop-blur-md p-6 rounded-xl border border-gray-600/50 hover:border-blue-400/50 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/20 cursor-pointer">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-gray-300 mb-2">Kursus Diikuti</h3>
                  <p className="text-3xl font-bold text-white">{stats.totalCourses}</p>
                </div>
                <div className="text-3xl">📚</div>
              </div>
            </div>
          </Link>

          {/* Kursus Selesai */}
          <div className="group relative bg-gray-800/60 backdrop-blur-md p-6 rounded-xl border border-gray-600/50 hover:border-green-400/50 transition-all duration-300 hover:shadow-lg hover:shadow-green-500/20">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-gray-300 mb-2">Kursus Selesai</h3>
                <p className="text-3xl font-bold text-green-400">{stats.completedCourses}</p>
              </div>
              <div className="text-3xl">🏆</div>
            </div>
          </div>

          {/* Progress Rata-rata */}
          <div className="group relative bg-gray-800/60 backdrop-blur-md p-6 rounded-xl border border-gray-600/50 hover:border-yellow-400/50 transition-all duration-300 hover:shadow-lg hover:shadow-yellow-500/20">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-gray-300 mb-2">Progress Rata-rata</h3>
                <p className="text-3xl font-bold text-yellow-400">{stats.totalProgress}%</p>
              </div>
              <div className="text-3xl">📊</div>
            </div>
          </div>

          {/* E-books Tersedia */}
          <Link href="/ebooks">
            <div className="group relative bg-gray-800/60 backdrop-blur-md p-6 rounded-xl border border-gray-600/50 hover:border-purple-400/50 transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/20 cursor-pointer">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-gray-300 mb-2">E-books Tersedia</h3>
                  <p className="text-3xl font-bold text-purple-400">{stats.totalEbooks}</p>
                </div>
                <div className="text-3xl">📖</div>
              </div>
            </div>
          </Link>
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-2 gap-6">
          
          {/* Left Column - Detail Kursus yang Diikuti */}
          <div className="space-y-6">
            
            {/* Detail Kursus yang Diikuti */}
            <div className="bg-gray-800/60 backdrop-blur-md rounded-xl border border-gray-600/50 p-6">
              <h3 className="text-xl font-bold text-cyan-400 mb-6 flex items-center">
                <span className="mr-3 text-2xl">📚</span>
                Detail Kursus yang Diikuti
              </h3>
              <div className="space-y-4 max-h-80 overflow-y-auto">
                {courseDetails.length > 0 ? (
                  courseDetails.map((course, index) => (
                    <div 
                      key={course.id} 
                      className="bg-gray-700/40 rounded-lg p-4 border border-gray-600/30 hover:border-cyan-400/50 transition-all duration-300"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h4 className="font-semibold text-white text-sm mb-1">{course.title}</h4>
                          <div className="flex items-center space-x-3 text-xs mb-2">
                            <span className="text-cyan-400">📂 {course.category}</span>
                            <span className="text-purple-400">📊 {course.level}</span>
                          </div>
                        </div>
                        {getStatusBadge(course.status)}
                      </div>
                      
                      <div className="mb-3">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-gray-300 text-xs">Progress:</span>
                          <span className="text-yellow-400 font-bold text-sm">{course.progress}%</span>
                        </div>
                        <div className="w-full bg-gray-600/50 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full transition-all duration-500 ${getProgressColor(course.progress)}`}
                            style={{ width: `${course.progress}%` }}
                          ></div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <Link href={`/courses/${course.courseId}`}>
                          <button className="px-3 py-1 bg-blue-500/30 text-blue-400 text-xs font-semibold rounded-full border border-blue-500/30 hover:bg-blue-500/50 hover:text-white transition-all duration-300">
                            📖 Lanjutkan
                          </button>
                        </Link>
                        {course.status === 'completed' && (
                          <button className="px-3 py-1 bg-green-500/30 text-green-400 text-xs font-semibold rounded-full border border-green-500/30">
                            📜 Sertifikat
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <div className="text-4xl mb-4">📚</div>
                    <p className="text-gray-400 mb-4">Belum ada kursus yang diikuti</p>
                    <Link href="/courses">
                      <button className="bg-blue-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-600 transition-colors">
                        Jelajahi Kursus
                      </button>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Status Keaktifan Pembelajaran */}
          <div className="space-y-6">
            
            {/* Status Keaktifan Pembelajaran */}
            <div className="bg-gray-800/60 backdrop-blur-md rounded-xl border border-gray-600/50 p-6">
              <h3 className="text-xl font-bold text-green-400 mb-6 flex items-center">
                <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse mr-3"></div>
                <span className="mr-3 text-2xl">📊</span>
                Status Keaktifan Pembelajaran
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-gray-700/30 rounded-lg border border-green-500/20">
                  <span className="text-green-300">Status:</span>
                  <span className="text-green-400 font-semibold flex items-center">
                    <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse mr-2"></span>
                    Sedang Aktif
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-700/30 rounded-lg border border-blue-500/20">
                  <span className="text-blue-300">Terakhir login:</span>
                  <span className="text-blue-400 font-semibold">{new Date().toLocaleDateString('id-ID')}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-700/30 rounded-lg border border-purple-500/20">
                  <span className="text-purple-300">Rata-rata belajar:</span>
                  <span className="text-purple-400 font-semibold">0 menit/hari</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-700/30 rounded-lg border border-yellow-500/20">
                  <span className="text-yellow-300">Kursus aktif:</span>
                  <span className="text-yellow-400 font-semibold">{courseDetails.filter(c => c.status === 'active').length} dari {stats.totalCourses}</span>
                </div>
              </div>
            </div>

            {/* Rekomendasi Kursus */}
            <div className="bg-gray-800/60 backdrop-blur-md rounded-xl border border-gray-600/50 p-6">
              <h3 className="text-xl font-bold text-orange-400 mb-6 flex items-center">
                <span className="mr-3 text-2xl">🎯</span>
                Rekomendasi Kursus Selanjutnya
              </h3>
              <div className="space-y-3">
                {recommendedCourses.length > 0 ? (
                  recommendedCourses.map((course) => (
                    <div key={course.id} className="bg-gray-700/30 rounded-lg p-3 border border-gray-600/30 hover:border-orange-400/50 transition-all duration-300">
                      <h4 className="font-semibold text-white text-sm mb-1">{course.title}</h4>
                      <p className="text-gray-300 text-xs mb-2 leading-relaxed">{course.description}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs bg-orange-500/20 text-orange-400 px-2 py-1 rounded-full border border-orange-500/30">
                            {course.level}
                          </span>
                          <span className="text-xs text-gray-400">{course.category}</span>
                        </div>
                        <Link href={`/courses/${course.id}`}>
                          <button className="px-3 py-1 bg-orange-500/30 text-orange-400 text-xs font-semibold rounded-full border border-orange-500/30 hover:bg-orange-500/50 hover:text-white transition-all duration-300">
                            📖 Lihat Detail
                          </button>
                        </Link>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6">
                    <div className="text-3xl mb-3">🎉</div>
                    <p className="text-gray-400 text-sm">Selamat! Anda telah mengikuti semua kursus yang tersedia.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Weekly Goals */}
            <div className="bg-gray-800/60 backdrop-blur-md rounded-xl border border-gray-600/50 p-6">
              <h3 className="text-xl font-bold text-purple-400 mb-6 flex items-center">
                <span className="mr-3 text-2xl">🗓️</span>
                Target Minggu Ini
              </h3>
              <div className="space-y-3">
                {weeklyGoals.length > 0 ? (
                  weeklyGoals.map((goal) => (
                    <div key={goal.courseId} className="bg-gray-700/30 rounded-lg p-3 border border-gray-600/30 hover:border-purple-400/50 transition-all duration-300">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold text-white text-sm">{goal.title}</h4>
                        <span className="text-xs bg-purple-500/20 text-purple-400 px-2 py-1 rounded-full border border-purple-500/30">
                          {goal.daysLeft} hari
                        </span>
                      </div>
                      
                      <div className="mb-2">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-gray-300 text-xs">Progress Target:</span>
                          <span className="text-purple-400 font-bold text-sm">{goal.currentProgress}% → {goal.targetProgress}%</span>
                        </div>
                        <div className="w-full bg-gray-600/50 rounded-full h-2 mb-1">
                          <div 
                            className="h-2 rounded-full bg-purple-500 transition-all duration-500"
                            style={{ width: `${goal.currentProgress}%` }}
                          ></div>
                        </div>
                        <div className="w-full bg-gray-600/50 rounded-full h-1">
                          <div 
                            className="h-1 rounded-full bg-purple-300/50 transition-all duration-500"
                            style={{ width: `${goal.targetProgress}%` }}
                          ></div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-400">
                          Butuh {goal.targetProgress - goal.currentProgress}% lagi
                        </span>
                        <Link href={`/courses/${goal.courseId}`}>
                          <button className="px-3 py-1 bg-purple-500/30 text-purple-400 text-xs font-semibold rounded-full border border-purple-500/30 hover:bg-purple-500/50 hover:text-white transition-all duration-300">
                            🚀 Lanjutkan
                          </button>
                        </Link>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6">
                    <div className="text-3xl mb-3">📋</div>
                    <p className="text-gray-400 text-sm mb-3">Belum ada target minggu ini.</p>
                    <Link href="/courses">
                      <button className="bg-purple-500 text-white px-3 py-2 rounded-lg text-xs hover:bg-purple-600 transition-colors">
                        Mulai Kursus Baru
                      </button>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
