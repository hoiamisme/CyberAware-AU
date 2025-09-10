// src/pages/learning-portal/my-courses.tsx - Secure my-courses page
import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import Header from '../../components/Header'
import { useAuth } from '../../contexts/AuthContext'
import { useEnrollment } from '../../contexts/EnrollmentContext'
import { SECURITY_CONFIG } from '../../lib/security'

interface Course {
  id: number
  title: string
  description: string
  level: string
  duration: string
  createdAt: string
  chapters: Chapter[]
}

interface Chapter {
  id: number
  title: string
  content: string
  order: number
  quiz?: Quiz
}

interface Quiz {
  id: number
  title: string
  questions: QuizQuestion[]
}

interface QuizQuestion {
  id: number
  question: string
  options: string[]
  correctAnswer: number
}

interface Enrollment {
  id: number
  courseId: number
  progress: number
  status: string
  enrolledAt: string
  course: Course
}

export default function MyCoursesPortal() {
  const { user, isAuthenticated } = useAuth()
  const { enrollments, refreshEnrollments } = useEnrollment()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
    
    const loadData = async () => {
      try {
        await refreshEnrollments()
      } catch (error) {
        setError('Gagal memuat data kursus')
      } finally {
        setLoading(false)
      }
    }
    
    loadData()
  }, [isAuthenticated])

  const getProgressColor = (progress: number) => {
    if (progress === 100) return 'bg-green-500'
    if (progress >= 75) return 'bg-blue-500'
    if (progress >= 50) return 'bg-yellow-500'
    if (progress >= 25) return 'bg-orange-500'
    return 'bg-red-500'
  }

  const getStatusBadge = (progress: number, status: string) => {
    if (status === 'completed' || progress === 100) {
      return (
        <span className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
          ✅ Selesai
        </span>
      )
    }
    
    if (progress === 0) {
      return (
        <span className="bg-gray-100 text-gray-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
          📚 Belum Dimulai
        </span>
      )
    }
    
    return (
      <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
        🔄 Sedang Berjalan
      </span>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                📖 Learning Portal
              </h1>
              <p className="text-gray-600">
                Selamat datang {user?.rank} {user?.name}, lanjutkan pembelajaran cybersecurity Anda
              </p>
            </div>
            <div className="text-sm text-gray-500">
              Total Kursus: {enrollments.length}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {enrollments.length}
              </div>
              <div className="text-sm text-blue-800">Total Kursus</div>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {enrollments.filter(e => e.status === 'completed' || e.progress === 100).length}
              </div>
              <div className="text-sm text-green-800">Selesai</div>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">
                {enrollments.filter(e => e.progress > 0 && e.status !== 'completed' && e.progress < 100).length}
              </div>
              <div className="text-sm text-orange-800">Sedang Berjalan</div>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-gray-600">
                {Math.round(enrollments.reduce((sum, e) => sum + e.progress, 0) / Math.max(enrollments.length, 1))}%
              </div>
              <div className="text-sm text-gray-800">Rata-rata Progress</div>
            </div>
          </div>
        </div>

        {/* Course List */}
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : error ? (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        ) : enrollments.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              Belum Ada Kursus
            </h3>
            <p className="text-gray-500 mb-6">
              Anda belum mendaftar ke kursus apapun. Mulai perjalanan belajar cybersecurity Anda!
            </p>
            <Link
              href="/courses"
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center"
            >
              📚 Jelajahi Kursus
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {enrollments.map((enrollment) => (
              <div key={enrollment.id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow">
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="text-3xl">
                      {enrollment.status === 'completed' || enrollment.progress === 100 ? '🏆' : enrollment.progress > 0 ? '📖' : '📚'}
                    </div>
                    {getStatusBadge(enrollment.progress, enrollment.status)}
                  </div>
                  
                  <h3 className="font-bold text-lg text-gray-800 mb-2 line-clamp-2">
                    {enrollment.course.title}
                  </h3>
                  
                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                    {enrollment.course.description}
                  </p>
                  
                  <div className="text-sm text-gray-500 mb-4">
                    <div className="flex items-center mb-2">
                      <span className="font-medium">📊 Tingkat:</span>
                      <span className="ml-2 capitalize">{enrollment.course.level}</span>
                    </div>
                    <div className="flex items-center mb-2">
                      <span className="font-medium">⏱️ Durasi:</span>
                      <span className="ml-2">{enrollment.course.duration}</span>
                    </div>
                    <div className="flex items-center">
                      <span className="font-medium">📝 Bab:</span>
                      <span className="ml-2">{enrollment.course.chapters.length} bab</span>
                    </div>
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="mb-4">
                    <div className="flex justify-between text-sm text-gray-600 mb-1">
                      <span>Progress</span>
                      <span>{enrollment.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full transition-all ${getProgressColor(enrollment.progress)}`}
                        style={{ width: `${enrollment.progress}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  <div className="flex space-x-2">
                    <Link
                      href={`/courses/${enrollment.courseId}`}
                      className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium text-center"
                    >
                      {enrollment.progress === 0 ? '🚀 Mulai' : '📖 Lanjutkan'}
                    </Link>
                    {(enrollment.status === 'completed' || enrollment.progress === 100) && (
                      <Link
                        href={`/courses/${enrollment.courseId}/certificate`}
                        className="bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors font-medium"
                        title="Lihat Sertifikat"
                      >
                        🏆
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
