// src/pages/admin/ebooks.tsx
import { useState, useEffect } from 'react'
import Header from '../../components/MainHeader'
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
  const { user, isAuthenticated, isLoading: authLoading } = useAuth()
  const router = useRouter()
  const [ebooks, setEbooks] = useState<Ebook[]>([
    {
      id: 1,
      title: "Cyber Security Fundamentals for TNI AU",
      description: "Comprehensive guide covering essential cybersecurity concepts and practices for Air Force personnel",
      author: "Dr. Cyber Expert TNI AU",
      category: "Cyber Security",
      fileName: "cyber-fundamentals-tniau.pdf",
      fileSize: 15728640, // 15MB
      downloads: 1247,
      isPublished: true,
      createdAt: "2025-01-15T08:00:00Z",
      uploader: {
        name: "Admin Cyber",
        rank: "Kolonel"
      }
    },
    {
      id: 2,
      title: "Advanced Digital Forensics Handbook",
      description: "In-depth manual for digital forensics investigation techniques and tools",
      author: "Mayor Forensics Specialist",
      category: "Digital Forensics",
      fileName: "advanced-forensics-handbook.pdf",
      fileSize: 23592960, // 22.5MB
      downloads: 856,
      isPublished: true,
      createdAt: "2025-02-01T10:30:00Z",
      uploader: {
        name: "Forensics Admin",
        rank: "Mayor"
      }
    },
    {
      id: 3,
      title: "Network Security Protocols",
      description: "Technical documentation on secure network protocols implementation",
      author: "Network Security Team",
      category: "Network Security",
      fileName: "network-protocols.pdf",
      fileSize: 8388608, // 8MB
      downloads: 423,
      isPublished: false,
      createdAt: "2025-02-10T14:15:00Z",
      uploader: {
        name: "Network Admin",
        rank: "Kapten"
      }
    }
  ])
  const [isLoading, setIsLoading] = useState(false)
  const [uploadForm, setUploadForm] = useState({
    title: '',
    description: '',
    author: '',
    category: 'Cyber Security'
  })
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [filter, setFilter] = useState('all')

  // Redirect if not admin
  useEffect(() => {
    // Don't redirect while still loading authentication
    if (authLoading) return;
    
    if (!isAuthenticated || user?.role !== 'admin') {
      router.push('/dashboard')
    }
  }, [isAuthenticated, user, router, authLoading])

  // Show loading spinner while checking auth
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== 'admin') {
    return null;
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  const filteredEbooks = ebooks.filter(ebook => {
    const matchesSearch = ebook.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ebook.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ebook.category.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filter === 'all' || 
                         (filter === 'published' && ebook.isPublished) ||
                         (filter === 'draft' && !ebook.isPublished)
    return matchesSearch && matchesFilter
  })

  const handleTogglePublish = (id: number) => {
    setEbooks(ebooks.map(ebook => 
      ebook.id === id ? { ...ebook, isPublished: !ebook.isPublished } : ebook
    ))
  }

  const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this e-book?')) {
      setEbooks(ebooks.filter(ebook => ebook.id !== id))
    }
  }

  const handleUpload = async () => {
    if (!selectedFile || !uploadForm.title) return
    
    setIsUploading(true)
    // Simulate upload
    setTimeout(() => {
      const newEbook: Ebook = {
        id: Date.now(),
        title: uploadForm.title,
        description: uploadForm.description,
        author: uploadForm.author,
        category: uploadForm.category,
        fileName: selectedFile.name,
        fileSize: selectedFile.size,
        downloads: 0,
        isPublished: false,
        createdAt: new Date().toISOString(),
        uploader: {
          name: user?.name || 'Admin',
          rank: user?.rank || 'Admin'
        }
      }
      setEbooks([newEbook, ...ebooks])
      setUploadForm({ title: '', description: '', author: '', category: 'Cyber Security' })
      setSelectedFile(null)
      setIsUploading(false)
    }, 2000)
  }

  if (!isAuthenticated || user?.role !== 'admin') {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-blue-900 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-32 left-20 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
        <div className="absolute top-60 right-10 w-96 h-96 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-2000"></div>
        <div className="absolute -bottom-48 left-60 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-4000"></div>
      </div>
      
      <Header />
      
      {/* Futuristic Page Header */}
      <section className="relative pt-24 pb-12">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 mb-6 shadow-2xl shadow-purple-500/50 animate-pulse">
              <span className="text-3xl">📚</span>
            </div>
            <h1 className="text-6xl font-extrabold mb-4 bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent animate-pulse">
              E-BOOK MANAGEMENT
            </h1>
            <p className="text-xl text-purple-300 font-light tracking-wide">
              Digital Library System • TNI AU Knowledge Base
            </p>
            <div className="w-32 h-1 bg-gradient-to-r from-purple-500 to-cyan-500 mx-auto mt-4 rounded-full"></div>
          </div>
        </div>
      </section>

      {/* Stats Grid */}
      <section className="py-8 relative z-10">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <div className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md p-6 rounded-2xl border border-purple-500/30 hover:border-purple-400 transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/20">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10 text-center">
                <div className="text-4xl mb-2">📖</div>
                <p className="text-4xl font-bold text-purple-400 mb-1 animate-pulse">{ebooks.length}</p>
                <p className="text-purple-300 text-sm uppercase tracking-wider">Total E-Books</p>
              </div>
            </div>
            
            <div className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md p-6 rounded-2xl border border-green-500/30 hover:border-green-400 transition-all duration-300 hover:shadow-2xl hover:shadow-green-500/20">
              <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10 text-center">
                <div className="text-4xl mb-2">🌟</div>
                <p className="text-4xl font-bold text-green-400 mb-1 animate-pulse">{ebooks.filter(e => e.isPublished).length}</p>
                <p className="text-green-300 text-sm uppercase tracking-wider">Published</p>
              </div>
            </div>
            
            <div className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md p-6 rounded-2xl border border-yellow-500/30 hover:border-yellow-400 transition-all duration-300 hover:shadow-2xl hover:shadow-yellow-500/20">
              <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10 text-center">
                <div className="text-4xl mb-2">📝</div>
                <p className="text-4xl font-bold text-yellow-400 mb-1 animate-pulse">{ebooks.filter(e => !e.isPublished).length}</p>
                <p className="text-yellow-300 text-sm uppercase tracking-wider">Draft</p>
              </div>
            </div>
            
            <div className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md p-6 rounded-2xl border border-cyan-500/30 hover:border-cyan-400 transition-all duration-300 hover:shadow-2xl hover:shadow-cyan-500/20">
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10 text-center">
                <div className="text-4xl mb-2">⬇️</div>
                <p className="text-4xl font-bold text-cyan-400 mb-1 animate-pulse">{ebooks.reduce((sum, e) => sum + e.downloads, 0)}</p>
                <p className="text-cyan-300 text-sm uppercase tracking-wider">Downloads</p>
              </div>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-6 lg:space-y-0 lg:space-x-6 mb-8">
            <div className="flex-1 max-w-2xl">
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl blur opacity-30 group-hover:opacity-50 transition-opacity duration-300"></div>
                <input
                  type="text"
                  placeholder="🔍 Search e-books, authors, categories..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="relative w-full px-6 py-4 bg-gray-800/50 backdrop-blur-md border border-purple-500/30 rounded-2xl text-white placeholder-purple-300 focus:outline-none focus:border-purple-400 focus:shadow-2xl focus:shadow-purple-500/20 transition-all duration-300"
                />
              </div>
            </div>
            <div className="flex space-x-4">
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl blur opacity-30 group-hover:opacity-50 transition-opacity duration-300"></div>
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="relative px-6 py-4 bg-gray-800/50 backdrop-blur-md border border-cyan-500/30 rounded-xl text-white focus:outline-none focus:border-cyan-400 focus:shadow-2xl focus:shadow-cyan-500/20 transition-all duration-300"
                >
                  <option value="all" className="bg-gray-800">🎯 All Status</option>
                  <option value="published" className="bg-gray-800">🌟 Published</option>
                  <option value="draft" className="bg-gray-800">📝 Draft</option>
                </select>
              </div>
              <button
                className="group relative px-6 py-4 bg-gradient-to-r from-green-500 to-green-600 rounded-xl font-bold text-white transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-green-500/50 border border-green-400/30"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-green-600 to-green-700 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <span className="relative z-10 flex items-center">
                  <span className="mr-2 text-xl">📤</span>
                  UPLOAD NEW
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* E-books Grid */}
      <section className="py-8 relative z-10">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-8">
            {filteredEbooks.map((ebook, index) => (
              <div 
                key={ebook.id} 
                className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md rounded-2xl border border-gray-600/30 hover:border-purple-400/50 transition-all duration-300 overflow-hidden hover:shadow-2xl hover:shadow-purple-500/20"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                {/* Status Indicator */}
                <div className={`h-1 ${
                  ebook.isPublished ? 'bg-gradient-to-r from-green-400 to-cyan-400' :
                  'bg-gradient-to-r from-yellow-400 to-orange-400'
                } shadow-lg`}></div>
                
                {/* Hover Glow Effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                
                <div className="relative z-10 p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <span className={`inline-flex items-center px-3 py-1 text-xs font-semibold rounded-full border ${
                        ebook.isPublished ? 'bg-green-500/20 text-green-400 border-green-500/30' :
                        'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
                      }`}>
                        {ebook.isPublished ? '🌟 PUBLISHED' : '📝 DRAFT'}
                      </span>
                    </div>
                    <div className="text-right">
                      <div className="text-cyan-400 text-sm font-semibold">{formatFileSize(ebook.fileSize)}</div>
                      <div className="text-purple-400 text-xs">⬇️ {ebook.downloads}</div>
                    </div>
                  </div>
                  
                  <h3 className="text-xl font-bold text-white mb-3 group-hover:text-purple-300 transition-colors duration-300 line-clamp-2">
                    {ebook.title}
                  </h3>
                  <p className="text-gray-300 text-sm mb-4 leading-relaxed line-clamp-3">
                    {ebook.description}
                  </p>
                  
                  <div className="space-y-2 mb-6">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-purple-400">✍️ Author:</span>
                      <span className="font-medium text-white">{ebook.author}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-purple-400">📂 Category:</span>
                      <span className="font-medium text-white">{ebook.category}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-purple-400">📅 Created:</span>
                      <span className="font-medium text-white">{formatDate(ebook.createdAt)}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-purple-400">👤 Uploader:</span>
                      <span className="font-medium text-white">{ebook.uploader.rank} {ebook.uploader.name}</span>
                    </div>
                  </div>
                  
                  <div className="flex space-x-3">
                    <button
                      onClick={() => handleTogglePublish(ebook.id)}
                      className={`flex-1 group relative py-3 rounded-xl text-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg ${
                        ebook.isPublished 
                          ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white hover:shadow-yellow-500/30' 
                          : 'bg-gradient-to-r from-green-500 to-green-600 text-white hover:shadow-green-500/30'
                      }`}
                    >
                      <span className="relative z-10">
                        {ebook.isPublished ? '📝 Unpublish' : '🌟 Publish'}
                      </span>
                    </button>
                    <button
                      className="group relative bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-blue-500/30"
                    >
                      <span className="relative z-10">⬇️</span>
                    </button>
                    <button
                      onClick={() => handleDelete(ebook.id)}
                      className="group relative bg-gradient-to-r from-red-500 to-red-600 text-white px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-red-500/30"
                    >
                      <span className="relative z-10">🗑️</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredEbooks.length === 0 && (
            <div className="text-center py-20">
              <div className="relative mx-auto w-32 h-32 mb-8">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full animate-pulse opacity-30"></div>
                <div className="relative z-10 flex items-center justify-center w-full h-full">
                  <span className="text-6xl">📚</span>
                </div>
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">No E-Books Found</h3>
              <p className="text-purple-300 mb-6">Try adjusting your search filters or keywords</p>
              <button 
                onClick={() => {setSearchTerm(''); setFilter('all')}}
                className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-semibold hover:from-purple-600 hover:to-pink-600 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-purple-500/30"
              >
                🔄 Reset Filters
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
