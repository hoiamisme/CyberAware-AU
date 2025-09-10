// src/pages/my-courses.tsx
import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import Header from '../components/Header'
import { useAuth } from '../contexts/AuthContext'

interface Enrollment {
  id: number
  courseId: number
  progress: number
  status: string
  enrolledAt: string
  course: {
    id: number
    title: string
    description: string
    level: string
    duration: string
    chapters: any[]
    quizzes: any[]
    _count: {
      chapters: number
      quizzes: number
    }
  }
}

export default function MyCourses() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const { isAuthenticated, isLoading: authLoading, user } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login')
      return
    }
    if (!authLoading && isAuthenticated) {
      fetchEnrollments()
    }
  }, [isAuthenticated, authLoading, router])

  const fetchEnrollments = async () => {
    setIsLoading(true)
    
    // Demo data for non-registered users
    if (!user?.email?.includes('@tni.au.mil.id')) {
      // Show demo enrollments
      const demoEnrollments: Enrollment[] = [
        {
          id: 1,
          courseId: 1,
          progress: 75,
          status: 'in_progress',
          enrolledAt: '2025-08-20T10:00:00Z',
          course: {
            id: 1,
            title: 'Dasar Keamanan Siber',
            description: 'Pelajari dasar-dasar keamanan siber untuk pemula',
            level: 'Pemula',
            duration: '3 jam',
            chapters: [],
            quizzes: [],
            _count: { chapters: 5, quizzes: 2 }
          }
        },
        {
          id: 2,
          courseId: 2,
          progress: 45,
          status: 'in_progress',
          enrolledAt: '2025-08-19T14:30:00Z',
          course: {
            id: 2,
            title: 'Forensik Digital',
            description: 'Teknik investigasi digital untuk mengungkap kejahatan cyber',
            level: 'Menengah',
            duration: '5 jam',
            chapters: [],
            quizzes: [],
            _count: { chapters: 7, quizzes: 3 }
          }
        }
      ]
      setEnrollments(demoEnrollments)
      setIsLoading(false)
      return
    }

    try {
      const token = localStorage.getItem('token')
      if (!token) {
        setEnrollments([])
        setIsLoading(false)
        return
      }

      const response = await fetch('/api/enrollments', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        setEnrollments(data)
      } else {
        setEnrollments([])
      }
    } catch (error) {
      console.error('Error fetching enrollments:', error)
      setEnrollments([])
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return 'bg-green-100 text-green-600 border-green-200'
      case 'in_progress':
        return 'bg-blue-100 text-blue-600 border-blue-200'
      case 'enrolled':
        return 'bg-yellow-100 text-yellow-600 border-yellow-200'
      default:
        return 'bg-gray-100 text-gray-600 border-gray-200'
    }
  }

  const getStatusText = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return '✅ Selesai'
      case 'in_progress':
        return '📚 Sedang Belajar'
      case 'enrolled':
        return '📝 Terdaftar'
      default:
        return status
    }
  }

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return 'bg-green-500'
    if (progress >= 50) return 'bg-blue-500'
    if (progress >= 20) return 'bg-yellow-500'
    return 'bg-red-500'
  }

  if (authLoading || isLoading) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-xl text-gray-600">Memuat kursus Anda...</p>
          </div>
        </div>
      </>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  return (
    <>
      <Header />
      
      {/* Page Header */}
      <section className="relative bg-gradient-to-r from-indigo-900 via-purple-900 to-pink-900 text-white py-20 overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0">
          <div className="absolute top-10 left-10 w-32 h-32 bg-yellow-400 rounded-full opacity-10 animate-pulse"></div>
          <div className="absolute top-32 right-20 w-24 h-24 bg-blue-400 rounded-full opacity-20 animate-bounce"></div>
          <div className="absolute bottom-20 left-1/4 w-20 h-20 bg-purple-400 rounded-full opacity-15 animate-ping"></div>
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center animate-fade-in-up">
            <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-yellow-400 to-yellow-200 bg-clip-text text-transparent">
              📖 Kursus Saya
            </h1>
            <p className="text-xl text-blue-200 max-w-2xl mx-auto">
              Pantau progress pembelajaran dan lanjutkan perjalanan cyber security Anda
            </p>
          </div>
        </div>
      </section>

      {/* My Courses Content */}
      <section className="py-16 bg-gradient-to-b from-gray-50 to-white min-h-screen">
        <div className="container mx-auto px-4">
          {enrollments.length === 0 ? (
            <div className="text-center py-20">
              <div className="bg-white rounded-3xl shadow-xl p-12 max-w-2xl mx-auto animate-fade-in">
                <div className="text-8xl mb-6">📚</div>
                <h3 className="text-3xl font-bold mb-4 text-gray-800">Belum Ada Kursus Terdaftar</h3>
                <p className="text-gray-600 mb-8 text-lg">
                  Anda belum mendaftar di kursus manapun. Jelajahi katalog kursus kami dan mulai perjalanan pembelajaran cyber security Anda.
                </p>
                <div className="flex justify-center space-x-4">
                  <Link href="/courses">
                    <button className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl">
                      🚀 Jelajahi Kursus
                    </button>
                  </Link>
                  <Link href="/beranda">
                    <button className="border-2 border-gray-300 text-gray-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-50 transform hover:scale-105 transition-all duration-300">
                      🏠 Kembali ke Beranda
                    </button>
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Stats Summary */}
              <div className="grid md:grid-cols-4 gap-6 mb-12 max-w-4xl mx-auto">
                <div className="bg-white rounded-2xl p-6 shadow-lg text-center border-t-4 border-blue-500">
                  <div className="text-3xl font-bold text-blue-600 mb-2">{enrollments.length}</div>
                  <div className="text-gray-600">Total Kursus</div>
                </div>
                <div className="bg-white rounded-2xl p-6 shadow-lg text-center border-t-4 border-green-500">
                  <div className="text-3xl font-bold text-green-600 mb-2">
                    {enrollments.filter(e => e.status.toLowerCase() === 'completed').length}
                  </div>
                  <div className="text-gray-600">Selesai</div>
                </div>
                <div className="bg-white rounded-2xl p-6 shadow-lg text-center border-t-4 border-yellow-500">
                  <div className="text-3xl font-bold text-yellow-600 mb-2">
                    {enrollments.filter(e => e.status.toLowerCase() === 'started' || e.status.toLowerCase() === 'in_progress').length}
                  </div>
                  <div className="text-gray-600">Sedang Belajar</div>
                </div>
                <div className="bg-white rounded-2xl p-6 shadow-lg text-center border-t-4 border-purple-500">
                  <div className="text-3xl font-bold text-purple-600 mb-2">
                    {Math.round(enrollments.reduce((acc, e) => acc + e.progress, 0) / enrollments.length) || 0}%
                  </div>
                  <div className="text-gray-600">Rata-rata Progress</div>
                </div>
              </div>

              {/* Course List */}
              <div className="max-w-4xl mx-auto">
                <h2 className="text-2xl font-bold text-gray-800 mb-8 text-center">
                  Daftar Kursus Anda
                </h2>
                
                <div className="space-y-6">
                  {enrollments.map((enrollment, index) => (
                    <div
                      key={enrollment.id}
                      className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border-l-4 border-blue-500 animate-fade-in"
                      style={{ animationDelay: `${index * 0.1}s` }}
                    >
                      <div className="p-6">
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                          
                          {/* Course Info */}
                          <div className="flex-1">
                            <div className="flex items-start gap-4">
                              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0">
                                <span className="text-2xl">🛡️</span>
                              </div>
                              <div className="flex-1">
                                <h3 className="text-xl font-bold text-gray-800 mb-2">
                                  {enrollment.course.title}
                                </h3>
                                <p className="text-gray-600 mb-3 line-clamp-2">
                                  {enrollment.course.description}
                                </p>
                                <div className="flex items-center gap-3 text-sm text-gray-500">
                                  <span>� {enrollment.course._count.chapters} Bab</span>
                                  <span>•</span>
                                  <span>📝 {enrollment.course._count.quizzes} Quiz</span>
                                  <span>•</span>
                                  <span className={`px-3 py-1 rounded-full border ${getStatusColor(enrollment.status)}`}>
                                    {getStatusText(enrollment.status)}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Progress & Actions */}
                          <div className="lg:w-80">
                            {/* Progress Bar */}
                            <div className="mb-4">
                              <div className="flex justify-between items-center mb-2">
                                <span className="text-sm font-medium text-gray-600">Progress</span>
                                <span className="text-sm font-bold text-gray-800">{enrollment.progress}%</span>
                              </div>
                              <div className="w-full bg-gray-200 rounded-full h-3">
                                <div
                                  className={`h-3 rounded-full transition-all duration-500 ${getProgressColor(enrollment.progress)}`}
                                  style={{ width: `${enrollment.progress}%` }}
                                ></div>
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-3">
                              <Link href={`/courses/${enrollment.course.id}`} className="flex-1">
                                <button className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-2 px-4 rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transform hover:scale-105 transition-all duration-300 text-sm">
                                  {enrollment.status.toLowerCase() === 'completed' ? '📖 Review' : '▶️ Lanjutkan'}
                                </button>
                              </Link>
                              {enrollment.status.toLowerCase() === 'completed' && (
                                <button className="bg-gradient-to-r from-green-600 to-green-700 text-white py-2 px-4 rounded-lg font-semibold hover:from-green-700 hover:to-green-800 transform hover:scale-105 transition-all duration-300 text-sm">
                                  🏆 Sertifikat
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-blue-900 to-indigo-900 text-white">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-3xl font-bold mb-4">Tingkatkan Keahlian Cyber Security Anda</h3>
          <p className="text-blue-200 mb-8 max-w-2xl mx-auto">
            Jelajahi kursus-kursus baru dan perluas pengetahuan keamanan siber Anda untuk melindungi aset digital TNI AU
          </p>
          <div className="flex justify-center space-x-4">
            <Link href="/courses">
              <button className="bg-yellow-500 text-blue-900 px-8 py-3 rounded-lg font-semibold hover:bg-yellow-400 transform hover:scale-105 transition-all duration-300">
                🚀 Jelajahi Kursus Baru
              </button>
            </Link>
            <Link href="/test-profile">
              <button className="border-2 border-yellow-500 text-yellow-400 px-8 py-3 rounded-lg font-semibold hover:bg-yellow-500 hover:text-blue-900 transform hover:scale-105 transition-all duration-300">
                👤 Lihat Profil
              </button>
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
