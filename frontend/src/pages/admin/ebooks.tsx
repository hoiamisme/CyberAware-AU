// src/pages/admin/ebooks.tsx
import { useState, useEffect } from 'react'
import Header from '../../components/Header'
import { useAuth } from '../../contexts/AuthContext'
import { useRouter } from 'next/router'

interface Ebook {
  id: number
  title: string
  description: string
  author: string
  category: string
  fileName: string
  fileSize: number
  downloads: number
  isPublished: boolean
  createdAt: string
  uploader: {
    name: string
    rank: string
  }
}

export default function AdminEbooks() {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()
  const [ebooks, setEbooks] = useState<Ebook[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [uploadForm, setUploadForm] = useState({
    title: '',
    description: '',
    author: '',
    category: 'Cyber Security'
  })
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)

  // Redirect if not admin
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      router.push('/dashboard')
    }
  }, [isAuthenticated, user, router])

  useEffect(() => {
    if (isAuthenticated && user?.role === 'admin') {
      fetchEbooks()
    }
  }, [isAuthenticated, user])

  const fetchEbooks = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/admin/ebooks')
      if (response.ok) {
        const data = await response.json()
        setEbooks(data)
      }
    } catch (error) {
      console.error('Error fetching ebooks:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.type !== 'application/pdf') {
        alert('Hanya file PDF yang diperbolehkan')
        return
      }
      if (file.size > 50 * 1024 * 1024) { // 50MB limit
        alert('Ukuran file maksimal 50MB')
        return
      }
      setSelectedFile(file)
    }
  }

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!selectedFile || !uploadForm.title) {
      alert('Judul dan file PDF harus diisi')
      return
    }

    setIsUploading(true)

    try {
      // Create FormData for file upload
      const formData = new FormData()
      formData.append('file', selectedFile)
      formData.append('title', uploadForm.title)
      formData.append('description', uploadForm.description)
      formData.append('author', uploadForm.author)
      formData.append('category', uploadForm.category)
      formData.append('uploadedBy', user?.id?.toString() || '1')

      const response = await fetch('/api/admin/ebooks/upload', {
        method: 'POST',
        body: formData
      })

      if (response.ok) {
        alert('E-book berhasil diupload!')
        setUploadForm({
          title: '',
          description: '',
          author: '',
          category: 'Cyber Security'
        })
        setSelectedFile(null)
        fetchEbooks()
      } else {
        const error = await response.json()
        alert(`Gagal upload: ${error.message}`)
      }
    } catch (error) {
      console.error('Upload error:', error)
      alert('Terjadi kesalahan saat upload')
    } finally {
      setIsUploading(false)
    }
  }

  const togglePublish = async (ebookId: number, currentStatus: boolean) => {
    try {
      const response = await fetch(`/api/admin/ebooks/${ebookId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          isPublished: !currentStatus
        })
      })

      if (response.ok) {
        fetchEbooks()
      }
    } catch (error) {
      console.error('Error toggling publish status:', error)
    }
  }

  const deleteEbook = async (ebookId: number, fileName: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus e-book ini?')) {
      return
    }

    try {
      const response = await fetch(`/api/admin/ebooks/${ebookId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        alert('E-book berhasil dihapus')
        fetchEbooks()
      }
    } catch (error) {
      console.error('Error deleting ebook:', error)
      alert('Gagal menghapus e-book')
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  if (!isAuthenticated || user?.role !== 'admin') {
    return null
  }

  return (
    <>
      <Header />
      
      {/* Admin Header */}
      <section className="bg-gradient-to-r from-green-600 via-teal-700 to-blue-800 text-white py-8">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Kelola E-Book</h1>
              <p className="text-green-200">Upload dan kelola koleksi e-book perpustakaan digital</p>
            </div>
            <div className="text-green-200">
              <p className="text-sm">Total E-Book: <span className="text-white font-semibold">{ebooks.length}</span></p>
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* Upload Form */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 sticky top-4">
              <h2 className="text-xl font-bold mb-6 text-gray-800">📤 Upload E-Book Baru</h2>
              
              <form onSubmit={handleUpload} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Judul E-Book *
                  </label>
                  <input
                    type="text"
                    value={uploadForm.title}
                    onChange={(e) => setUploadForm({...uploadForm, title: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="Masukkan judul e-book"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Deskripsi
                  </label>
                  <textarea
                    value={uploadForm.description}
                    onChange={(e) => setUploadForm({...uploadForm, description: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    rows={3}
                    placeholder="Deskripsi singkat tentang e-book"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Penulis
                  </label>
                  <input
                    type="text"
                    value={uploadForm.author}
                    onChange={(e) => setUploadForm({...uploadForm, author: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="Nama penulis"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Kategori
                  </label>
                  <select
                    value={uploadForm.category}
                    onChange={(e) => setUploadForm({...uploadForm, category: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  >
                    <option value="Cyber Security">Cyber Security</option>
                    <option value="Network Security">Network Security</option>
                    <option value="Information Security">Information Security</option>
                    <option value="Digital Forensics">Digital Forensics</option>
                    <option value="Ethical Hacking">Ethical Hacking</option>
                    <option value="Risk Management">Risk Management</option>
                    <option value="Compliance">Compliance</option>
                    <option value="General">General</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    File PDF *
                  </label>
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={handleFileSelect}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Maksimal 50MB, format PDF only
                  </p>
                  {selectedFile && (
                    <div className="mt-2 p-2 bg-green-50 rounded border">
                      <p className="text-sm text-green-700">
                        📄 {selectedFile.name} ({formatFileSize(selectedFile.size)})
                      </p>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isUploading || !selectedFile || !uploadForm.title}
                  className={`w-full py-3 rounded-lg font-semibold transition-all ${
                    isUploading || !selectedFile || !uploadForm.title
                      ? 'bg-gray-400 text-gray-700 cursor-not-allowed'
                      : 'bg-gradient-to-r from-green-600 to-teal-600 text-white hover:from-green-700 hover:to-teal-700'
                  }`}
                >
                  {isUploading ? '⏳ Uploading...' : '📤 Upload E-Book'}
                </button>
              </form>
            </div>
          </div>

          {/* E-Books List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold mb-6 text-gray-800">📚 Daftar E-Book</h2>
              
              {isLoading ? (
                <div className="text-center py-8">
                  <div className="w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-gray-600">Memuat data...</p>
                </div>
              ) : ebooks.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-6xl mb-4">📚</div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Belum Ada E-Book</h3>
                  <p className="text-gray-600">Upload e-book pertama Anda menggunakan form di samping</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {ebooks.map((ebook) => (
                    <div
                      key={ebook.id}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-800 mb-1">{ebook.title}</h3>
                          <p className="text-sm text-gray-600 mb-2">{ebook.description}</p>
                          <div className="flex items-center space-x-4 text-xs text-gray-500">
                            <span>👤 {ebook.author || 'Unknown'}</span>
                            <span>📂 {ebook.category}</span>
                            <span>📄 {formatFileSize(ebook.fileSize)}</span>
                            <span>⬇️ {ebook.downloads} downloads</span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            ebook.isPublished 
                              ? 'bg-green-100 text-green-600' 
                              : 'bg-yellow-100 text-yellow-600'
                          }`}>
                            {ebook.isPublished ? 'Published' : 'Draft'}
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <div className="text-xs text-gray-500">
                          Upload: {new Date(ebook.createdAt).toLocaleDateString('id-ID')} 
                          oleh {ebook.uploader.rank} {ebook.uploader.name}
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => togglePublish(ebook.id, ebook.isPublished)}
                            className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                              ebook.isPublished
                                ? 'bg-yellow-500 text-white hover:bg-yellow-600'
                                : 'bg-green-500 text-white hover:bg-green-600'
                            }`}
                          >
                            {ebook.isPublished ? 'Unpublish' : 'Publish'}
                          </button>
                          <button
                            onClick={() => deleteEbook(ebook.id, ebook.fileName)}
                            className="px-3 py-1 bg-red-500 text-white rounded text-sm font-medium hover:bg-red-600 transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
