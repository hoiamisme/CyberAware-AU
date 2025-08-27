// src/pages/digital-resources/index.tsx - Admin E-books Management
import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Header from '../../components/Header'
import { useAuth } from '../../contexts/AuthContext'

interface Ebook {
  id: number
  title: string
  description: string | null
  author: string | null
  category: string
  fileName: string
  filePath: string
  fileSize: number
  isPublished: boolean
  downloads: number
  createdAt: string
  updatedAt: string
  uploader: {
    name: string
    rank: string | null
  }
}

interface NewEbook {
  title: string
  description: string
  author: string
  category: string
}

export default function DigitalResourcesManagement() {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()
  const [ebooks, setEbooks] = useState<Ebook[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [formData, setFormData] = useState<NewEbook>({
    title: '',
    description: '',
    author: '',
    category: 'Cyber Security'
  })
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/ac7f2f8b9d6e1c4a8e3b2f7d9c5a1e4b')
      return
    }
    
    if (user?.role !== 'admin') {
      router.push('/')
      return
    }
    
    fetchEbooks()
  }, [isAuthenticated, user])

  const fetchEbooks = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/admin/ebooks', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        setEbooks(data)
      } else {
        setError('Gagal memuat data e-book')
      }
    } catch (error) {
      setError('Terjadi kesalahan saat memuat data')
    } finally {
      setLoading(false)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.type !== 'application/pdf') {
        alert('Hanya file PDF yang diperbolehkan!')
        return
      }
      if (file.size > 50 * 1024 * 1024) { // 50MB limit
        alert('Ukuran file maksimal 50MB!')
        return
      }
      setSelectedFile(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!selectedFile) {
      alert('Pilih file PDF terlebih dahulu!')
      return
    }
    
    try {
      setUploading(true)
      
      const uploadFormData = new FormData()
      uploadFormData.append('file', selectedFile)
      uploadFormData.append('title', formData.title)
      uploadFormData.append('description', formData.description)
      uploadFormData.append('author', formData.author)
      uploadFormData.append('category', formData.category)
      
      const response = await fetch('/api/admin/ebooks/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: uploadFormData
      })
      
      if (response.ok) {
        await fetchEbooks() // Refresh data
        setShowForm(false)
        setFormData({
          title: '',
          description: '',
          author: '',
          category: 'Cyber Security'
        })
        setSelectedFile(null)
        alert('E-book berhasil diupload!')
      } else {
        const errorData = await response.json()
        alert(errorData.error || 'Gagal mengupload e-book')
      }
    } catch (error) {
      alert('Terjadi kesalahan saat mengupload e-book')
    } finally {
      setUploading(false)
    }
  }

  const togglePublishStatus = async (ebookId: number, currentStatus: boolean) => {
    try {
      const response = await fetch(`/api/admin/ebooks/${ebookId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ isPublished: !currentStatus })
      })
      
      if (response.ok) {
        await fetchEbooks() // Refresh data
        alert(`E-book berhasil ${!currentStatus ? 'dipublish' : 'di-unpublish'}!`)
      } else {
        const errorData = await response.json()
        alert(errorData.error || 'Gagal mengubah status publikasi')
      }
    } catch (error) {
      alert('Terjadi kesalahan saat mengubah status publikasi')
    }
  }

  const handleDelete = async (ebookId: number, ebookTitle: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus e-book "${ebookTitle}"?`)) {
      return
    }
    
    try {
      const response = await fetch(`/api/admin/ebooks/${ebookId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })
      
      if (response.ok) {
        await fetchEbooks() // Refresh data
        alert('E-book berhasil dihapus!')
      } else {
        const errorData = await response.json()
        alert(errorData.error || 'Gagal menghapus e-book')
      }
    } catch (error) {
      alert('Terjadi kesalahan saat menghapus e-book')
    }
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      author: '',
      category: 'Cyber Security'
    })
    setSelectedFile(null)
    setShowForm(false)
  }

  if (!isAuthenticated || user?.role !== 'admin') {
    return null
  }

  const publishedCount = ebooks.filter(ebook => ebook.isPublished).length
  const totalDownloads = ebooks.reduce((sum, ebook) => sum + ebook.downloads, 0)

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                ðŸ“– Manajemen Digital Resources
              </h1>
              <p className="text-gray-600">
                Kelola e-book dan materi digital TNI AU - Data Real-time dengan Database
              </p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => fetchEbooks()}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                ðŸ”„ Refresh Data
              </button>
              <button
                onClick={() => setShowForm(!showForm)}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
              >
                {showForm ? 'âŒ Batal' : 'ðŸ“¤ Upload E-book'}
              </button>
            </div>
          </div>
          
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{ebooks.length}</div>
              <div className="text-sm text-blue-800">Total E-book</div>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{publishedCount}</div>
              <div className="text-sm text-green-800">Dipublish</div>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">{totalDownloads}</div>
              <div className="text-sm text-orange-800">Total Download</div>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {[...new Set(ebooks.map(e => e.category))].length}
              </div>
              <div className="text-sm text-purple-800">Kategori</div>
            </div>
          </div>
        </div>

        {/* Upload Form */}
        {showForm && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              ðŸ“¤ Upload E-book Baru
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  File PDF *
                </label>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
                {selectedFile && (
                  <p className="text-sm text-green-600 mt-1">
                    âœ… {selectedFile.name} - {formatFileSize(selectedFile.size)}
                  </p>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Judul E-book *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Masukkan judul e-book"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Deskripsi
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Masukkan deskripsi e-book"
                  rows={3}
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Penulis
                  </label>
                  <input
                    type="text"
                    value={formData.author}
                    onChange={(e) => setFormData({...formData, author: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Nama penulis"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Kategori *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  >
                    <option value="Cyber Security">Cyber Security</option>
                    <option value="Network Security">Network Security</option>
                    <option value="Information Security">Information Security</option>
                    <option value="Digital Forensics">Digital Forensics</option>
                    <option value="Pentesting">Pentesting</option>
                    <option value="Awareness">Awareness</option>
                    <option value="Compliance">Compliance</option>
                    <option value="General">General</option>
                  </select>
                </div>
              </div>
              
              <div className="flex space-x-3 pt-4">
                <button
                  type="submit"
                  disabled={uploading}
                  className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-400"
                >
                  {uploading ? 'â³ Uploading...' : 'ðŸ“¤ Upload E-book'}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700 transition-colors"
                >
                  âŒ Batal
                </button>
              </div>
            </form>
          </div>
        )}

        {/* E-books List */}
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : error ? (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        ) : ebooks.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <div className="text-6xl mb-4">ðŸ“–</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              Belum Ada E-book
            </h3>
            <p className="text-gray-500 mb-4">
              Upload e-book pertama untuk digital library TNI AU
            </p>
            <button
              onClick={() => setShowForm(true)}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              ðŸ“¤ Upload E-book Pertama
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      E-book
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Kategori & Author
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      File Info
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status & Stats
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Uploader
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {ebooks.map((ebook) => (
                    <tr key={ebook.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {ebook.title}
                          </div>
                          <div className="text-sm text-gray-500 line-clamp-2">
                            {ebook.description || 'Tidak ada deskripsi'}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">
                          ðŸ“‚ {ebook.category}
                        </div>
                        <div className="text-sm text-gray-500">
                          âœï¸ {ebook.author || 'Unknown'}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">
                          ðŸ“„ {ebook.fileName}
                        </div>
                        <div className="text-sm text-gray-500">
                          ðŸ’¾ {formatFileSize(ebook.fileSize)}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col space-y-1">
                          <span className={`inline-flex px-2 py-1 text-xs rounded-full font-medium ${
                            ebook.isPublished 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {ebook.isPublished ? 'âœ… Published' : 'â³ Draft'}
                          </span>
                          <div className="text-sm text-gray-500">
                            ðŸ“¥ {ebook.downloads} downloads
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        <div>{ebook.uploader.rank} {ebook.uploader.name}</div>
                        <div>{new Date(ebook.createdAt).toLocaleDateString('id-ID')}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col space-y-2">
                          <button
                            onClick={() => togglePublishStatus(ebook.id, ebook.isPublished)}
                            className={`px-3 py-1 rounded text-sm transition-colors ${
                              ebook.isPublished
                                ? 'bg-yellow-600 text-white hover:bg-yellow-700'
                                : 'bg-green-600 text-white hover:bg-green-700'
                            }`}
                          >
                            {ebook.isPublished ? 'ðŸ“ Unpublish' : 'âœ… Publish'}
                          </button>
                          <button
                            onClick={() => handleDelete(ebook.id, ebook.title)}
                            className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 transition-colors"
                          >
                            ðŸ—‘ï¸ Hapus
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
