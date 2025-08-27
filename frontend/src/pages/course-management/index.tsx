// src/pages/course-management/index.tsx - Admin Course Management
import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Header from '../../components/Header'
import { useAuth } from '../../contexts/AuthContext'

interface Course {
  id: number
  title: string
  description: string
  level: string
  duration: string
  createdAt: string
  updatedAt: string
  _count: {
    chapters: number
    quizzes: number
    enrollments: number
  }
}

interface NewCourse {
  title: string
  description: string
  level: string
  duration: string
}

export default function CourseManagement() {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingCourse, setEditingCourse] = useState<Course | null>(null)
  const [formData, setFormData] = useState<NewCourse>({
    title: '',
    description: '',
    level: 'Pemula',
    duration: '2 jam'
  })

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/ac7f2f8b9d6e1c4a8e3b2f7d9c5a1e4b')
      return
    }
    
    if (user?.role !== 'admin') {
      router.push('/')
      return
    }
    
    fetchCourses()
  }, [isAuthenticated, user])

  const fetchCourses = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/admin/courses', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        setCourses(data)
      } else {
        setError('Gagal memuat data kursus')
      }
    } catch (error) {
      setError('Terjadi kesalahan saat memuat data')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const url = editingCourse ? `/api/admin/courses/${editingCourse.id}` : '/api/admin/courses'
      const method = editingCourse ? 'PUT' : 'POST'
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(formData)
      })
      
      if (response.ok) {
        await fetchCourses() // Refresh data
        setShowForm(false)
        setEditingCourse(null)
        setFormData({
          title: '',
          description: '',
          level: 'Pemula',
          duration: '2 jam'
        })
        alert(editingCourse ? 'Kursus berhasil diperbarui!' : 'Kursus berhasil ditambahkan!')
      } else {
        const errorData = await response.json()
        alert(errorData.error || 'Gagal menyimpan kursus')
      }
    } catch (error) {
      alert('Terjadi kesalahan saat menyimpan kursus')
    }
  }

  const handleEdit = (course: Course) => {
    setEditingCourse(course)
    setFormData({
      title: course.title,
      description: course.description,
      level: course.level,
      duration: course.duration
    })
    setShowForm(true)
  }

  const handleDelete = async (courseId: number, courseTitle: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus kursus "${courseTitle}"?`)) {
      return
    }
    
    try {
      const response = await fetch(`/api/admin/courses/${courseId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      
      if (response.ok) {
        await fetchCourses() // Refresh data
        alert('Kursus berhasil dihapus!')
      } else {
        const errorData = await response.json()
        alert(errorData.error || 'Gagal menghapus kursus')
      }
    } catch (error) {
      alert('Terjadi kesalahan saat menghapus kursus')
    }
  }

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      level: 'Pemula',
      duration: '2 jam'
    })
    setEditingCourse(null)
    setShowForm(false)
  }

  if (!isAuthenticated || user?.role !== 'admin') {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                📚 Manajemen Kursus
              </h1>
              <p className="text-gray-600">
                Kelola semua kursus cybersecurity TNI AU - Data Real-time dengan Database
              </p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => fetchCourses()}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                🔄 Refresh Data
              </button>
              <button
                onClick={() => setShowForm(!showForm)}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
              >
                {showForm ? '❌ Batal' : '➕ Tambah Kursus'}
              </button>
            </div>
          </div>
          
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{courses.length}</div>
              <div className="text-sm text-blue-800">Total Kursus</div>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {courses.reduce((sum, course) => sum + course._count.enrollments, 0)}
              </div>
              <div className="text-sm text-green-800">Total Pendaftaran</div>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">
                {courses.reduce((sum, course) => sum + course._count.chapters, 0)}
              </div>
              <div className="text-sm text-orange-800">Total Bab</div>
            </div>
          </div>
        </div>

        {/* Form Section */}
        {showForm && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              {editingCourse ? '✏️ Edit Kursus' : '➕ Tambah Kursus Baru'}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Judul Kursus *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Masukkan judul kursus"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Deskripsi *
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Masukkan deskripsi kursus"
                  rows={3}
                  required
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Level *
                  </label>
                  <select
                    value={formData.level}
                    onChange={(e) => setFormData({...formData, level: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  >
                    <option value="Pemula">Pemula</option>
                    <option value="Menengah">Menengah</option>
                    <option value="Lanjutan">Lanjutan</option>
                    <option value="Expert">Expert</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Durasi *
                  </label>
                  <input
                    type="text"
                    value={formData.duration}
                    onChange={(e) => setFormData({...formData, duration: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Contoh: 2 jam, 1 minggu"
                    required
                  />
                </div>
              </div>
              
              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors"
                >
                  {editingCourse ? '💾 Update' : '➕ Tambah'} Kursus
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700 transition-colors"
                >
                  ❌ Batal
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Course List */}
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : error ? (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        ) : courses.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              Belum Ada Kursus
            </h3>
            <p className="text-gray-500 mb-4">
              Mulai buat kursus pertama untuk sistem LMS TNI AU
            </p>
            <button
              onClick={() => setShowForm(true)}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              ➕ Buat Kursus Pertama
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Kursus
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Level & Durasi
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Statistik
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tanggal
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {courses.map((course) => (
                    <tr key={course.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {course.title}
                          </div>
                          <div className="text-sm text-gray-500 line-clamp-2">
                            {course.description}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">
                          📊 {course.level}
                        </div>
                        <div className="text-sm text-gray-500">
                          ⏱️ {course.duration}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">
                          📝 {course._count.chapters} bab
                        </div>
                        <div className="text-sm text-gray-500">
                          👥 {course._count.enrollments} peserta
                        </div>
                        <div className="text-sm text-gray-500">
                          🧪 {course._count.quizzes} quiz
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        <div>Dibuat: {new Date(course.createdAt).toLocaleDateString('id-ID')}</div>
                        <div>Update: {new Date(course.updatedAt).toLocaleDateString('id-ID')}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEdit(course)}
                            className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors"
                          >
                            ✏️ Edit
                          </button>
                          <button
                            onClick={() => handleDelete(course.id, course.title)}
                            className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 transition-colors"
                          >
                            🗑️ Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
