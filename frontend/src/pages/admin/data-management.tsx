// src/pages/admin/data-management.tsx
import { useState } from 'react'
import { useRouter } from 'next/router'
import { getValidToken } from '../../utils/tokenUtils'

interface Course {
  title: string
  description: string
  level: string
  duration: string
}

interface Ebook {
  title: string
  description: string
  author: string
  category: string
  file: File | null
}

export default function DataManagement() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'courses' | 'ebooks' | 'import'>('courses')
  
  // Course form state
  const [courseForm, setCourseForm] = useState<Course>({
    title: '',
    description: '',
    level: 'Dasar',
    duration: ''
  })
  
  // Ebook form state
  const [ebookForm, setEbookForm] = useState<Ebook>({
    title: '',
    description: '',
    author: '',
    category: 'Cyber Security',
    file: null
  })
  
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleCourseSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setMessage('')
    
    const token = getValidToken()
    if (!token) {
      setMessage('❌ Token tidak valid. Silakan login ulang.')
      setIsLoading(false)
      return
    }
    
    try {
      const response = await fetch('/api/admin/courses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(courseForm)
      })
      
      const data = await response.json()
      
      if (response.ok) {
        setMessage('✅ Course berhasil ditambahkan!')
        setCourseForm({
          title: '',
          description: '',
          level: 'Dasar',
          duration: ''
        })
      } else {
        setMessage(`❌ Error: ${data.message}`)
      }
    } catch (error) {
      setMessage('❌ Error menambahkan course')
    }
    
    setIsLoading(false)
  }

  const handleEbookSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setMessage('')
    
    if (!ebookForm.file) {
      setMessage('❌ Pilih file ebook terlebih dahulu')
      setIsLoading(false)
      return
    }

    const token = getValidToken()
    if (!token) {
      setMessage('❌ Token tidak valid. Silakan login ulang.')
      setIsLoading(false)
      return
    }
    
    try {
      const formData = new FormData()
      formData.append('title', ebookForm.title)
      formData.append('description', ebookForm.description)
      formData.append('author', ebookForm.author)
      formData.append('category', ebookForm.category)
      formData.append('file', ebookForm.file)
      
      const response = await fetch('/api/admin/ebooks', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      })
      
      const data = await response.json()
      
      if (response.ok) {
        setMessage('✅ Ebook berhasil diupload!')
        setEbookForm({
          title: '',
          description: '',
          author: '',
          category: 'Cyber Security',
          file: null
        })
      } else {
        setMessage(`❌ Error: ${data.message}`)
      }
    } catch (error) {
      setMessage('❌ Error upload ebook')
    }
    
    setIsLoading(false)
  }

  const clearAllData = async () => {
    if (!confirm('⚠️ Yakin ingin menghapus SEMUA data dummy? User login akan tetap dipertahankan.')) {
      return
    }
    
    setIsLoading(true)
    setMessage('')

    const token = getValidToken()
    if (!token) {
      setMessage('❌ Token tidak valid. Silakan login ulang.')
      setIsLoading(false)
      return
    }
    
    try {
      const response = await fetch('/api/admin/clear-data', {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      
      const data = await response.json()
      
      if (response.ok) {
        setMessage('✅ Semua data dummy berhasil dihapus!')
      } else {
        setMessage(`❌ Error: ${data.message}`)
      }
    } catch (error) {
      setMessage('❌ Error menghapus data')
    }
    
    setIsLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Simple Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="px-6 py-4">
          <h1 className="text-xl font-semibold text-gray-900">Admin Panel - Data Management</h1>
        </div>
      </header>
      
      <div className="flex">
        {/* Simple Sidebar */}
        <nav className="w-64 bg-white shadow-sm min-h-screen p-4">
          <div className="space-y-2">
            <button 
              onClick={() => router.push('/admin')}
              className="w-full text-left px-3 py-2 text-gray-700 hover:bg-gray-100 rounded"
            >
              🏠 Dashboard
            </button>
            <button 
              onClick={() => router.push('/admin/courses')}
              className="w-full text-left px-3 py-2 text-gray-700 hover:bg-gray-100 rounded"
            >
              📚 Courses
            </button>
            <button 
              onClick={() => router.push('/admin/data-management')}
              className="w-full text-left px-3 py-2 bg-blue-100 text-blue-700 rounded"
            >
              📁 Data Management
            </button>
          </div>
        </nav>
        
        <main className="flex-1 p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              📁 Data Management
            </h1>
            <p className="text-gray-600">
              Kelola data real: courses, ebooks, dan pembersihan data dummy
            </p>
          </div>

          {/* Tabs */}
          <div className="mb-6">
            <nav className="flex space-x-8">
              {[
                { id: 'courses', label: '📚 Courses', icon: '📚' },
                { id: 'ebooks', label: '📖 Ebooks', icon: '📖' },
                { id: 'import', label: '🧹 Data Actions', icon: '🧹' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {message && (
            <div className={`p-4 rounded-lg mb-6 ${
              message.includes('✅') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
            }`}>
              {message}
            </div>
          )}

          {/* Course Tab */}
          {activeTab === 'courses' && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4">➕ Tambah Course Baru</h2>
              
              <form onSubmit={handleCourseSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Judul Course *
                  </label>
                  <input
                    type="text"
                    required
                    value={courseForm.title}
                    onChange={(e) => setCourseForm({...courseForm, title: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Contoh: Cyber Security Awareness untuk TNI AU"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Deskripsi *
                  </label>
                  <textarea
                    required
                    value={courseForm.description}
                    onChange={(e) => setCourseForm({...courseForm, description: e.target.value})}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Deskripsi lengkap course..."
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Level
                    </label>
                    <select
                      value={courseForm.level}
                      onChange={(e) => setCourseForm({...courseForm, level: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="Dasar">Dasar</option>
                      <option value="Menengah">Menengah</option>
                      <option value="Lanjutan">Lanjutan</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Durasi
                    </label>
                    <input
                      type="text"
                      value={courseForm.duration}
                      onChange={(e) => setCourseForm({...courseForm, duration: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Contoh: 4 jam"
                    />
                  </div>
                </div>
                
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                  {isLoading ? '⏳ Menambahkan...' : '➕ Tambah Course'}
                </button>
              </form>
            </div>
          )}

          {/* Ebook Tab */}
          {activeTab === 'ebooks' && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4">📖 Upload Ebook Baru</h2>
              
              <form onSubmit={handleEbookSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Judul Ebook *
                  </label>
                  <input
                    type="text"
                    required
                    value={ebookForm.title}
                    onChange={(e) => setEbookForm({...ebookForm, title: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Contoh: Panduan Keamanan Siber TNI AU 2025"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Deskripsi
                  </label>
                  <textarea
                    value={ebookForm.description}
                    onChange={(e) => setEbookForm({...ebookForm, description: e.target.value})}
                    rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Deskripsi singkat ebook..."
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Penulis
                    </label>
                    <input
                      type="text"
                      value={ebookForm.author}
                      onChange={(e) => setEbookForm({...ebookForm, author: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Nama penulis"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Kategori
                    </label>
                    <select
                      value={ebookForm.category}
                      onChange={(e) => setEbookForm({...ebookForm, category: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="Cyber Security">Cyber Security</option>
                      <option value="Network Security">Network Security</option>
                      <option value="Information Security">Information Security</option>
                      <option value="Digital Forensics">Digital Forensics</option>
                      <option value="Risk Management">Risk Management</option>
                    </select>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    File Ebook (PDF) *
                  </label>
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={(e) => setEbookForm({...ebookForm, file: e.target.files?.[0] || null})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:opacity-50"
                >
                  {isLoading ? '⏳ Mengupload...' : '📤 Upload Ebook'}
                </button>
              </form>
            </div>
          )}

          {/* Data Actions Tab */}
          {activeTab === 'import' && (
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold mb-4">🧹 Pembersihan Data</h2>
                <p className="text-gray-600 mb-4">
                  Hapus semua data dummy (courses, ebooks, enrollments, dll) tapi tetap pertahankan user login.
                </p>
                
                <button
                  onClick={clearAllData}
                  disabled={isLoading}
                  className="bg-red-600 text-white py-2 px-6 rounded-md hover:bg-red-700 disabled:opacity-50"
                >
                  {isLoading ? '⏳ Menghapus...' : '🗑️ Clear Data Dummy'}
                </button>
              </div>
              
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold mb-4">📊 Info Database</h2>
                <p className="text-gray-600 mb-4">
                  Struktur database sudah siap untuk data real:
                </p>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="bg-gray-50 p-3 rounded">
                    <h3 className="font-semibold">✅ Tables Ready:</h3>
                    <ul className="mt-2 space-y-1">
                      <li>• Users (Login preserved)</li>
                      <li>• Courses & Chapters</li>
                      <li>• Quizzes & Options</li>
                      <li>• Ebooks</li>
                      <li>• Enrollments</li>
                      <li>• Certificates</li>
                    </ul>
                  </div>
                  
                  <div className="bg-gray-50 p-3 rounded">
                    <h3 className="font-semibold">📝 Next Steps:</h3>
                    <ul className="mt-2 space-y-1">
                      <li>• Input real courses</li>
                      <li>• Upload real ebooks</li>
                      <li>• Add infografis system</li>
                      <li>• Test all features</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
