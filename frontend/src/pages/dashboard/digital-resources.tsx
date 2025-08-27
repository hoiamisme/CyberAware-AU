// src/pages/dashboard/digital-resources.tsx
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

export default function DigitalResources() {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()
  const [ebooks, setEbooks] = useState<EBook[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
    fetchEbooks()
  }, [isAuthenticated])

  const fetchEbooks = async () => {
    try {
      const response = await fetch('/api/ebooks')
      if (response.ok) {
        const data = await response.json()
        setEbooks(data)
      } else {
        console.error('API response:', response.status, response.statusText)
        setError('Gagal memuat e-book')
      }
    } catch (error) {
      console.error('Fetch error:', error)
      setError('Terjadi kesalahan saat memuat e-book')
    } finally {
      setLoading(false)
    }
  }

  const downloadEbook = async (ebookId: number, fileName: string) => {
    try {
      const response = await fetch(`/api/ebooks/${ebookId}/download`)
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = fileName
        document.body.appendChild(link)
        link.click()
        link.remove()
        window.URL.revokeObjectURL(url)
        
        // Refresh data setelah download
        fetchEbooks()
      } else {
        alert('Gagal mengunduh file')
      }
    } catch (error) {
      alert('Terjadi kesalahan saat mengunduh file')
    }
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const categories = ['all', ...Array.from(new Set(ebooks.map(ebook => ebook.category)))]
  const filteredEbooks = selectedCategory === 'all' 
    ? ebooks 
    : ebooks.filter(ebook => ebook.category === selectedCategory)

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="flex mb-6" aria-label="Breadcrumb">
          <ol className="inline-flex items-center space-x-1 md:space-x-3">
            <li className="inline-flex items-center">
              <Link href={user?.role === 'admin' ? "/admin/dashboard" : "/dashboard"} className="inline-flex items-center text-sm font-medium text-gray-700 hover:text-blue-600">
                🏠 Dashboard
              </Link>
            </li>
            <li>
              <div className="flex items-center">
                <svg className="w-3 h-3 text-gray-400 mx-1" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 6 10">
                  <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 9 4-4-4-4"/>
                </svg>
                <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2">📖 Digital Resources</span>
              </div>
            </li>
          </ol>
        </nav>

        {/* Header Section */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                📖 Digital Resources Library
              </h1>
              <p className="text-gray-600">
                Akses koleksi e-book dan materi digital untuk cybersecurity awareness TNI AU
              </p>
            </div>
            <div className="text-sm text-gray-500">
              Total: {ebooks.length} e-book
            </div>
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-2">
            {categories.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  selectedCategory === category
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {category === 'all' ? '📚 Semua' : `📂 ${category}`}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-gray-600">Memuat e-book...</span>
          </div>
        ) : error ? (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg">
            <div className="flex items-center">
              <span className="text-xl mr-2">⚠️</span>
              <div>
                <strong>Error:</strong> {error}
                <br />
                <button 
                  onClick={fetchEbooks}
                  className="mt-2 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                >
                  🔄 Coba Lagi
                </button>
              </div>
            </div>
          </div>
        ) : filteredEbooks.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              Belum Ada E-Book
            </h3>
            <p className="text-gray-500">
              {selectedCategory === 'all' 
                ? 'Belum ada e-book yang tersedia.'
                : `Belum ada e-book dalam kategori "${selectedCategory}".`
              }
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEbooks.map((ebook) => (
              <div key={ebook.id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow">
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="text-3xl">📖</div>
                    <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded">
                      {ebook.category}
                    </span>
                  </div>
                  
                  <h3 className="font-bold text-lg text-gray-800 mb-2 line-clamp-2">
                    {ebook.title}
                  </h3>
                  
                  <p className="text-gray-600 text-sm mb-3 line-clamp-3">
                    {ebook.description}
                  </p>
                  
                  <div className="text-sm text-gray-500 mb-4">
                    <div className="flex items-center mb-1">
                      <span className="font-medium">✍️ Penulis:</span>
                      <span className="ml-2">{ebook.author}</span>
                    </div>
                    <div className="flex items-center mb-1">
                      <span className="font-medium">📤 Upload:</span>
                      <span className="ml-2">{ebook.uploader.rank} {ebook.uploader.name}</span>
                    </div>
                    <div className="flex items-center mb-1">
                      <span className="font-medium">💾 Ukuran:</span>
                      <span className="ml-2">{formatFileSize(ebook.fileSize)}</span>
                    </div>
                    <div className="flex items-center">
                      <span className="font-medium">📥 Download:</span>
                      <span className="ml-2">{ebook.downloads} kali</span>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => downloadEbook(ebook.id, ebook.fileName)}
                    className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                  >
                    📥 Download PDF
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
