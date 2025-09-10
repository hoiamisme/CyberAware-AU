// src/pages/admin/dashboard/ebooks.tsx
import { useState, useEffect } from 'react';
import MainHeader from '../../../components/MainHeader';
import { useAuth } from '../../../contexts/AuthContext';
import { useRouter } from 'next/router';
import Link from 'next/link';

interface Ebook {
  id: number;
  title: string;
  author: string;
  category: string;
  format: 'PDF' | 'EPUB' | 'MOBI';
  size: string;
  status: 'available' | 'processing' | 'archived';
  downloads: number;
  uploadDate: string;
  lastAccessed: string;
  rating: number;
  description: string;
}

export default function AdminEbooksDetail() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  
  const [ebooks, setEbooks] = useState<Ebook[]>([
    {
      id: 1,
      title: "Cybersecurity Fundamentals for Military Personnel",
      author: "Dr. Ahmad Surya",
      category: "Security",
      format: "PDF",
      size: "15.2 MB",
      status: "available",
      downloads: 245,
      uploadDate: "2024-11-01",
      lastAccessed: "2025-09-03",
      rating: 4.8,
      description: "Comprehensive guide to cybersecurity basics for military operations"
    },
    {
      id: 2,
      title: "Network Defense Strategies",
      author: "Prof. Budi Rahman",
      category: "Network",
      format: "PDF",
      size: "22.7 MB",
      status: "available",
      downloads: 189,
      uploadDate: "2024-11-15",
      lastAccessed: "2025-09-02",
      rating: 4.6,
      description: "Advanced network security and defense methodologies"
    },
    {
      id: 3,
      title: "Digital Forensics Investigation Manual",
      author: "Dr. Sari Dewi",
      category: "Forensics",
      format: "EPUB",
      size: "18.5 MB",
      status: "available",
      downloads: 156,
      uploadDate: "2024-12-01",
      lastAccessed: "2025-09-01",
      rating: 4.9,
      description: "Step-by-step digital forensics investigation procedures"
    },
    {
      id: 4,
      title: "Incident Response Playbook",
      author: "Mayor Hendra K.",
      category: "Response",
      format: "PDF",
      size: "12.3 MB",
      status: "available",
      downloads: 201,
      uploadDate: "2024-12-10",
      lastAccessed: "2025-08-30",
      rating: 4.7,
      description: "Comprehensive incident response procedures and protocols"
    },
    {
      id: 5,
      title: "Advanced Malware Analysis Techniques",
      author: "Dr. Ahmad Wijaya",
      category: "Analysis",
      format: "PDF",
      size: "28.9 MB",
      status: "processing",
      downloads: 0,
      uploadDate: "2025-02-15",
      lastAccessed: "N/A",
      rating: 0,
      description: "In-depth malware analysis and reverse engineering methods"
    },
    {
      id: 6,
      title: "Cryptography for Military Communications",
      author: "Prof. Linda Sari",
      category: "Cryptography",
      format: "EPUB",
      size: "16.8 MB",
      status: "available",
      downloads: 167,
      uploadDate: "2025-01-20",
      lastAccessed: "2025-09-02",
      rating: 4.5,
      description: "Modern cryptographic techniques for secure military communications"
    }
  ]);

  const [stats, setStats] = useState({
    totalEbooks: 24,
    availableEbooks: 20,
    processingEbooks: 3,
    archivedEbooks: 1,
    totalDownloads: 1853,
    avgRating: 4.6,
    totalSize: "456.8 MB"
  });

  // Redirect if not admin
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      router.push('/dashboard');
    }
  }, [isAuthenticated, user, router]);

  if (!isAuthenticated || user?.role !== 'admin') {
    return null;
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'processing': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'archived': return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getFormatColor = (format: string) => {
    switch (format) {
      case 'PDF': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'EPUB': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'MOBI': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span key={i} className={i < Math.floor(rating) ? 'text-yellow-400' : 'text-gray-500'}>
        ⭐
      </span>
    ));
  };

  return (
    <>
      <MainHeader />
      
      <section className="relative min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-800 text-white overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-4 h-4 bg-purple-400 rounded-full animate-ping opacity-70"></div>
          <div className="absolute top-40 right-32 w-6 h-6 bg-violet-400 rounded-full animate-pulse opacity-50"></div>
          <div className="absolute bottom-40 left-16 w-3 h-3 bg-fuchsia-400 rounded-full animate-bounce opacity-60"></div>
        </div>
        
        <div className="container mx-auto px-6 pt-32 pb-16 relative z-10">
          {/* Header */}
          <div className="mb-12">
            <div className="flex items-center justify-between mb-8">
              <div>
                <Link href="/admin/dashboard" className="inline-flex items-center text-purple-400 hover:text-purple-300 transition-colors mb-4">
                  <span className="mr-2">←</span>
                  Back to Dashboard
                </Link>
                <h1 className="text-5xl font-black bg-gradient-to-r from-purple-400 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                  E-book Library
                </h1>
                <p className="text-xl text-purple-300 mt-2">Digital Resource Management & Analytics</p>
              </div>
              <div className="text-right">
                <div className="text-6xl font-black text-purple-400">{stats.totalEbooks}</div>
                <div className="text-purple-300">Total E-books</div>
                <div className="text-purple-400 text-sm mt-1">{stats.totalSize} Total Size</div>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid md:grid-cols-4 gap-6 mb-8">
              <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/30 backdrop-blur-xl rounded-2xl p-6 border border-green-500/30">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-green-300">Available</h3>
                    <p className="text-3xl font-black text-white">{stats.availableEbooks}</p>
                  </div>
                  <div className="w-12 h-12 bg-green-500/30 rounded-xl flex items-center justify-center">
                    <span className="text-2xl">📖</span>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-yellow-500/20 to-amber-600/30 backdrop-blur-xl rounded-2xl p-6 border border-yellow-500/30">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-yellow-300">Processing</h3>
                    <p className="text-3xl font-black text-white">{stats.processingEbooks}</p>
                  </div>
                  <div className="w-12 h-12 bg-yellow-500/30 rounded-xl flex items-center justify-center">
                    <span className="text-2xl">⚙️</span>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-blue-500/20 to-cyan-600/30 backdrop-blur-xl rounded-2xl p-6 border border-blue-500/30">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-blue-300">Total Downloads</h3>
                    <p className="text-3xl font-black text-white">{stats.totalDownloads}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-500/30 rounded-xl flex items-center justify-center">
                    <span className="text-2xl">📥</span>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-orange-500/20 to-red-600/30 backdrop-blur-xl rounded-2xl p-6 border border-orange-500/30">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-orange-300">Avg Rating</h3>
                    <p className="text-3xl font-black text-white">{stats.avgRating}</p>
                  </div>
                  <div className="w-12 h-12 bg-orange-500/30 rounded-xl flex items-center justify-center">
                    <span className="text-2xl">⭐</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* E-books Grid */}
          <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {ebooks.map((ebook, index) => (
              <div key={ebook.id} className="group bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-600/30 hover:border-purple-400/50 transition-all duration-300 hover:scale-105 hover:-translate-y-2 hover:shadow-2xl hover:shadow-purple-500/20" style={{ animationDelay: `${index * 0.1}s` }}>
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-16 h-20 bg-gradient-to-br from-purple-500 to-violet-500 rounded-lg flex items-center justify-center shadow-lg shadow-purple-500/30">
                      <span className="text-white font-bold text-2xl">📚</span>
                    </div>
                    <div className="text-right">
                      <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${getStatusColor(ebook.status)}`}>
                        {ebook.status.toUpperCase()}
                      </span>
                      <div className="mt-2">
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full border ${getFormatColor(ebook.format)}`}>
                          {ebook.format}
                        </span>
                      </div>
                    </div>
                  </div>

                  <h3 className="text-lg font-bold text-white mb-2 group-hover:text-purple-300 transition-colors line-clamp-2">
                    {ebook.title}
                  </h3>
                  
                  <p className="text-gray-400 text-sm mb-3 line-clamp-2">
                    {ebook.description}
                  </p>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400 text-sm">Author:</span>
                      <span className="text-purple-400 text-sm font-medium">{ebook.author}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400 text-sm">Category:</span>
                      <span className="text-cyan-400 text-sm">{ebook.category}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400 text-sm">Size:</span>
                      <span className="text-white text-sm">{ebook.size}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400 text-sm">Downloads:</span>
                      <span className="text-green-400 text-sm font-bold">{ebook.downloads}</span>
                    </div>
                  </div>

                  {ebook.rating > 0 && (
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-gray-400 text-sm">Rating:</span>
                      <div className="flex items-center space-x-1">
                        {renderStars(ebook.rating)}
                        <span className="text-yellow-400 text-sm ml-2">{ebook.rating}</span>
                      </div>
                    </div>
                  )}

                  <div className="border-t border-gray-600/30 pt-4">
                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <span>Uploaded: {new Date(ebook.uploadDate).toLocaleDateString('id-ID')}</span>
                      {ebook.lastAccessed !== 'N/A' && (
                        <span>Last access: {new Date(ebook.lastAccessed).toLocaleDateString('id-ID')}</span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex space-x-2">
                    <button className="flex-1 bg-purple-500/20 text-purple-400 py-2 px-4 rounded-lg border border-purple-500/30 hover:bg-purple-500/30 transition-colors text-sm">
                      View Details
                    </button>
                    {ebook.status === 'available' && (
                      <button className="flex-1 bg-blue-500/20 text-blue-400 py-2 px-4 rounded-lg border border-blue-500/30 hover:bg-blue-500/30 transition-colors text-sm">
                        Download
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Upload New E-book */}
          <div className="mt-12 bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-600/30 p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-white mb-2">E-book Management</h3>
                <p className="text-gray-400">Upload and manage digital resources for training programs</p>
              </div>
              <div className="flex space-x-3">
                <Link href="/admin/ebooks" className="px-6 py-3 bg-purple-500/20 text-purple-400 rounded-xl border border-purple-500/30 hover:bg-purple-500/30 transition-colors">
                  Manage E-books
                </Link>
                <Link href="/admin/ebooks/upload" className="px-6 py-3 bg-green-500/20 text-green-400 rounded-xl border border-green-500/30 hover:bg-green-500/30 transition-colors">
                  Upload New E-book
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
