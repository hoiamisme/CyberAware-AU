// src/pages/courses/index.tsx
import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import Header from '../../components/Header'
import { useAuth } from '../../contexts/AuthContext'

interface Course {
  id: number
  title: string
  description: string
  level: string
  duration: string
  chapters: any[]
  quizzes: any[]
}

export default function Courses() {
  const [courses, setCourses] = useState<Course[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [enrollmentStatus, setEnrollmentStatus] = useState<{[key: number]: boolean}>({})
  const { isAuthenticated, isLoading: authLoading, user } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login')
      return
    }
    if (!authLoading && isAuthenticated) {
      fetchCourses()
      fetchEnrollments()
    }
  }, [isAuthenticated, authLoading, router])

  const fetchCourses = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/courses')
      if (!response.ok) {
        throw new Error('Gagal mengambil data kursus')
      }
      const data = await response.json()
      setCourses(data)
    } catch (error) {
      console.error('Error fetching courses:', error)
      setError('Gagal memuat kursus. Silakan coba lagi.')
    } finally {
      setIsLoading(false)
    }
  }

  const fetchEnrollments = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) return

      const response = await fetch('/api/enrollments/me', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      
      if (response.ok) {
        const enrollments = await response.json()
        const statusMap: {[key: number]: boolean} = {}
        enrollments.forEach((enrollment: any) => {
          statusMap[enrollment.courseId] = true
        })
        setEnrollmentStatus(statusMap)
      }
    } catch (error) {
      console.error('Error fetching enrollments:', error)
    }
  }

  const handleEnroll = async (courseId: number) => {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        alert('Silakan login terlebih dahulu')
        return
      }

      const response = await fetch('/api/enrollments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ courseId })
      })

      if (response.ok) {
        setEnrollmentStatus(prev => ({ ...prev, [courseId]: true }))
        alert('Berhasil mendaftar ke kursus!')
      } else {
        const errorData = await response.json()
        alert(errorData.message || 'Gagal mendaftar ke kursus')
      }
    } catch (error) {
      console.error('Enrollment error:', error)
      alert('Terjadi kesalahan saat mendaftar')
    }
  }

  if (authLoading || isLoading) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-xl text-gray-600">Memuat kursus...</p>
          </div>
        </div>
      </>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  if (error) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-100 flex items-center justify-center">
          <div className="text-center bg-white p-8 rounded-2xl shadow-lg">
            <div className="text-6xl mb-4">⚠️</div>
            <p className="text-red-600 mb-6 text-xl">{error}</p>
            <button 
              onClick={fetchCourses} 
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg transition-colors"
            >
              Coba Lagi
            </button>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <Header />
      
      {/* Page Header */}
      <section className="relative bg-gradient-to-r from-blue-900 via-indigo-900 to-purple-900 text-white py-20 overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-10 left-10 w-32 h-32 bg-yellow-400 rounded-full opacity-10 animate-pulse"></div>
          <div className="absolute top-32 right-20 w-24 h-24 bg-blue-400 rounded-full opacity-20 animate-bounce"></div>
          <div className="absolute bottom-20 left-1/4 w-20 h-20 bg-purple-400 rounded-full opacity-15 animate-ping"></div>
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center animate-fade-in-up">
            <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-yellow-400 to-yellow-200 bg-clip-text text-transparent">
              📚 Katalog Kursus
            </h1>
            <p className="text-xl text-blue-200 max-w-2xl mx-auto">
              Pilih kursus keamanan siber yang sesuai dengan kebutuhan dan tingkat kemampuan Anda
            </p>
          </div>
        </div>
      </section>

      {/* Courses Grid */}
      <section className="py-16 bg-gradient-to-b from-gray-50 to-white">
        <div className="container mx-auto px-4">
          {courses.length === 0 ? (
            <div className="text-center py-20">
              <div className="bg-white rounded-3xl shadow-xl p-12 max-w-2xl mx-auto animate-fade-in">
                <div className="text-8xl mb-6">📚</div>
                <h3 className="text-3xl font-bold mb-4 text-gray-800">Kursus Sedang Dipersiapkan</h3>
                <p className="text-gray-600 mb-8 text-lg">
                  Tim ahli kami sedang menyiapkan kursus-kursus berkualitas tinggi untuk Anda. 
                  Silakan kembali lagi dalam beberapa hari.
                </p>
                <Link href={user?.role === 'admin' ? "/admin/dashboard" : "/dashboard"} className="inline-block">
                  <button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-3 text-lg rounded-lg transition-all duration-300 transform hover:scale-105">
                    🏠 Kembali ke Dashboard
                  </button>
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold text-gray-800 mb-4">
                  {courses.length} Kursus Tersedia
                </h2>
                <div className="w-24 h-1 bg-gradient-to-r from-blue-600 to-indigo-600 mx-auto"></div>
              </div>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {courses.map((course, index) => (
                  <div
                    key={course.id}
                    className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transform hover:-translate-y-3 transition-all duration-500 overflow-hidden border-t-4 border-blue-500 animate-fade-in"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    {/* Course Image/Icon */}
                    <div className="h-48 bg-gradient-to-br from-blue-500 via-indigo-600 to-purple-600 flex items-center justify-center relative overflow-hidden">
                      <div className="absolute inset-0 bg-black opacity-20"></div>
                      <span className="text-6xl relative z-10 transform group-hover:scale-110 transition-transform duration-300">
                        🛡️
                      </span>
                      <div className="absolute bottom-4 right-4 bg-white bg-opacity-20 backdrop-blur-sm rounded-full px-3 py-1">
                        <span className="text-white text-sm font-medium">Cyber Security</span>
                      </div>
                    </div>
                    
                    {/* Course Content */}
                    <div className="p-6">
                      <h3 className="text-xl font-bold mb-3 text-gray-800 group-hover:text-blue-600 transition-colors">
                        {course.title}
                      </h3>
                      <p className="text-gray-600 mb-4 line-clamp-3 leading-relaxed">
                        {course.description}
                      </p>
                      
                      {/* Course Meta */}
                      <div className="flex items-center justify-between mb-6">
                        <span className={`text-sm px-3 py-1 rounded-full font-medium ${
                          course.level === 'Pemula' ? 'text-green-600 bg-green-100' :
                          course.level === 'Menengah' ? 'text-yellow-600 bg-yellow-100' :
                          'text-red-600 bg-red-100'
                        }`}>
                          Level: {course.level}
                        </span>
                        <span className="text-sm text-gray-500">
                          ⏱️ {course.duration}
                        </span>
                      </div>
                      
                      {/* Course Progress Info */}
                      <div className="mb-4 text-sm text-gray-600">
                        📚 {course.chapters?.length || 0} Bab • 📝 {course.quizzes?.length || 0} Quiz
                      </div>
                      
                      {/* Action Buttons */}
                      <div className="flex space-x-3">
                        <Link href={`/courses/${course.id}`} className="flex-1">
                          <button className="w-full bg-gradient-to-r from-gray-600 to-gray-700 text-white py-3 rounded-lg font-semibold hover:from-gray-700 hover:to-gray-800 transform hover:scale-105 transition-all duration-300">
                            👀 Lihat Detail
                          </button>
                        </Link>
                        
                        {enrollmentStatus[course.id] ? (
                          <Link href="/learning-progress" className="flex-1">
                            <button className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white py-3 rounded-lg font-semibold hover:from-green-700 hover:to-green-800 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl">
                              ✅ Terdaftar
                            </button>
                          </Link>
                        ) : (
                          <button
                            onClick={() => handleEnroll(course.id)}
                            className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
                          >
                            🚀 Daftar
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-blue-900 to-indigo-900 text-white">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-3xl font-bold mb-4">Tidak Menemukan Kursus yang Sesuai?</h3>
          <p className="text-blue-200 mb-8 max-w-2xl mx-auto">
            Hubungi tim kami untuk mendiskusikan kebutuhan pelatihan khusus untuk unit Anda
          </p>
          <div className="flex justify-center space-x-4">
            <Link href="/learning-progress">
              <button className="bg-yellow-500 text-blue-900 px-8 py-3 rounded-lg font-semibold hover:bg-yellow-400 transform hover:scale-105 transition-all duration-300">
                📖 Kursus Saya
              </button>
            </Link>
            <button className="border-2 border-yellow-500 text-yellow-400 px-8 py-3 rounded-lg font-semibold hover:bg-yellow-500 hover:text-blue-900 transform hover:scale-105 transition-all duration-300">
              📞 Hubungi Kami
            </button>
          </div>
        </div>
      </section>
    </>
  )
}