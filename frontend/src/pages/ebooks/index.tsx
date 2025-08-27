// src/pages/ebooks/index.tsx
import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import Header from '../../components/Header'
import { useAuth } from '../../contexts/AuthContext'

interface EBook {
  id: number
  title: string
  description: string
  author: string
  category: string
  fileName: string
  filePath: string
  fileSize: number
  downloads: number
  createdAt: string
  uploader: {
    name: string
    rank: string
  }
}

export default function EBooks() {
  const [ebooks, setEbooks] = useState<EBook[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login')
      return
    }
    if (!authLoading && isAuthenticated) {
      fetchEbooks()
    }
  }, [isAuthenticated, authLoading, router])

  const fetchEbooks = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/ebooks')
      if (!response.ok) {
        throw new Error('Gagal mengambil data e-book')
      }
      const data = await response.json()
      setEbooks(data)
    } catch (error) {
      console.error('Error fetching ebooks:', error)
      setError('Gagal memuat e-book. Silakan coba lagi.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDownload = async (ebookId: number, fileName: string) => {
    try {
      // Update download count
      await fetch(`/api/ebooks/${ebookId}/download`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      })

      // Download file
      const link = document.createElement('a')
      link.href = `/uploads/ebooks/${fileName}`
      link.download = fileName
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      // Update local state
      setEbooks(prev => prev.map(ebook => 
        ebook.id === ebookId 
          ? { ...ebook, downloads: ebook.downloads + 1 }
          : ebook
      ))
    } catch (error) {
      console.error('Error downloading ebook:', error)
      alert('Gagal mengunduh e-book')
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const filteredEbooks = ebooks.filter(ebook => {
    const matchesSearch = ebook.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ebook.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ebook.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = categoryFilter === 'all' || ebook.category === categoryFilter
    return matchesSearch && matchesCategory
  })

  const categories = ['all', ...Array.from(new Set(ebooks.map(ebook => ebook.category)))]

  if (authLoading || isLoading) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-xl text-gray-600">Memuat e-book...</p>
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
              onClick={fetchEbooks} 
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
      <section className="relative bg-gradient-to-r from-green-900 via-teal-900 to-blue-900 text-white py-20 overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-10 left-10 w-32 h-32 bg-green-400 rounded-full opacity-10 animate-pulse"></div>
          <div className="absolute top-32 right-20 w-24 h-24 bg-teal-400 rounded-full opacity-20 animate-bounce"></div>
          <div className="absolute bottom-20 left-1/4 w-20 h-20 bg-blue-400 rounded-full opacity-15 animate-ping"></div>
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center animate-fade-in-up">
            <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-green-400 to-teal-200 bg-clip-text text-transparent">
              📖 Perpustakaan Digital
            </h1>
            <p className="text-xl text-teal-200 max-w-2xl mx-auto">
              Koleksi e-book dan referensi keamanan siber untuk TNI Angkatan Udara
            </p>
          </div>
        </div>
      </section>

      {/* Search and Filter */}
      <section className="py-8 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🔍 Cari E-Book
                </label>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="Cari judul, penulis, atau deskripsi..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  📂 Kategori
                </label>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                >
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category === 'all' ? 'Semua Kategori' : category}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* E-Books Grid */}
      <section className="py-8 bg-white">
        <div className="container mx-auto px-4">
          {filteredEbooks.length === 0 ? (
            <div className="text-center py-20">
              <div className="bg-gray-50 rounded-3xl shadow-xl p-12 max-w-2xl mx-auto animate-fade-in">
                <div className="text-8xl mb-6">📚</div>
                <h3 className="text-3xl font-bold mb-4 text-gray-800">
                  {searchTerm || categoryFilter !== 'all' ? 'Tidak Ada E-Book Ditemukan' : 'E-Book Sedang Dipersiapkan'}
                </h3>
                <p className="text-gray-600 mb-8 text-lg">
                  {searchTerm || categoryFilter !== 'all' 
                    ? 'Coba ubah kata kunci pencarian atau filter kategori'
                    : 'Admin sedang mengupload koleksi e-book untuk Anda. Silakan kembali lagi nanti.'
                  }
                </p>
                <div className="flex justify-center space-x-4">
                  {(searchTerm || categoryFilter !== 'all') && (
                    <button 
                      onClick={() => {
                        setSearchTerm('')
                        setCategoryFilter('all')
                      }}
                      className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors"
                    >
                      🔄 Reset Filter
                    </button>
                  )}
                  <Link href="/courses" className="inline-block">
                    <button className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors">
                      📚 Lihat Kursus
                    </button>
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gray-800 mb-4">
                  {filteredEbooks.length} E-Book Tersedia
                </h2>
                <div className="w-24 h-1 bg-gradient-to-r from-green-600 to-teal-600 mx-auto"></div>
              </div>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredEbooks.map((ebook, index) => (
                  <div
                    key={ebook.id}
                    className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transform hover:-translate-y-3 transition-all duration-500 overflow-hidden border-t-4 border-green-500 animate-fade-in"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    {/* E-Book Cover */}
                    <div className="h-48 bg-gradient-to-br from-green-500 via-teal-600 to-blue-600 flex items-center justify-center relative overflow-hidden">
                      <div className="absolute inset-0 bg-black opacity-20"></div>
                      <span className="text-6xl relative z-10 transform group-hover:scale-110 transition-transform duration-300">
                        📖
                      </span>
                      <div className="absolute top-4 right-4 bg-white bg-opacity-20 backdrop-blur-sm rounded-full px-3 py-1">
                        <span className="text-white text-sm font-medium">{ebook.category}</span>
                      </div>
                      <div className="absolute bottom-4 left-4 bg-white bg-opacity-20 backdrop-blur-sm rounded-full px-3 py-1">
                        <span className="text-white text-xs">PDF • {formatFileSize(ebook.fileSize)}</span>
                      </div>
                    </div>
                    
                    {/* E-Book Content */}
                    <div className="p-6">
                      <h3 className="text-xl font-bold mb-3 text-gray-800 group-hover:text-green-600 transition-colors line-clamp-2">
                        {ebook.title}
                      </h3>
                      {ebook.description && (
                        <p className="text-gray-600 mb-4 line-clamp-3 leading-relaxed text-sm">
                          {ebook.description}
                        </p>
                      )}
                      
                      {/* Author & Meta */}
                      <div className="mb-4 space-y-2">
                        {ebook.author && (
                          <div className="flex items-center text-sm text-gray-600">
                            <span className="font-medium">👤 Penulis:</span>
                            <span className="ml-2">{ebook.author}</span>
                          </div>
                        )}
                        <div className="flex items-center text-sm text-gray-600">
                          <span className="font-medium">📤 Upload oleh:</span>
                          <span className="ml-2">{ebook.uploader.rank} {ebook.uploader.name}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm text-gray-500">
                          <span>📅 {new Date(ebook.createdAt).toLocaleDateString('id-ID')}</span>
                          <span>⬇️ {ebook.downloads} downloads</span>
                        </div>
                      </div>
                      
                      {/* Action Button */}
                      <button
                        onClick={() => handleDownload(ebook.id, ebook.fileName)}
                        className="w-full bg-gradient-to-r from-green-600 to-teal-600 text-white py-3 rounded-lg font-semibold hover:from-green-700 hover:to-teal-700 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
                      >
                        📥 Download PDF
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-green-900 to-teal-900 text-white">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-3xl font-bold mb-4">Punya E-Book Berkualitas?</h3>
          <p className="text-green-200 mb-8 max-w-2xl mx-auto">
            Bagikan pengetahuan Anda dengan mengunggah e-book atau referensi yang bermanfaat untuk rekan-rekan TNI AU
          </p>
          <div className="flex justify-center space-x-4">
            <Link href="/admin/ebooks">
              <button className="bg-green-500 text-white px-8 py-3 rounded-lg font-semibold hover:bg-green-400 transform hover:scale-105 transition-all duration-300">
                📤 Upload E-Book
              </button>
            </Link>
            <Link href="/courses">
              <button className="border-2 border-green-500 text-green-400 px-8 py-3 rounded-lg font-semibold hover:bg-green-500 hover:text-white transform hover:scale-105 transition-all duration-300">
                📚 Lihat Kursus
              </button>
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
