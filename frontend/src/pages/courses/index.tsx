// src/pages/courses/index.tsx
import React, { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import MainHeader from '../../components/MainHeader'
import { useAuth } from '../../contexts/AuthContext'
import { getValidToken } from '../../utils/tokenUtils'

interface Course {
  id: number
  title: string
  description: string
  level: string
  duration: string
  chapters: any[]
  quizzes: any[]
  isEnrolled?: boolean
}

export default function Courses() {
  const [courses, setCourses] = useState<Course[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const router = useRouter()

  const fetchCoursesData = useCallback(async () => {
    try {
      const token = getValidToken()
      if (!token) {
        router.push('/login')
        return
      }

      const response = await fetch('/api/courses', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        throw new Error('Failed to fetch courses')
      }

      const data = await response.json()
      
      // Get enrollment status for each course
      const coursesWithEnrollment = await Promise.all(
        data.map(async (course: Course) => {
          try {
            const enrollmentResponse = await fetch(`/api/enrollments/check?courseId=${course.id}`, {
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
              },
            })
            
            if (enrollmentResponse.ok) {
              const enrollmentData = await enrollmentResponse.json()
              return { ...course, isEnrolled: enrollmentData.isEnrolled }
            } else {
              console.warn(`Failed to check enrollment for course ${course.id}:`, enrollmentResponse.status)
              return { ...course, isEnrolled: false }
            }
          } catch (error) {
            console.warn(`Error checking enrollment for course ${course.id}:`, error)
            return { ...course, isEnrolled: false }
          }
        })
      )
      
      setCourses(coursesWithEnrollment)
    } catch (error) {
      console.error('Error fetching courses:', error)
      setError('Failed to load courses')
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
      fetchCoursesData()
    }
  }, [isAuthenticated, authLoading, router, fetchCoursesData])

  const handleEnroll = async (courseId: number) => {
    try {
      const token = getValidToken()
      if (!token) return

      const response = await fetch('/api/enrollments', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ courseId }),
      })

      if (response.ok) {
        // Refresh courses to update enrollment status
        fetchCoursesData()
      }
    } catch (error) {
      console.error('Error enrolling in course:', error)
    }
  }

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 relative overflow-hidden">
        <MainHeader />
        {/* Loading Background */}
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-20 left-10 w-72 h-72 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
          <div className="absolute top-40 right-20 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-2000"></div>
        </div>
        <div className="pt-20 flex items-center justify-center min-h-screen relative z-10">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 mb-6 shadow-2xl shadow-cyan-500/50">
              <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
            </div>
            <p className="text-xl text-cyan-300 font-medium">Memuat katalog kursus...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 relative overflow-hidden">
        <MainHeader />
        {/* Error Background */}
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-20 left-10 w-72 h-72 bg-red-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
          <div className="absolute top-40 right-20 w-72 h-72 bg-orange-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-2000"></div>
        </div>
        <div className="pt-20 flex items-center justify-center min-h-screen relative z-10">
          <div className="text-center bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md p-8 rounded-3xl shadow-xl border border-red-500/30">
            <div className="text-6xl mb-4 animate-bounce">⚠️</div>
            <h2 className="text-2xl font-bold text-white mb-2">Error Loading Data</h2>
            <p className="text-red-400 mb-6 text-xl">{error}</p>
            <button 
              onClick={fetchCoursesData} 
              className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-8 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg shadow-red-500/30"
            >
              Coba Lagi
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 relative overflow-hidden">
      <MainHeader />
      
      {/* Futuristic Animated Background */}
      <div className="absolute inset-0 opacity-30 -z-10">
        <div className="absolute top-20 left-10 w-72 h-72 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
        <div className="absolute top-40 right-20 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-2000"></div>
        <div className="absolute -bottom-32 left-40 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-4000"></div>
      </div>

      {/* Futuristic Page Header */}
      <section className="relative pt-24 pb-12">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 mb-6 shadow-2xl shadow-cyan-500/50 animate-pulse">
              <span className="text-3xl">📚</span>
            </div>
            <h1 className="text-6xl font-extrabold mb-4 bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent animate-pulse">
              KATALOG KURSUS
            </h1>
            <p className="text-xl text-cyan-300 font-light tracking-wide max-w-3xl mx-auto leading-relaxed">
              Advanced Learning Management System • TNI AU Cyber Division
            </p>
            <div className="w-32 h-1 bg-gradient-to-r from-cyan-500 to-purple-500 mx-auto mt-4 rounded-full"></div>
          </div>
        </div>
      </section>

      {/* Courses Grid */}
      <div className="container mx-auto px-4 pb-20 relative z-10">
        {courses.length === 0 ? (
          <div className="text-center py-20">
            <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md rounded-3xl shadow-2xl p-12 max-w-2xl mx-auto border border-gray-600/30">
              <div className="text-8xl mb-6 animate-bounce">📚</div>
              <h3 className="text-3xl font-bold mb-4 text-white">Kursus Sedang Dipersiapkan</h3>
              <p className="text-gray-300 mb-8 text-lg leading-relaxed">
                Tim ahli kami sedang menyiapkan kursus-kursus berkualitas tinggi untuk meningkatkan kemampuan keamanan siber TNI AU. 
                Silakan kembali lagi dalam beberapa hari.
              </p>
              <Link href="/dashboard" className="inline-block">
                <button className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white px-8 py-4 text-lg font-bold rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg shadow-cyan-500/30">
                  🏠 Kembali ke Dashboard
                </button>
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-white mb-4">
                {courses.length} Kursus Tersedia
              </h2>
              <div className="w-24 h-1 bg-gradient-to-r from-cyan-500 to-purple-500 mx-auto rounded-full"></div>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {courses.map((course, index) => (
                <div
                  key={course.id}
                  className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md rounded-2xl border border-gray-600/30 hover:border-cyan-400/50 transition-all duration-300 overflow-hidden hover:shadow-2xl hover:shadow-cyan-500/20"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {/* Hover Glow Effect */}
                  <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-purple-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  
                  {/* Course Header */}
                  <div className="h-48 bg-gradient-to-br from-gray-700 via-gray-800 to-gray-900 flex items-center justify-center relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/20 to-purple-500/20 opacity-50"></div>
                    <span className="text-6xl relative z-10 transform group-hover:scale-110 transition-transform duration-300 animate-pulse">
                      🛡️
                    </span>
                    <div className="absolute bottom-4 left-4 bg-gray-800/80 backdrop-blur-sm rounded-full px-3 py-1 border border-cyan-500/30">
                      <span className="text-cyan-300 text-sm font-medium">Cyber Security</span>
                    </div>
                    {course.isEnrolled && (
                      <div className="absolute top-4 right-4 bg-gradient-to-r from-green-500 to-green-600 text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg">
                        ✓ Terdaftar
                      </div>
                    )}
                  </div>
                  
                  {/* Course Content */}
                  <div className="relative z-10 p-6">
                    <h3 className="text-xl font-bold mb-3 text-white group-hover:text-cyan-300 transition-colors">
                      {course.title}
                    </h3>
                    <p className="text-gray-300 mb-4 line-clamp-3 leading-relaxed">
                      {course.description}
                    </p>
                    
                    {/* Course Meta */}
                    <div className="flex items-center justify-between mb-6">
                      <span className={`text-sm px-3 py-1 rounded-full font-medium border ${
                        course.level === 'Pemula' ? 'text-green-300 bg-green-500/20 border-green-500/30' :
                        course.level === 'Menengah' ? 'text-yellow-300 bg-yellow-500/20 border-yellow-500/30' :
                        'text-red-300 bg-red-500/20 border-red-500/30'
                      }`}>
                        {course.level === 'Pemula' ? '🟢 PEMULA' : 
                         course.level === 'Menengah' ? '🟡 MENENGAH' : '🔴 LANJUTAN'}
                      </span>
                      <span className="text-sm text-cyan-300 bg-cyan-500/20 px-3 py-1 rounded-full border border-cyan-500/30">
                        ⏱️ {course.duration}
                      </span>
                    </div>
                    
                    {/* Course Stats */}
                    <div className="mb-6 grid grid-cols-2 gap-4 text-sm">
                      <div className="bg-gradient-to-br from-gray-700/50 to-gray-800/50 backdrop-blur-sm rounded-lg p-3 text-center border border-gray-600/30">
                        <div className="text-cyan-400 font-bold text-lg">{course.chapters?.length || 0}</div>
                        <div className="text-gray-300">Chapters</div>
                      </div>
                      <div className="bg-gradient-to-br from-gray-700/50 to-gray-800/50 backdrop-blur-sm rounded-lg p-3 text-center border border-gray-600/30">
                        <div className="text-cyan-400 font-bold text-lg">{course.quizzes?.length || 0}</div>
                        <div className="text-gray-300">Quizzes</div>
                      </div>
                    </div>
                    
                    {/* Action Buttons */}
                    <div className="flex space-x-3">
                      {course.isEnrolled ? (
                        <>
                          <Link href={`/courses/${course.id}`} className="flex-1">
                            <button className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white py-3 rounded-xl font-semibold hover:from-green-600 hover:to-green-700 transform hover:scale-105 transition-all duration-300 shadow-lg shadow-green-500/30">
                              🚀 Lanjutkan
                            </button>
                          </Link>
                          <Link href="/my-courses" className="flex-1">
                            <button className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 transform hover:scale-105 transition-all duration-300 shadow-lg shadow-blue-500/30">
                              📊 Progress
                            </button>
                          </Link>
                        </>
                      ) : (
                        <>
                          <Link href={`/courses/${course.id}`} className="flex-1">
                            <button className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white py-3 rounded-xl font-semibold hover:from-cyan-600 hover:to-blue-700 transform hover:scale-105 transition-all duration-300 shadow-lg shadow-cyan-500/30">
                              👁️ Detail
                            </button>
                          </Link>
                          <button 
                            onClick={() => handleEnroll(course.id)}
                            className="flex-1 bg-gradient-to-r from-purple-500 to-purple-600 text-white py-3 rounded-xl font-bold hover:from-purple-600 hover:to-purple-700 transform hover:scale-105 transition-all duration-300 shadow-lg shadow-purple-500/30"
                          >
                            ✏️ Daftar
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Futuristic CTA Section */}
      <section className="relative py-16 mt-12">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 to-purple-500/10 backdrop-blur-sm border-t border-gray-600/30"></div>
        <div className="container mx-auto px-4 text-center relative z-10">
          <h3 className="text-3xl font-bold mb-4 text-white">Butuh Bantuan Memilih Kursus?</h3>
          <p className="text-gray-300 mb-8 max-w-2xl mx-auto leading-relaxed">
            Tim ahli kami siap membantu Anda menemukan kursus yang paling sesuai dengan kebutuhan dan tingkat kemampuan Anda
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/my-courses">
              <button className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-8 py-4 rounded-xl font-semibold hover:from-cyan-600 hover:to-blue-700 transform hover:scale-105 transition-all duration-300 shadow-lg shadow-cyan-500/30">
                📖 Kursus Saya
              </button>
            </Link>
            <button className="border-2 border-cyan-400 text-cyan-400 px-8 py-4 rounded-xl font-semibold hover:bg-cyan-400 hover:text-gray-900 transform hover:scale-105 transition-all duration-300">
              📞 Hubungi Admin
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
