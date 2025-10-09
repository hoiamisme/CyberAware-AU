import React, { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import MainHeader from '../components/MainHeader'
import Certificate from '../components/Certificate'
import { useAuth } from '../contexts/AuthContext'
import { getValidToken } from '../utils/tokenUtils'
import { apiRequest } from '../lib/api'
import { getLevelBadge, getLevelLabel } from '../utils/courseUtils'

interface CourseProgress {
  id: number
  courseId: number
  course: {
    id: number
    title: string
    description: string
    level: string
    duration: string
    chapters: any[]
    quizzes: any[]
  }
  progress: number
  completedChapters: number
  totalChapters: number
  completedQuizzes: number
  totalQuizzes: number
  lastAccessedAt: string
  enrolledAt: string
  status: 'active' | 'completed' | 'paused'
  hasCertificate?: boolean
}

interface Stats {
  totalEnrolled: number
  completed: number
  inProgress: number
  averageProgress: number
  totalStudyTime: number
}

function MyCourses() {
  const [enrollments, setEnrollments] = useState<CourseProgress[]>([])
  const [stats, setStats] = useState<Stats>({
    totalEnrolled: 0,
    completed: 0,
    inProgress: 0,
    averageProgress: 0,
    totalStudyTime: 0
  })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showCertificate, setShowCertificate] = useState(false)
  const [selectedCourse, setSelectedCourse] = useState<CourseProgress | null>(null)
  const { isAuthenticated, isLoading: authLoading, user } = useAuth()
  const router = useRouter()

  const fetchMyCoursesData = useCallback(async () => {
    try {
      const token = getValidToken()
      if (!token) {
        router.push('/login')
        return
      }

      // Fetch real data from API
      const response = await fetch('/api/enrollments/me', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        const enrollments = await response.json()
        
        // Transform real data to CourseProgress format
        const courseProgressData: CourseProgress[] = enrollments.map((enrollment: any) => {
          // Calculate chapters progress based on actual data
          const totalChapters = 3; // Since our course has 3 chapters
          const completedChapters = Math.floor((enrollment.progressPct || 0) / 100 * totalChapters);
          
          return {
            id: enrollment.id,
            courseId: enrollment.courseId,
            course: {
              id: enrollment.course.id,
              title: enrollment.course.title,
              description: enrollment.course.description,
              level: 'beginner',
              duration: '4 minggu',
              chapters: [],
              quizzes: []
            },
            progress: enrollment.progressPct || 0,
            completedChapters: completedChapters,
            totalChapters: totalChapters,
            completedQuizzes: enrollment.progressPct >= 100 ? 1 : 0,
            totalQuizzes: 1,
            lastAccessedAt: new Date().toISOString(),
            enrolledAt: enrollment.enrolledAt || new Date().toISOString(),
            status: enrollment.progressPct === 100 ? 'completed' : 
                    enrollment.progressPct > 0 ? 'active' : 'active',
            // Only show certificate if progress is 100% AND hasCertificate is true
            hasCertificate: (enrollment.progressPct === 100 && enrollment.hasCertificate) || false
          }
        })

        setEnrollments(courseProgressData)
        
        // Calculate stats from real data
        const totalEnrolled = courseProgressData.length
        const completed = courseProgressData.filter(e => e.status === 'completed').length
        const inProgress = courseProgressData.filter(e => e.status === 'active').length
        const averageProgress = totalEnrolled > 0 ? 
          Math.round(courseProgressData.reduce((sum, e) => sum + e.progress, 0) / totalEnrolled) : 0

        setStats({
          totalEnrolled,
          completed,
          inProgress,
          averageProgress,
          totalStudyTime: 0 // Set to 0 since we don't track this yet
        })
      } else {
        // If API fails or no enrollments, show empty state
        setEnrollments([])
        setStats({
          totalEnrolled: 0,
          completed: 0,
          inProgress: 0,
          averageProgress: 0,
          totalStudyTime: 0
        })
      }
    } catch (error) {
      console.error('Error fetching my courses:', error)
      setError('Failed to load your courses')
      // Set empty data on error
      setEnrollments([])
      setStats({
        totalEnrolled: 0,
        completed: 0,
        inProgress: 0,
        averageProgress: 0,
        totalStudyTime: 0
      })
    } finally {
      setIsLoading(false)
    }
  }, [router])

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login')
      return
    }
    if (!authLoading && isAuthenticated) {
      fetchMyCoursesData()
    }
  }, [isAuthenticated, authLoading, router, fetchMyCoursesData])

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <span className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium">✅ Selesai</span>
      case 'active':
        return <span className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-medium">🎯 Berlangsung</span>
      case 'paused':
        return <span className="bg-yellow-500 text-white px-3 py-1 rounded-full text-sm font-medium">⏸️ Ditunda</span>
      default:
        return <span className="bg-gray-500 text-white px-3 py-1 rounded-full text-sm font-medium">❓ Unknown</span>
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('id-ID', { 
      day: 'numeric', 
      month: 'long', 
      year: 'numeric' 
    })
  }

  const getProgressColor = (progress: number) => {
    if (progress === 100) return 'bg-green-500'
    if (progress >= 75) return 'bg-blue-500'
    if (progress >= 50) return 'bg-yellow-500'
    if (progress >= 25) return 'bg-orange-500'
    return 'bg-red-500'
  }

  const handleShowCertificate = (enrollment: CourseProgress) => {
    setSelectedCourse(enrollment)
    setShowCertificate(true)
  }

  const handleCloseCertificate = () => {
    setShowCertificate(false)
    setSelectedCourse(null)
  }

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-900 via-blue-800 to-purple-900">
        <MainHeader />
        <div className="pt-20 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="w-20 h-20 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
            <p className="text-xl text-white font-medium">Memuat kursus Anda...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-900 via-blue-800 to-purple-900">
      <MainHeader />
      
      {/* Page Header */}
      <div className="pt-24 pb-8 relative z-10">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-yellow-400 via-yellow-300 to-yellow-200 bg-clip-text text-transparent">
              📚 Kursus Saya
            </h1>
            <p className="text-xl text-blue-200 max-w-3xl mx-auto leading-relaxed">
              Pantau progress pembelajaran dan lanjutkan perjalanan Anda dalam menguasai keamanan siber
            </p>
          </div>

          {/* User Info */}
          <div className="text-center mb-8">
            <div className="bg-gradient-to-r from-blue-600/50 to-purple-600/50 backdrop-blur-md rounded-2xl p-6 max-w-2xl mx-auto border border-white/20">
              <h2 className="text-2xl font-bold text-white mb-2">
                {user?.rank || 'Letnan'} {user?.name || 'Demo User TNI AU'}
              </h2>
              <p className="text-blue-200">
                {user?.unit || 'Unit Siber TNI AU'} • {user?.role || 'Peserta'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="container mx-auto px-4 mb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 text-center">
            <div className="text-4xl mb-2">📊</div>
            <div className="text-3xl font-bold text-white mb-1">{stats.totalEnrolled}</div>
            <div className="text-blue-200 text-sm">Total Kursus</div>
          </div>
          
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 text-center">
            <div className="text-4xl mb-2">✅</div>
            <div className="text-3xl font-bold text-green-400 mb-1">{stats.completed}</div>
            <div className="text-blue-200 text-sm">Selesai</div>
          </div>
          
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 text-center">
            <div className="text-4xl mb-2">🎯</div>
            <div className="text-3xl font-bold text-yellow-400 mb-1">{stats.inProgress}</div>
            <div className="text-blue-200 text-sm">Berlangsung</div>
          </div>
          
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 text-center">
            <div className="text-4xl mb-2">📈</div>
            <div className="text-3xl font-bold text-blue-400 mb-1">{stats.averageProgress}%</div>
            <div className="text-blue-200 text-sm">Rata-rata Progress</div>
          </div>
        </div>
      </div>

      {/* Courses List */}
      <div className="container mx-auto px-4 pb-20">
        <div className="space-y-6">
          {enrollments.map((enrollment, index) => (
            <div
              key={enrollment.id}
              className="bg-white/10 backdrop-blur-md rounded-2xl shadow-xl border border-white/20 hover:border-yellow-400/50 transition-all duration-300 hover:shadow-yellow-500/20"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="p-6">
                <div className="flex flex-col lg:flex-row gap-6">
                  
                  {/* Course Info */}
                  <div className="flex-1">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-2xl font-bold text-white mb-2 hover:text-yellow-300 transition-colors">
                          {enrollment.course.title}
                        </h3>
                        <p className="text-blue-200 mb-3 leading-relaxed">
                          {enrollment.course.description}
                        </p>
                        <div className="flex flex-wrap gap-2 mb-4">
                          <span className={`text-sm px-3 py-1 rounded-full font-medium ${getLevelBadge(enrollment.course.level)}`}>
                            Level: {getLevelLabel(enrollment.course.level)}
                          </span>
                          <span className="text-sm text-blue-300 bg-blue-500/20 px-3 py-1 rounded-full">
                            ⏱️ {enrollment.course.duration}
                          </span>
                          {getStatusBadge(enrollment.status)}
                        </div>
                      </div>
                    </div>

                    {/* Progress Section */}
                    <div className="bg-white/5 rounded-xl p-4 mb-4">
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-white font-semibold">Progress Keseluruhan</span>
                        <span className="text-yellow-400 font-bold text-lg">{enrollment.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-3 mb-4">
                        <div 
                          className={`h-3 rounded-full transition-all duration-500 ${getProgressColor(enrollment.progress)}`}
                          style={{ width: `${enrollment.progress}%` }}
                        ></div>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-blue-400">
                            {enrollment.completedChapters}/{enrollment.totalChapters}
                          </div>
                          <div className="text-blue-200 text-sm">Bab Selesai</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-purple-400">
                            {enrollment.completedQuizzes}/{enrollment.totalQuizzes}
                          </div>
                          <div className="text-blue-200 text-sm">Quiz Selesai</div>
                        </div>
                      </div>
                    </div>

                    {/* Timeline Info */}
                    <div className="text-sm text-blue-300 space-y-1">
                      <div>📅 Didaftar: {formatDate(enrollment.enrolledAt)}</div>
                      <div>🕐 Akses terakhir: {formatDate(enrollment.lastAccessedAt)}</div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="lg:w-48 flex flex-col gap-3">
                    {enrollment.status !== 'completed' && (
                      <Link href={`/courses/${enrollment.courseId}`}>
                        <button className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 transform hover:scale-105 transition-all duration-300 shadow-lg">
                          🚀 Lanjutkan Belajar
                        </button>
                      </Link>
                    )}
                    
                    <Link href={`/courses/${enrollment.courseId}`}>
                      <button className="w-full bg-gradient-to-r from-purple-500 to-purple-600 text-white py-3 rounded-xl font-semibold hover:from-purple-600 hover:to-purple-700 transform hover:scale-105 transition-all duration-300 shadow-lg">
                        📋 Detail Kursus
                      </button>
                    </Link>

                    {enrollment.hasCertificate && enrollment.status === 'completed' && enrollment.progress === 100 && (
                      <button 
                        onClick={() => handleShowCertificate(enrollment)}
                        className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 text-white py-3 rounded-xl font-semibold hover:from-yellow-600 hover:to-yellow-700 transform hover:scale-105 transition-all duration-300 shadow-lg flex items-center justify-center gap-2 group"
                      >
                        <span className="text-xl group-hover:animate-bounce">🏆</span>
                        <span>Unduh Sertifikat</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-yellow-500/20 to-yellow-400/20 backdrop-blur-md border-t border-white/20 py-16">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-3xl font-bold mb-4 text-white">Ingin Menambah Kursus Lagi?</h3>
          <p className="text-blue-200 mb-8 max-w-2xl mx-auto leading-relaxed">
            Terus tingkatkan kemampuan keamanan siber Anda dengan mengikuti lebih banyak kursus yang tersedia
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/courses">
              <button className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-blue-900 px-8 py-4 rounded-xl font-bold hover:from-yellow-600 hover:to-yellow-700 transform hover:scale-105 transition-all duration-300 shadow-lg">
                🔍 Jelajahi Kursus
              </button>
            </Link>
            <Link href="/dashboard">
              <button className="border-2 border-yellow-400 text-yellow-400 px-8 py-4 rounded-xl font-semibold hover:bg-yellow-400 hover:text-blue-900 transform hover:scale-105 transition-all duration-300">
                🏠 Kembali ke Dashboard
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* Certificate Modal */}
      {showCertificate && selectedCourse && (
        <Certificate
          courseTitle={selectedCourse.course.title}
          completedDate={selectedCourse.lastAccessedAt}
          courseId={selectedCourse.courseId}
          onClose={handleCloseCertificate}
        />
      )}
    </div>
  )
}

export default MyCourses
