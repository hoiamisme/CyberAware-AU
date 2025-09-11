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
      <div className="min-h-screen bg-gradient-to-b from-blue-900 via-blue-800 to-purple-900">
        <MainHeader />
        <div className="pt-20 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="w-20 h-20 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
            <p className="text-xl text-white font-medium">Memuat katalog kursus...</p>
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
      <div className="min-h-screen bg-gradient-to-b from-blue-900 via-blue-800 to-purple-900">
        <MainHeader />
        <div className="pt-20 flex items-center justify-center min-h-screen">
          <div className="text-center bg-white/10 backdrop-blur-md p-8 rounded-3xl shadow-xl">
            <div className="text-6xl mb-4">⚠️</div>
            <p className="text-red-200 mb-6 text-xl">{error}</p>
            <button 
              onClick={fetchCoursesData} 
              className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-8 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105"
            >
              Coba Lagi
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-900 via-blue-800 to-purple-900">
      <MainHeader />
      
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-32 h-32 bg-yellow-400/20 rounded-full animate-pulse"></div>
        <div className="absolute top-40 right-20 w-24 h-24 bg-blue-300/20 rounded-full animate-bounce"></div>
        <div className="absolute bottom-32 left-1/4 w-28 h-28 bg-purple-400/20 rounded-full animate-ping"></div>
        <div className="absolute top-60 left-1/2 w-20 h-20 bg-yellow-300/20 rounded-full animate-pulse"></div>
      </div>

      {/* Page Header */}
      <div className="pt-24 pb-16 relative z-10">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-yellow-400 via-yellow-300 to-yellow-200 bg-clip-text text-transparent animate-fade-in-up">
              📚 Katalog Kursus
            </h1>
            <p className="text-xl text-blue-200 max-w-3xl mx-auto leading-relaxed">
              Temukan dan daftarkan diri Anda ke berbagai kursus keamanan siber yang dirancang khusus untuk personel TNI AU
            </p>
          </div>
        </div>
      </div>

      {/* Courses Grid */}
      <div className="container mx-auto px-4 pb-20 relative z-10">
        {courses.length === 0 ? (
          <div className="text-center py-20">
            <div className="bg-white/10 backdrop-blur-md rounded-3xl shadow-2xl p-12 max-w-2xl mx-auto border border-white/20">
              <div className="text-8xl mb-6">📚</div>
              <h3 className="text-3xl font-bold mb-4 text-white">Kursus Sedang Dipersiapkan</h3>
              <p className="text-blue-200 mb-8 text-lg leading-relaxed">
                Tim ahli kami sedang menyiapkan kursus-kursus berkualitas tinggi untuk meningkatkan kemampuan keamanan siber TNI AU. 
                Silakan kembali lagi dalam beberapa hari.
              </p>
              <Link href="/dashboard" className="inline-block">
                <button className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-blue-900 px-8 py-4 text-lg font-bold rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg">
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
              <div className="w-24 h-1 bg-gradient-to-r from-yellow-400 to-yellow-300 mx-auto rounded-full"></div>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {courses.map((course, index) => (
                <div
                  key={course.id}
                  className="group bg-white/10 backdrop-blur-md rounded-3xl shadow-2xl hover:shadow-yellow-500/20 transform hover:-translate-y-2 transition-all duration-500 overflow-hidden border border-white/20 hover:border-yellow-400/50"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {/* Course Header */}
                  <div className="h-48 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center relative overflow-hidden">
                    <div className="absolute inset-0 bg-black/30"></div>
                    <span className="text-6xl relative z-10 transform group-hover:scale-110 transition-transform duration-300">
                      🛡️
                    </span>
                    <div className="absolute bottom-4 left-4 bg-white/20 backdrop-blur-sm rounded-full px-3 py-1">
                      <span className="text-white text-sm font-medium">Cyber Security</span>
                    </div>
                    {course.isEnrolled && (
                      <div className="absolute top-4 right-4 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                        ✓ Terdaftar
                      </div>
                    )}
                  </div>
                  
                  {/* Course Content */}
                  <div className="p-6">
                    <h3 className="text-xl font-bold mb-3 text-white group-hover:text-yellow-300 transition-colors">
                      {course.title}
                    </h3>
                    <p className="text-blue-200 mb-4 line-clamp-3 leading-relaxed">
                      {course.description}
                    </p>
                    
                    {/* Course Meta */}
                    <div className="flex items-center justify-between mb-6">
                      <span className={`text-sm px-3 py-1 rounded-full font-medium ${
                        course.level === 'Pemula' ? 'text-green-300 bg-green-500/20' :
                        course.level === 'Menengah' ? 'text-yellow-300 bg-yellow-500/20' :
                        'text-red-300 bg-red-500/20'
                      }`}>
                        Level: {course.level}
                      </span>
                      <span className="text-sm text-blue-300 bg-blue-500/20 px-3 py-1 rounded-full">
                        ⏱️ {course.duration}
                      </span>
                    </div>
                    
                    {/* Course Stats */}
                    <div className="mb-6 grid grid-cols-2 gap-4 text-sm">
                      <div className="bg-white/10 rounded-lg p-3 text-center">
                        <div className="text-yellow-400 font-bold text-lg">{course.chapters?.length || 0}</div>
                        <div className="text-blue-200">Bab</div>
                      </div>
                      <div className="bg-white/10 rounded-lg p-3 text-center">
                        <div className="text-yellow-400 font-bold text-lg">{course.quizzes?.length || 0}</div>
                        <div className="text-blue-200">Quiz</div>
                      </div>
                    </div>
                    
                    {/* Action Buttons */}
                    <div className="flex space-x-3">
                      {course.isEnrolled ? (
                        <>
                          <Link href={`/courses/${course.id}`} className="flex-1">
                            <button className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white py-3 rounded-xl font-semibold hover:from-green-600 hover:to-green-700 transform hover:scale-105 transition-all duration-300 shadow-lg">
                              🚀 Lanjutkan
                            </button>
                          </Link>
                          <Link href="/my-courses" className="flex-1">
                            <button className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 transform hover:scale-105 transition-all duration-300 shadow-lg">
                              📊 Progress
                            </button>
                          </Link>
                        </>
                      ) : (
                        <>
                          <Link href={`/courses/${course.id}`} className="flex-1">
                            <button className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-3 rounded-xl font-semibold hover:from-blue-600 hover:to-indigo-700 transform hover:scale-105 transition-all duration-300 shadow-lg">
                              👁️ Detail
                            </button>
                          </Link>
                          <button 
                            onClick={() => handleEnroll(course.id)}
                            className="flex-1 bg-gradient-to-r from-yellow-500 to-yellow-600 text-blue-900 py-3 rounded-xl font-bold hover:from-yellow-600 hover:to-yellow-700 transform hover:scale-105 transition-all duration-300 shadow-lg"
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

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-yellow-500/20 to-yellow-400/20 backdrop-blur-md border-t border-white/20 py-16 relative z-10">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-3xl font-bold mb-4 text-white">Butuh Bantuan Memilih Kursus?</h3>
          <p className="text-blue-200 mb-8 max-w-2xl mx-auto leading-relaxed">
            Tim ahli kami siap membantu Anda menemukan kursus yang paling sesuai dengan kebutuhan dan tingkat kemampuan Anda
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/my-courses">
              <button className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-8 py-4 rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 transform hover:scale-105 transition-all duration-300 shadow-lg">
                📖 Kursus Saya
              </button>
            </Link>
            <button className="border-2 border-yellow-400 text-yellow-400 px-8 py-4 rounded-xl font-semibold hover:bg-yellow-400 hover:text-blue-900 transform hover:scale-105 transition-all duration-300">
              📞 Hubungi Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
