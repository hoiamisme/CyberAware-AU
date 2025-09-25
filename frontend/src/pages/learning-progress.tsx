// src/pages/learning-progress.tsx - Halaman Kursus Saya
import React, { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import Header from '../components/MainHeader'
import { useAuth } from '../contexts/AuthContext'
import { useEnrollment } from '../contexts/EnrollmentContext'
import { getToken } from '../lib/api'
import { getLevelLabel } from '../utils/courseUtils'

interface Course {
  id: number
  title: string
  description: string
  level: string
  duration: string
}

interface Enrollment {
  id: number
  progress: number
  status: string
  enrolledAt: string
  course: Course
}

export default function LearningProgress() {
  const { user, isAuthenticated } = useAuth()
  const { enrollments, refreshEnrollments } = useEnrollment()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [myEnrollments, setMyEnrollments] = useState<Enrollment[]>([])
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    inProgress: 0,
    notStarted: 0,
    averageProgress: 0
  })

  const fetchMyEnrollments = useCallback(async () => {
    try {
      setLoading(true)
      const token = getToken()
      
      if (!token) {
        router.push('/login')
        return
      }

      const response = await fetch('/api/enrollments', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        setMyEnrollments(data)
        calculateStats(data)
      } else {
        console.error('Failed to fetch enrollments')
      }
    } catch (error) {
      console.error('Error fetching enrollments:', error)
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
    
    fetchMyEnrollments()
  }, [isAuthenticated, fetchMyEnrollments, router])

  const calculateStats = (enrollments: Enrollment[]) => {
    const total = enrollments.length
    const completed = enrollments.filter(e => e.status === 'completed' || e.progress === 100).length
    const inProgress = enrollments.filter(e => e.progress > 0 && e.progress < 100 && e.status !== 'completed').length
    const notStarted = enrollments.filter(e => e.progress === 0).length
    const averageProgress = total > 0 ? Math.round(enrollments.reduce((sum, e) => sum + e.progress, 0) / total) : 0

    setStats({
      total,
      completed,
      inProgress,
      notStarted,
      averageProgress
    })
  }

  const getProgressColor = (progress: number) => {
    if (progress === 100) return 'bg-green-500'
    if (progress >= 75) return 'bg-blue-500'
    if (progress >= 50) return 'bg-yellow-500'
    if (progress >= 25) return 'bg-orange-500'
    return 'bg-red-500'
  }

  const getStatusBadge = (enrollment: Enrollment) => {
    if (enrollment.status === 'completed' || enrollment.progress === 100) {
      return <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">✅ Selesai</span>
    } else if (enrollment.progress > 0) {
      return <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">🔄 Berlangsung</span>
    } else {
      return <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs font-medium rounded-full">⏳ Belum Dimulai</span>
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  if (!isAuthenticated) {
    return null
  }

  return (
    <>
      <Header />
      
      {/* Header Section */}
      <section className="bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-yellow-400 mb-2">
              📚 Kursus Saya
            </h1>
            <p className="text-blue-200 text-xl">
              Progress Pembelajaran {user?.rank} {user?.name}
            </p>
            <p className="text-yellow-300 text-sm mt-2 italic">
              &ldquo;Terus Belajar, Terus Berkembang&rdquo;
            </p>
          </div>
        </div>
      </section>

      {/* Stats Overview */}
      <section className="py-8 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-blue-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Total Kursus</p>
                  <p className="text-3xl font-bold text-blue-600">{stats.total}</p>
                </div>
                <div className="text-blue-500 text-3xl">📚</div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-green-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Selesai</p>
                  <p className="text-3xl font-bold text-green-600">{stats.completed}</p>
                </div>
                <div className="text-green-500 text-3xl">✅</div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-yellow-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Berlangsung</p>
                  <p className="text-3xl font-bold text-yellow-600">{stats.inProgress}</p>
                </div>
                <div className="text-yellow-500 text-3xl">🔄</div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-purple-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">Rata-rata Progress</p>
                  <p className="text-3xl font-bold text-purple-600">{stats.averageProgress}%</p>
                </div>
                <div className="text-purple-500 text-3xl">📊</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          {loading ? (
            <div className="text-center py-12">
              <div className="text-4xl mb-4">⏳</div>
              <p className="text-gray-600">Memuat kursus Anda...</p>
            </div>
          ) : myEnrollments.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📚</div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">Belum Ada Kursus</h3>
              <p className="text-gray-600 mb-6">
                Anda belum mendaftar ke kursus apapun. Mulai perjalanan pembelajaran Anda sekarang!
              </p>
              <Link 
                href="/courses"
                className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                🚀 Jelajahi Kursus
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-800">Daftar Kursus Anda</h2>
                <Link 
                  href="/courses"
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm"
                >
                  + Tambah Kursus
                </Link>
              </div>

              <div className="grid gap-6">
                {myEnrollments.map((enrollment) => (
                  <div key={enrollment.id} className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition-shadow">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-800 mb-2">
                          {enrollment.course.title}
                        </h3>
                        <p className="text-gray-600 mb-3">
                          {enrollment.course.description}
                        </p>
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <span className="flex items-center">
                            📊 Level: {getLevelLabel(enrollment.course.level)}
                          </span>
                          <span className="flex items-center">
                            ⏱️ Durasi: {enrollment.course.duration}
                          </span>
                          <span className="flex items-center">
                            📅 Dimulai: {formatDate(enrollment.enrolledAt)}
                          </span>
                        </div>
                      </div>
                      <div className="ml-6">
                        {getStatusBadge(enrollment)}
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700">Progress</span>
                        <span className="text-sm font-medium text-gray-700">{enrollment.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div 
                          className={`h-3 rounded-full transition-all duration-300 ${getProgressColor(enrollment.progress)}`}
                          style={{ width: `${enrollment.progress}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center space-x-3">
                      <Link 
                        href={`/courses/${enrollment.course.id}`}
                        className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors text-center font-medium"
                      >
                        {enrollment.progress === 0 ? '🚀 Mulai Belajar' : 
                         enrollment.progress === 100 ? '👁️ Review Kursus' : 
                         '📖 Lanjutkan Belajar'}
                      </Link>
                      
                      {enrollment.progress === 100 && (
                        <Link 
                          href={`/certificates/${enrollment.course.id}`}
                          className="bg-yellow-500 text-white py-2 px-4 rounded-lg hover:bg-yellow-600 transition-colors font-medium"
                        >
                          🏆 Sertifikat
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Actions */}
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg p-6 text-white mt-8">
                <h3 className="text-xl font-bold mb-4">🎯 Aksi Cepat</h3>
                <div className="grid md:grid-cols-3 gap-4">
                  <Link 
                    href="/courses"
                    className="bg-white bg-opacity-20 p-4 rounded-lg hover:bg-opacity-30 transition-colors text-center"
                  >
                    <div className="text-2xl mb-2">🔍</div>
                    <div className="font-medium">Jelajahi Kursus Baru</div>
                  </Link>
                  
                  <Link 
                    href={user?.role === 'admin' ? "/admin/dashboard" : "/dashboard"}
                    className="bg-white bg-opacity-20 p-4 rounded-lg hover:bg-opacity-30 transition-colors text-center"
                  >
                    <div className="text-2xl mb-2">📊</div>
                    <div className="font-medium">Dashboard</div>
                  </Link>
                  
                  <Link 
                    href="/profile"
                    className="bg-white bg-opacity-20 p-4 rounded-lg hover:bg-opacity-30 transition-colors text-center"
                  >
                    <div className="text-2xl mb-2">👤</div>
                    <div className="font-medium">Edit Profil</div>
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
