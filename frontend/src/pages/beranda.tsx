// src/pages/beranda.tsx
import React, { useEffect } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import Header from '../components/MainHeader'
import { useAuth } from '../contexts/AuthContext'

export default function Beranda() {
  const { user, isAuthenticated, isLoading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login')
    }
  }, [isAuthenticated, isLoading, router])

  if (isLoading) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-900 flex items-center justify-center">
          <div className="text-white text-center">
            <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p>Memuat...</p>
          </div>
        </div>
      </>
    )
  }

  if (!isAuthenticated) {
    return null // Will redirect in useEffect
  }

  return (
    <>
      <Header />
      
      {/* Hero Section */}
      <section className="min-h-screen bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-900 relative overflow-hidden">
        {/* Background Animation */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-32 h-32 bg-yellow-400 rounded-full opacity-10 animate-pulse"></div>
          <div className="absolute top-32 right-20 w-24 h-24 bg-blue-400 rounded-full opacity-20 animate-bounce"></div>
          <div className="absolute bottom-20 left-1/4 w-20 h-20 bg-purple-400 rounded-full opacity-15 animate-ping"></div>
        </div>

        {/* Background Image with Overlay */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-20"
          style={{
            backgroundImage: 'url(/logo-tni-au.jpg)',
            backgroundSize: '40%',
            backgroundPosition: 'center'
          }}
        ></div>
        <div className="absolute inset-0 bg-black opacity-40"></div>

        <div className="relative z-10 container mx-auto px-4 py-20">
          {/* Welcome Message */}
          <div className="text-center text-white mb-16">
            <h1 className="text-5xl font-bold mb-4">
              Selamat Datang, {user?.name}!
            </h1>
            {user?.rank && (
              <p className="text-2xl text-yellow-300 mb-4">{user.rank}</p>
            )}
            {user?.unit && (
              <p className="text-xl text-blue-300 mb-6">{user.unit}</p>
            )}
            <div className="bg-blue-800 bg-opacity-50 rounded-xl p-6 max-w-2xl mx-auto">
              <h2 className="text-3xl font-bold text-yellow-300 mb-4">CYBER-AWARE TNI AU</h2>
              <p className="text-xl text-blue-200 mb-4">Learning Management System</p>
              <p className="text-lg text-white font-semibold">&quot;Swa Bhuwana Paksa&quot;</p>
              <p className="text-blue-200 mt-2">Melindungi Kedaulatan Digital Indonesia</p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            <Link href="/courses" className="group">
              <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-xl p-6 text-center text-white hover:bg-opacity-20 transition-all duration-300 transform hover:scale-105">
                <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-400 transition-colors">
                  <span className="text-2xl">📚</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">Kursus Tersedia</h3>
                <p className="text-blue-200">Jelajahi materi pembelajaran</p>
              </div>
            </Link>

            <Link href="/learning-progress" className="group">
              <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-xl p-6 text-center text-white hover:bg-opacity-20 transition-all duration-300 transform hover:scale-105">
                <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-green-400 transition-colors">
                  <span className="text-2xl">🎯</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">Kursus Saya</h3>
                <p className="text-blue-200">Lanjutkan pembelajaran</p>
              </div>
            </Link>

            <Link href="/test-profile" className="group">
              <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-xl p-6 text-center text-white hover:bg-opacity-20 transition-all duration-300 transform hover:scale-105">
                <div className="w-16 h-16 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-purple-400 transition-colors">
                  <span className="text-2xl">👤</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">Profil</h3>
                <p className="text-blue-200">Kelola akun Anda</p>
              </div>
            </Link>

            <div className="group cursor-pointer">
              <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-xl p-6 text-center text-white hover:bg-opacity-20 transition-all duration-300 transform hover:scale-105">
                <div className="w-16 h-16 bg-yellow-500 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-yellow-400 transition-colors">
                  <span className="text-2xl">🏆</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">Sertifikat</h3>
                <p className="text-blue-200">Lihat pencapaian</p>
              </div>
            </div>
          </div>

          {/* Stats Section */}
          <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-xl p-8 mb-16">
            <h2 className="text-2xl font-bold text-white mb-6 text-center">Dashboard Pembelajaran</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center text-white">
                <div className="text-3xl font-bold text-blue-300 mb-2">0</div>
                <p className="text-blue-200">Kursus Selesai</p>
              </div>
              <div className="text-center text-white">
                <div className="text-3xl font-bold text-green-300 mb-2">0</div>
                <p className="text-blue-200">Sertifikat Diperoleh</p>
              </div>
              <div className="text-center text-white">
                <div className="text-3xl font-bold text-yellow-300 mb-2">0</div>
                <p className="text-blue-200">Jam Belajar</p>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-xl p-8">
            <h2 className="text-2xl font-bold text-white mb-6">Aktivitas Terbaru</h2>
            <div className="text-center text-blue-200 py-8">
              <span className="text-4xl mb-4 block">📝</span>
              <p>Belum ada aktivitas pembelajaran.</p>
              <p className="mt-2">Mulai dengan menjelajahi kursus yang tersedia!</p>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
