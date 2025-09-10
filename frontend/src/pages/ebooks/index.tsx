// src/pages/ebooks/index.tsx
import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import MainHeader from '../../components/MainHeader'
import { useAuth } from '../../contexts/AuthContext'
import { getValidToken } from '../../utils/tokenUtils'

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
      const token = getValidToken()
      if (!token) {
        alert('Token tidak valid. Silakan login ulang.')
        return
      }

      // Update download count
      await fetch(`/api/ebooks/${ebookId}/download`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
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
      <div className="min-h-screen bg-gradient-to-b from-purple-900 via-indigo-800 to-blue-900">
        <MainHeader />
        <div className="pt-20 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="w-20 h-20 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
            <p className="text-xl text-white font-medium">Memuat perpustakaan digital...</p>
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
      <div className="min-h-screen bg-gradient-to-b from-purple-900 via-indigo-800 to-blue-900">
        <MainHeader />
        <div className="pt-20 flex items-center justify-center min-h-screen">
          <div className="text-center bg-white/10 backdrop-blur-md p-8 rounded-3xl shadow-xl">
            <div className="text-6xl mb-4">⚠️</div>
            <p className="text-red-200 mb-6 text-xl">{error}</p>
            <button 
              onClick={fetchEbooks} 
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
    <div className="min-h-screen bg-gradient-to-b from-purple-900 via-indigo-800 to-blue-900">
      <MainHeader />
      
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-32 h-32 bg-purple-400/20 rounded-full animate-pulse"></div>
        <div className="absolute top-40 right-20 w-24 h-24 bg-yellow-300/20 rounded-full animate-bounce"></div>
        <div className="absolute bottom-32 left-1/4 w-28 h-28 bg-indigo-400/20 rounded-full animate-ping"></div>
        <div className="absolute top-60 left-1/2 w-20 h-20 bg-purple-300/20 rounded-full animate-pulse"></div>
      </div>

      {/* Page Header */}
      <div className="pt-24 pb-16 relative z-10">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-yellow-400 via-yellow-300 to-purple-300 bg-clip-text text-transparent animate-fade-in-up">
              📖 Perpustakaan Digital
            </h1>
            <p className="text-xl text-purple-200 max-w-3xl mx-auto leading-relaxed">
              Koleksi lengkap e-book dan referensi keamanan siber untuk meningkatkan pengetahuan personel TNI AU
            </p>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="container mx-auto px-4 mb-8 relative z-10">
        <div className="bg-white/10 backdrop-blur-md rounded-3xl shadow-2xl p-6 border border-white/20">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-white mb-3">
                🔍 Cari E-Book
              </label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white placeholder-white/70 focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition-all duration-300"
                placeholder="Cari judul, penulis, atau deskripsi..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-white mb-3">
                📂 Filter Kategori
              </label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full px-4 py-3 bg-white/20 border border-white/30 rounded-xl text-white focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition-all duration-300"
              >
                {categories.map(category => (
                  <option key={category} value={category} className="bg-purple-900 text-white">
                    {category === 'all' ? 'Semua Kategori' : category}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* E-Books Grid */}
      <div className="container mx-auto px-4 pb-20 relative z-10">
        {filteredEbooks.length === 0 ? (
          <div className="text-center py-20">
            <div className="bg-white/10 backdrop-blur-md rounded-3xl shadow-2xl p-12 max-w-2xl mx-auto border border-white/20">
              <div className="text-8xl mb-6">📚</div>
              <h3 className="text-3xl font-bold mb-4 text-white">
                {searchTerm || categoryFilter !== 'all' ? 'Tidak Ada E-Book Ditemukan' : 'E-Book Sedang Dipersiapkan'}
              </h3>
              <p className="text-purple-200 mb-8 text-lg leading-relaxed">
                {searchTerm || categoryFilter !== 'all' 
                  ? 'Coba ubah kata kunci pencarian atau pilih kategori yang berbeda'
                  : 'Tim ahli kami sedang mengupload koleksi e-book berkualitas tinggi untuk Anda. Silakan kembali lagi nanti.'
                }
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                {(searchTerm || categoryFilter !== 'all') && (
                  <button 
                    onClick={() => {
                      setSearchTerm('')
                      setCategoryFilter('all')
                    }}
                    className="bg-gradient-to-r from-purple-500 to-purple-600 text-white px-8 py-3 rounded-xl font-semibold hover:from-purple-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105"
                  >
                    🔄 Reset Filter
                  </button>
                )}
                <Link href="/courses" className="inline-block">
                  <button className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-8 py-3 rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 transition-all duration-300 transform hover:scale-105">
                    📚 Lihat Kursus
                  </button>
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-white mb-4">
                {filteredEbooks.length} E-Book Tersedia
              </h2>
              <div className="w-24 h-1 bg-gradient-to-r from-yellow-400 to-purple-400 mx-auto rounded-full"></div>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredEbooks.map((ebook, index) => (
                <div
                  key={ebook.id}
                  className="group bg-white/10 backdrop-blur-md rounded-3xl shadow-2xl hover:shadow-purple-500/20 transform hover:-translate-y-2 transition-all duration-500 overflow-hidden border border-white/20 hover:border-yellow-400/50"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {/* E-Book Cover */}
                  <div className="h-48 bg-gradient-to-br from-purple-600 via-indigo-600 to-blue-600 flex items-center justify-center relative overflow-hidden">
                    <div className="absolute inset-0 bg-black/30"></div>
                    <span className="text-6xl relative z-10 transform group-hover:scale-110 transition-transform duration-300">
                      📖
                    </span>
                    <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-sm rounded-full px-3 py-1">
                      <span className="text-white text-sm font-medium">{ebook.category}</span>
                    </div>
                    <div className="absolute bottom-4 left-4 bg-white/20 backdrop-blur-sm rounded-full px-3 py-1">
                      <span className="text-white text-xs">PDF • {formatFileSize(ebook.fileSize)}</span>
                    </div>
                  </div>
                  
                  {/* E-Book Content */}
                  <div className="p-6">
                    <h3 className="text-xl font-bold mb-3 text-white group-hover:text-yellow-300 transition-colors line-clamp-2">
                      {ebook.title}
                    </h3>
                    {ebook.description && (
                      <p className="text-purple-200 mb-4 line-clamp-3 leading-relaxed text-sm">
                        {ebook.description}
                      </p>
                    )}
                    
                    {/* Author & Meta */}
                    <div className="mb-6 space-y-3">
                      {ebook.author && (
                        <div className="flex items-center text-sm">
                          <span className="text-yellow-400 font-medium">👤 Penulis:</span>
                          <span className="ml-2 text-purple-200">{ebook.author}</span>
                        </div>
                      )}
                      <div className="flex items-center text-sm">
                        <span className="text-yellow-400 font-medium">📤 Upload oleh:</span>
                        <span className="ml-2 text-purple-200">{ebook.uploader.rank} {ebook.uploader.name}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <div className="bg-white/10 rounded-lg px-3 py-1">
                          <span className="text-purple-200">📅 {new Date(ebook.createdAt).toLocaleDateString('id-ID')}</span>
                        </div>
                        <div className="bg-white/10 rounded-lg px-3 py-1">
                          <span className="text-purple-200">⬇️ {ebook.downloads} downloads</span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Action Button */}
                    <button
                      onClick={() => handleDownload(ebook.id, ebook.fileName)}
                      className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 text-purple-900 py-3 rounded-xl font-bold hover:from-yellow-600 hover:to-yellow-700 transform hover:scale-105 transition-all duration-300 shadow-lg"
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

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-purple-500/20 to-indigo-500/20 backdrop-blur-md border-t border-white/20 py-16 relative z-10">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-3xl font-bold mb-4 text-white">Punya E-Book Berkualitas?</h3>
          <p className="text-purple-200 mb-8 max-w-2xl mx-auto leading-relaxed">
            Bagikan pengetahuan dan expertise Anda dengan mengunggah e-book atau referensi yang bermanfaat untuk seluruh personel TNI AU
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/admin/ebooks">
              <button className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-purple-900 px-8 py-4 rounded-xl font-bold hover:from-yellow-600 hover:to-yellow-700 transform hover:scale-105 transition-all duration-300 shadow-lg">
                📤 Upload E-Book
              </button>
            </Link>
            <Link href="/courses">
              <button className="border-2 border-yellow-400 text-yellow-400 px-8 py-4 rounded-xl font-semibold hover:bg-yellow-400 hover:text-purple-900 transform hover:scale-105 transition-all duration-300">
                📚 Lihat Kursus
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
