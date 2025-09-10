// src/pages/course-management/index.tsx - Admin Course Management
import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import AdminHeader from '../../components/AdminHeader'
import AdminSidebar from '../../components/AdminSidebar'
import { getValidToken } from '../../utils/tokenUtils'

interface Course {
  id: number
  title: string
  description: string
  difficulty: string
  duration: string
  category: string
  status: string
  isActive: boolean
  createdAt: string
  _count: {
    chapters: number
    quizzes: number
    enrollments: number
  }
}

export default function CourseManagement() {
  const router = useRouter()
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const token = getValidToken()
    if (!token) {
      router.push('/login')
      return
    }
    
    fetchCourses()
  }, [router])

  const fetchCourses = async () => {
    try {
      setLoading(true)
      const token = getValidToken()
      if (!token) {
        setError('Token tidak ditemukan')
        return
      }

      const response = await fetch('/api/admin/courses', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error('Failed to fetch courses')
      }

      const data = await response.json()
      setCourses(data.courses || [])
    } catch (err) {
      console.error('Error fetching courses:', err)
      setError('Gagal mengambil data kursus')
    } finally {
      setLoading(false)
    }
  }

  const deleteCourse = async (id: number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus kursus ini?')) {
      return
    }

    try {
      const token = getValidToken()
      if (!token) {
        console.error('No valid token for delete operation')
        alert('Token tidak valid')
        return
      }

      const response = await fetch(`/api/admin/courses/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error('Failed to delete course')
      }

      alert('Kursus berhasil dihapus')
      fetchCourses() // Refresh the list
    } catch (error) {
      console.error('Error deleting course:', error)
      alert('Gagal menghapus kursus')
    }
  }

  const toggleCourseStatus = async (id: number, currentStatus: boolean) => {
    try {
      const token = getValidToken()
      if (!token) {
        console.error('No valid token for status toggle')
        alert('Token tidak valid')
        return
      }

      const response = await fetch(`/api/admin/courses/${id}/toggle`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ isActive: !currentStatus })
      })

      if (!response.ok) {
        throw new Error('Failed to toggle course status')
      }

      alert(`Kursus berhasil ${!currentStatus ? 'diaktifkan' : 'dinonaktifkan'}`)
      fetchCourses() // Refresh the list
    } catch (error) {
      console.error('Error toggling course status:', error)
      alert('Gagal mengubah status kursus')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <AdminHeader />
        <div className="flex">
          <AdminSidebar />
          <main className="flex-1 p-8">
            <div className="text-center">Loading...</div>
          </main>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminHeader />
      <div className="flex">
        <AdminSidebar />
        <main className="flex-1 p-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-3xl font-bold text-gray-900">Manajemen Kursus</h1>
              <button
                onClick={() => router.push('/admin/add-course')}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
              >
                Tambah Kursus Baru
              </button>
            </div>

            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                {error}
              </div>
            )}

            <div className="bg-white shadow-md rounded-lg overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Kursus
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Kategori
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tingkat
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Konten
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Peserta
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {courses.map((course) => (
                    <tr key={course.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{course.title}</div>
                        <div className="text-sm text-gray-500 truncate max-w-xs">
                          {course.description}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {course.category}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          course.difficulty === 'beginner' ? 'bg-green-100 text-green-800' :
                          course.difficulty === 'intermediate' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {course.difficulty}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {course._count.chapters} bab, {course._count.quizzes} kuis
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {course._count.enrollments} peserta
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          course.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {course.isActive ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => router.push(`/admin/courses/${course.id}/edit`)}
                            className="text-indigo-600 hover:text-indigo-900"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => toggleCourseStatus(course.id, course.isActive)}
                            className={`${
                              course.isActive ? 'text-red-600 hover:text-red-900' : 'text-green-600 hover:text-green-900'
                            }`}
                          >
                            {course.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                          </button>
                          <button
                            onClick={() => deleteCourse(course.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              {courses.length === 0 && !loading && (
                <div className="text-center py-8 text-gray-500">
                  Belum ada kursus tersedia
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
