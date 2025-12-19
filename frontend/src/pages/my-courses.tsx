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
        return (
          <span className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium inline-flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Selesai
          </span>
        )
      case 'active':
        return (
          <span className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-medium inline-flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
            Berlangsung
          </span>
        )
      case 'paused':
        return <span className="bg-yellow-500 text-white px-3 py-1 rounded-full text-sm font-medium">⏸️ Ditunda</span>
      default:
        return (
          <span className="inline-flex items-center gap-1.5 bg-gray-500 text-white px-3 py-1 rounded-full text-sm font-medium">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Unknown
          </span>
        )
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
            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-yellow-400 via-yellow-300 to-yellow-200 bg-clip-text text-transparent inline-flex items-center gap-4">
              <svg className="w-16 h-16 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              Kursus Saya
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
            <div className="flex justify-center mb-2">
              <svg className="w-10 h-10 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div className="text-3xl font-bold text-white mb-1">{stats.totalEnrolled}</div>
            <div className="text-blue-200 text-sm">Total Kursus</div>
          </div>
          
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 text-center">
            <div className="flex justify-center mb-2">
              <svg className="w-10 h-10 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="text-3xl font-bold text-green-400 mb-1">{stats.completed}</div>
            <div className="text-blue-200 text-sm">Selesai</div>
          </div>
          
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 text-center">
            <div className="flex justify-center mb-2">
              <svg className="w-10 h-10 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
            </div>
            <div className="text-3xl font-bold text-yellow-400 mb-1">{stats.inProgress}</div>
            <div className="text-blue-200 text-sm">Berlangsung</div>
          </div>
          
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 text-center">
            <div className="flex justify-center mb-2">
              <svg className="w-10 h-10 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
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
                          <span className="text-sm text-blue-300 bg-blue-500/20 px-3 py-1 rounded-full inline-flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            {enrollment.course.duration}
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
                      <div className="flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        Didaftar: {formatDate(enrollment.enrolledAt)}
                      </div>
                      <div>🕐 Akses terakhir: {formatDate(enrollment.lastAccessedAt)}</div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="lg:w-48 flex flex-col gap-3">
                    {enrollment.status !== 'completed' && (
                      <Link href={`/courses/${enrollment.courseId}`}>
                        <button className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 transform hover:scale-105 transition-all duration-300 shadow-lg inline-flex items-center justify-center gap-2">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                          </svg>
                          Lanjutkan Belajar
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
                        <svg className="w-5 h-5 group-hover:animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                        </svg>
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
              <button className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-blue-900 px-8 py-4 rounded-xl font-bold hover:from-yellow-600 hover:to-yellow-700 transform hover:scale-105 transition-all duration-300 shadow-lg inline-flex items-center gap-3">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                Jelajahi Kursus
              </button>
            </Link>
            <Link href="/dashboard">
              <button className="border-2 border-yellow-400 text-yellow-400 px-8 py-4 rounded-xl font-semibold hover:bg-yellow-400 hover:text-blue-900 transform hover:scale-105 transition-all duration-300 inline-flex items-center gap-3">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                Kembali ke Dashboard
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
