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
  filePath: string
  fileSize: number
  downloads: number
  isPublished: boolean
  createdAt: string
  updatedAt: string
  uploaderId: number
  uploader: {
    name: string
    rank: string
  }
}

export default function AdminEbooks() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth()
  const router = useRouter()
  const [ebooks, setEbooks] = useState<Ebook[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Sample ebooks data
  const sampleEbooks = [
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
  ];
  
  // Fetch ebooks data
  const fetchEbooksData = async () => {
    try {
      setIsLoading(true);
      setError('');
      
      const token = localStorage.getItem('cyber_token');
      if (!token) {
        setError('No authentication token found');
        return;
      }

      const response = await fetch('/api/admin/ebooks', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch ebooks: ${response.status}`);
      }

      const ebooksData = await response.json();
      setEbooks(ebooksData);
    } catch (error) {
      console.error('Error fetching ebooks:', error);
      setError('Failed to load ebooks data');
      setEbooks([]);
    } finally {
      setIsLoading(false);
    }
  };

  const [uploadForm, setUploadForm] = useState({
    title: '',
    description: '',
    author: '',
    category: 'Cyber Security'
  })
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [filter, setFilter] = useState('all')

  // Redirect if not admin
  useEffect(() => {
    if (!authLoading && (!isAuthenticated || user?.role !== 'admin')) {
      router.push('/dashboard')
      return;
    }
    if (isAuthenticated && user?.role === 'admin') {
      fetchEbooksData();
    }
  }, [isAuthenticated, user, router, authLoading])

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

  const handleTogglePublish = async (id: number) => {
    try {
      const token = localStorage.getItem('cyber_token');
      if (!token) {
        alert('No authentication token found');
        return;
      }

      const ebook = ebooks.find(e => e.id === id);
      if (!ebook) return;

      const response = await fetch(`/api/admin/ebooks/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          isPublished: !ebook.isPublished
        }),
      });

      if (response.ok) {
        const updatedEbook = await response.json();
        // Update local state
        setEbooks(ebooks.map(ebook => 
          ebook.id === id ? { ...ebook, isPublished: !ebook.isPublished } : ebook
        ));
        alert(`E-book berhasil ${updatedEbook.isPublished ? 'dipublish' : 'di-unpublish'}!`);
      } else {
        const error = await response.json();
        alert(`Error updating e-book: ${error.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Toggle publish error:', error);
      alert('Terjadi kesalahan saat mengubah status publish');
    }
  }

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this e-book?')) {
      try {
        const token = localStorage.getItem('cyber_token');
        if (!token) {
          alert('No authentication token found');
          return;
        }

        const response = await fetch(`/api/admin/ebooks/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (response.ok) {
          // Remove from local state
          setEbooks(ebooks.filter(ebook => ebook.id !== id));
          alert('E-book berhasil dihapus!');
        } else {
          const error = await response.json();
          alert(`Error deleting e-book: ${error.message || 'Unknown error'}`);
        }
      } catch (error) {
        console.error('Delete error:', error);
        alert('Terjadi kesalahan saat menghapus e-book');
      }
    }
  }

  const handleUpload = async () => {
    if (!selectedFile || !uploadForm.title) {
      alert('Silakan pilih file dan isi judul e-book')
      return
    }
    
    setIsUploading(true)
    
    try {
      const formData = new FormData()
      formData.append('file', selectedFile)
      formData.append('title', uploadForm.title)
      formData.append('description', uploadForm.description)
      formData.append('author', uploadForm.author)
      formData.append('category', uploadForm.category)
      formData.append('uploadedBy', user?.id?.toString() || '1')
      
      const token = localStorage.getItem('cyber_token')
      const response = await fetch('/api/admin/ebooks/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      })
      
      if (response.ok) {
        const result = await response.json()
        // Refresh ebooks list
        fetchEbooksData()
        
        // Reset form and close modal
        setUploadForm({ title: '', description: '', author: '', category: 'Cyber Security' })
        setSelectedFile(null)
        setShowUploadModal(false)
        alert('E-book berhasil diupload!')
      } else {
        const error = await response.json()
        alert(`Error uploading e-book: ${error.message || 'Unknown error'}`)
      }
    } catch (error) {
      console.error('Upload error:', error)
      alert('Terjadi kesalahan saat upload e-book')
    } finally {
      setIsUploading(false)
    }
  }

  if (!isAuthenticated || user?.role !== 'admin') {
    return null
  }

  // Show loading spinner while auth is loading
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-blue-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-400 mx-auto mb-4"></div>
          <p className="text-purple-300 text-lg">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-blue-900 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 opacity-20 -z-10">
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
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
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
                <svg className="w-10 h-10 mx-auto mb-2 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
                <p className="text-4xl font-bold text-purple-400 mb-1 animate-pulse">{ebooks.length}</p>
                <p className="text-purple-300 text-sm uppercase tracking-wider">Total E-Books</p>
              </div>
            </div>
            
            <div className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md p-6 rounded-2xl border border-green-500/30 hover:border-green-400 transition-all duration-300 hover:shadow-2xl hover:shadow-green-500/20">
              <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10 text-center">
                <svg className="w-10 h-10 mx-auto mb-2 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-4xl font-bold text-green-400 mb-1 animate-pulse">{ebooks.filter(e => e.isPublished).length}</p>
                <p className="text-green-300 text-sm uppercase tracking-wider">Published</p>
              </div>
            </div>
            
            <div className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md p-6 rounded-2xl border border-yellow-500/30 hover:border-yellow-400 transition-all duration-300 hover:shadow-2xl hover:shadow-yellow-500/20">
              <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10 text-center">
                <svg className="w-10 h-10 mx-auto mb-2 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p className="text-4xl font-bold text-yellow-400 mb-1 animate-pulse">{ebooks.filter(e => !e.isPublished).length}</p>
                <p className="text-yellow-300 text-sm uppercase tracking-wider">Draft</p>
              </div>
            </div>
            
            <div className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md p-6 rounded-2xl border border-cyan-500/30 hover:border-cyan-400 transition-all duration-300 hover:shadow-2xl hover:shadow-cyan-500/20">
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10 text-center">
                <svg className="w-10 h-10 mx-auto mb-2 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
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
                  placeholder="Search e-books, authors, categories..."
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
                  <option value="all" className="bg-gray-800">All Status</option>
                  <option value="published" className="bg-gray-800">Published</option>
                  <option value="draft" className="bg-gray-800">Draft</option>
                </select>
              </div>
              <button
                onClick={() => setShowUploadModal(true)}
                className="group relative px-6 py-4 bg-gradient-to-r from-green-500 to-green-600 rounded-xl font-bold text-white transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-green-500/50 border border-green-400/30"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-green-600 to-green-700 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <span className="relative z-10 flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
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
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full border ${
                        ebook.isPublished ? 'bg-green-500/20 text-green-400 border-green-500/30' :
                        'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
                      }`}>
                        {ebook.isPublished ? (
                          <>
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            PUBLISHED
                          </>
                        ) : (
                          <>
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            DRAFT
                          </>
                        )}
                      </span>
                    </div>
                    <div className="text-right">
                      <div className="text-cyan-400 text-sm font-semibold">{formatFileSize(ebook.fileSize)}</div>
                      <div className="flex items-center gap-1 justify-end text-purple-400 text-xs">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        {ebook.downloads}
                      </div>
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
                      <span className="flex items-center gap-1.5 text-purple-400">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                        Author:
                      </span>
                      <span className="font-medium text-white">{ebook.author}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-1.5 text-purple-400">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                        </svg>
                        Category:
                      </span>
                      <span className="font-medium text-white">{ebook.category}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-1.5 text-purple-400">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        Created:
                      </span>
                      <span className="font-medium text-white">{formatDate(ebook.createdAt)}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-1.5 text-purple-400">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        Uploader:
                      </span>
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
                      <span className="relative z-10 inline-flex items-center gap-2">
                        {ebook.isPublished ? (
                          <>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            Unpublish
                          </>
                        ) : (
                          <>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Publish
                          </>
                        )}
                      </span>
                    </button>
                    <button
                      className="group relative bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-blue-500/30"
                    >
                      <span className="relative z-10">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                      </span>
                    </button>
                    <button
                      onClick={() => handleDelete(ebook.id)}
                      className="group relative bg-gradient-to-r from-red-500 to-red-600 text-white px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-red-500/30"
                    >
                      <span className="relative z-10">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </span>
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
                  <svg className="w-20 h-20 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </div>
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">No E-Books Found</h3>
              <p className="text-purple-300 mb-6">Try adjusting your search filters or keywords</p>
              <button 
                onClick={() => {setSearchTerm(''); setFilter('all')}}
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-semibold hover:from-purple-600 hover:to-pink-600 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-purple-500/30"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-2xl p-8 max-w-md w-full border border-purple-500/30 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="flex items-center gap-2 text-2xl font-bold text-white">
                <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                Upload E-Book
              </h3>
              <button
                onClick={() => setShowUploadModal(false)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              {/* File Input */}
              <div>
                <label className="flex items-center gap-2 text-purple-300 text-sm font-semibold mb-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  File PDF
                </label>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  className="w-full px-4 py-3 bg-gray-800 border border-purple-500/30 rounded-xl text-white focus:outline-none focus:border-purple-500 transition-colors"
                />
                {selectedFile && (
                  <p className="flex items-center gap-2 text-green-400 text-sm mt-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                  </p>
                )}
              </div>

              {/* Title */}
              <div>
                <label className="flex items-center gap-2 text-purple-300 text-sm font-semibold mb-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                  Judul E-Book *
                </label>
                <input
                  type="text"
                  value={uploadForm.title}
                  onChange={(e) => setUploadForm({...uploadForm, title: e.target.value})}
                  className="w-full px-4 py-3 bg-gray-800 border border-purple-500/30 rounded-xl text-white focus:outline-none focus:border-purple-500 transition-colors"
                  placeholder="Masukkan judul e-book"
                />
              </div>

              {/* Author */}
              <div>
                <label className="flex items-center gap-2 text-purple-300 text-sm font-semibold mb-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  Penulis
                </label>
                <input
                  type="text"
                  value={uploadForm.author}
                  onChange={(e) => setUploadForm({...uploadForm, author: e.target.value})}
                  className="w-full px-4 py-3 bg-gray-800 border border-purple-500/30 rounded-xl text-white focus:outline-none focus:border-purple-500 transition-colors"
                  placeholder="Nama penulis"
                />
              </div>

              {/* Category */}
              <div>
                <label className="flex items-center gap-2 text-purple-300 text-sm font-semibold mb-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                  Kategori
                </label>
                <select
                  value={uploadForm.category}
                  onChange={(e) => setUploadForm({...uploadForm, category: e.target.value})}
                  className="w-full px-4 py-3 bg-gray-800 border border-purple-500/30 rounded-xl text-white focus:outline-none focus:border-purple-500 transition-colors"
                >
                  <option value="Cyber Security">Cyber Security</option>
                  <option value="Networking">Networking</option>
                  <option value="Programming">Programming</option>
                  <option value="Data Science">Data Science</option>
                  <option value="AI & Machine Learning">AI & Machine Learning</option>
                  <option value="General IT">General IT</option>
                </select>
              </div>

              {/* Description */}
              <div>
                <label className="flex items-center gap-2 text-purple-300 text-sm font-semibold mb-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Deskripsi
                </label>
                <textarea
                  value={uploadForm.description}
                  onChange={(e) => setUploadForm({...uploadForm, description: e.target.value})}
                  className="w-full px-4 py-3 bg-gray-800 border border-purple-500/30 rounded-xl text-white focus:outline-none focus:border-purple-500 transition-colors h-20 resize-none"
                  placeholder="Deskripsi singkat tentang e-book"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 mt-8">
              <button
                onClick={() => setShowUploadModal(false)}
                className="flex-1 px-6 py-3 bg-gray-700 text-white rounded-xl font-semibold hover:bg-gray-600 transition-colors"
              >
                Batal
              </button>
              <button
                onClick={handleUpload}
                disabled={!selectedFile || !uploadForm.title || isUploading}
                className={`flex-1 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                  !selectedFile || !uploadForm.title || isUploading
                    ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-green-500 to-green-600 text-white hover:scale-105 hover:shadow-lg hover:shadow-green-500/30'
                }`}
              >
                {isUploading ? (
                  <span className="flex items-center gap-2">
                    <svg className="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Uploading...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    Upload
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
