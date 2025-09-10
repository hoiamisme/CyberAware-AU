// src/pages/dashboard/index.tsx
import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import MainHeader from '../../components/MainHeader'
import { useAuth } from '../../contexts/AuthContext'

interface Stats {
  totalCourses: number
  completedCourses: number
  totalProgress: number
  totalEbooks: number
}

interface Infographic {
  id: number
  title: string
  description: string
  imageUrl: string
  category: string
}

const Dashboard: React.FC = () => {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()
  
  const [stats, setStats] = useState<Stats>({
    totalCourses: 5,
    completedCourses: 0,
    totalProgress: 5,
    totalEbooks: 5
  })

  const [infographics, setInfographics] = useState<Infographic[]>([
    {
      id: 1,
      title: "Panduan Keamanan Password",
      description: "Tips membuat password yang kuat dan aman",
      imageUrl: "/placeholder-infographic.jpg",
      category: "Password Security"
    },
    {
      id: 2,
      title: "Mengenali Phishing Email",
      description: "Cara mengidentifikasi dan menghindari email phishing",
      imageUrl: "/placeholder-infographic.jpg",
      category: "Email Security"
    },
    {
      id: 3,
      title: "Keamanan Wi-Fi Publik",
      description: "Best practices saat menggunakan Wi-Fi publik",
      imageUrl: "/placeholder-infographic.jpg",
      category: "Network Security"
    },
    {
      id: 4,
      title: "Social Engineering Awareness",
      description: "Mengenali teknik manipulasi sosial dalam cyber attack",
      imageUrl: "/placeholder-infographic.jpg",
      category: "Social Engineering"
    },
    {
      id: 5,
      title: "Backup Data Strategy",
      description: "Strategi backup data yang efektif untuk keamanan",
      imageUrl: "/placeholder-infographic.jpg",
      category: "Data Protection"
    },
    {
      id: 6,
      title: "Mobile Security Tips",
      description: "Keamanan smartphone dan aplikasi mobile",
      imageUrl: "/placeholder-infographic.jpg",
      category: "Mobile Security"
    }
  ])

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
  }, [isAuthenticated, router])

  // Check if user is admin
  const isAdmin = user?.role === 'admin'
  
  // Dynamic routing based on user role
  const getCoursesLink = () => isAdmin ? '/admin/courses' : '/courses'
  const getEbooksLink = () => isAdmin ? '/admin/ebooks' : '/ebooks'

  if (!isAuthenticated) {
    return <div>Loading...</div>
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900">
      <MainHeader />
      
      <div className="container mx-auto px-6 pt-24 pb-16">
        {/* Welcome Section */}
        <div className="text-center mb-12 bg-gradient-to-r from-blue-600 to-blue-700 text-white py-16 rounded-xl">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            👋 Selamat Datang, {user?.rank || 'Letnan'} {user?.name || 'Demo User TNI AU'}!
          </h1>
          <h2 className="text-xl md:text-2xl mb-6">
            Dashboard Pembelajaran Cyber-Aware TNI AU
          </h2>
          <div className="text-lg italic text-yellow-200">
            "Swa Bhuwana Paksa" - Melindungi Angkasa Indonesia
          </div>
          
          {user?.unit && (
            <div className="mt-6 flex justify-center space-x-8">
              <div className="text-sm">
                <span className="text-blue-200">Unit: </span>
                <span className="font-bold text-yellow-300">{user.unit}</span>
              </div>
              <div className="text-sm">
                <span className="text-blue-200">Role: </span>
                <span className="font-bold text-yellow-300 capitalize">{user.role}</span>
              </div>
            </div>
          )}
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {/* Kursus Diikuti */}
          <Link href={getCoursesLink()}>
            <div className="bg-white rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow cursor-pointer border-l-4 border-blue-500">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-700">Kursus Diikuti</h3>
                  <p className="text-3xl font-bold text-blue-600">{stats.totalCourses}</p>
                </div>
                <div className="text-4xl">📚</div>
              </div>
            </div>
          </Link>

          {/* Kursus Selesai */}
          <div className="bg-white rounded-lg p-6 shadow-lg border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-700">Kursus Selesai</h3>
                <p className="text-3xl font-bold text-green-600">{stats.completedCourses}</p>
              </div>
              <div className="text-4xl">🏆</div>
            </div>
          </div>

          {/* Progress Rata-rata */}
          <div className="bg-white rounded-lg p-6 shadow-lg border-l-4 border-yellow-500">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-700">Progress Rata-rata</h3>
                <p className="text-3xl font-bold text-yellow-600">{stats.totalProgress}%</p>
              </div>
              <div className="text-4xl">📊</div>
            </div>
          </div>

          {/* E-books Tersedia */}
          <Link href={getEbooksLink()}>
            <div className="bg-white rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow cursor-pointer border-l-4 border-purple-500">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-700">E-books Tersedia</h3>
                  <p className="text-3xl font-bold text-purple-600">{stats.totalEbooks}</p>
                </div>
                <div className="text-4xl">📖</div>
              </div>
            </div>
          </Link>
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-2 gap-8">
          
          {/* Left Column - Status & Features */}
          <div className="space-y-6">
            
            {/* Status Keaktifan */}
            <div className="bg-green-50 rounded-lg p-6 border border-green-200">
              <h3 className="text-xl font-bold text-green-700 mb-4 flex items-center">
                <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse mr-3"></div>
                📊 Status Keaktifan
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-green-600">Sedang Aktif</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-green-600">Terakhir login:</span>
                  <span className="text-green-700 font-semibold">1/9/2025</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-green-600">Rata-rata belajar:</span>
                  <span className="text-green-700 font-semibold">0 menit/hari</span>
                </div>
              </div>
            </div>

            {/* Tips Keamanan Hari Ini */}
            <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
              <h3 className="text-xl font-bold text-blue-700 mb-4 flex items-center">
                💡 Tips Keamanan Hari Ini
              </h3>
              <div className="text-blue-600">
                <p className="text-sm">Loading tip...</p>
                <div className="mt-3 text-xs text-blue-500">
                  Tips diperbarui setiap hari • 1/9/2025
                </div>
              </div>
            </div>

            {/* Ancaman Cyber Terkini */}
            <div className="bg-red-50 rounded-lg p-6 border border-red-200">
              <h3 className="text-xl font-bold text-red-700 mb-4 flex items-center">
                🚨 Ancaman Cyber Terkini
              </h3>
              <div className="text-red-600">
                <p className="text-sm">Loading video...</p>
              </div>
            </div>

            {/* Waktu Belajar */}
            <div className="bg-purple-50 rounded-lg p-6 border border-purple-200">
              <h3 className="text-xl font-bold text-purple-700 mb-4 flex items-center">
                🕐 Waktu Belajar
              </h3>
              <div className="text-center">
                <div className="text-4xl font-bold text-purple-600 mb-2">
                  0<span className="text-lg font-normal">menit</span>
                </div>
                <p className="text-purple-600 text-sm mb-3">Rata-rata per hari</p>
                <div className="text-xs text-purple-500">
                  Target: 120 menit/hari
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Infographics Gallery */}
          <div className="space-y-6">
            
            {/* Rekomendasi Materi Selanjutnya */}
            <div className="bg-yellow-50 rounded-lg p-6 border border-yellow-200">
              <h3 className="text-xl font-bold text-yellow-700 mb-4 flex items-center">
                🎯 Rekomendasi Materi Selanjutnya
              </h3>
              <p className="text-yellow-600 text-sm">
                Selamat! Anda telah menyelesaikan semua kursus yang tersedia.
              </p>
            </div>

            {/* E-book Rekomendasi */}
            <div className="bg-indigo-50 rounded-lg p-6 border border-indigo-200">
              <h3 className="text-xl font-bold text-indigo-700 mb-4 flex items-center">
                📚 E-book Rekomendasi
              </h3>
              <p className="text-indigo-600 text-sm">
                Belum ada e-book yang tersedia.
              </p>
            </div>

            {/* Galeri Infografis */}
            <div className="bg-white rounded-lg p-6 shadow-lg">
              <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
                <span className="text-2xl mr-3">🖼️</span>
                Galeri Infografis Keamanan Siber
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {infographics.slice(0, 4).map((infographic) => (
                  <div key={infographic.id} className="group cursor-pointer">
                    <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-4 rounded-lg border border-blue-200 hover:border-blue-300 hover:shadow-md transition-all duration-300">
                      <div className="w-full h-32 bg-gray-200 rounded-lg mb-3 flex items-center justify-center group-hover:bg-gray-300 transition-colors">
                        <span className="text-4xl">📊</span>
                      </div>
                      <h4 className="font-semibold text-blue-800 text-sm mb-2 group-hover:text-blue-900 transition-colors">
                        {infographic.title}
                      </h4>
                      <p className="text-xs text-blue-600 mb-2">
                        {infographic.description}
                      </p>
                      <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                        {infographic.category}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 text-center">
                <Link href="/infographics">
                  <button className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-cyan-700 transition-all duration-300 transform hover:scale-105 shadow-lg">
                    Lihat Semua Infografis
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
