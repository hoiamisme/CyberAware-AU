/* eslint-disable react/no-unescaped-entities */
// src/pages/index.tsx
import { useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '../contexts/AuthContext';
import CyberAwareLogo from '../components/CyberAwareLogo';

export default function LandingPage() {
  const { isAuthenticated, user } = useAuth();
  const router = useRouter();

  // Auto-redirect jika sudah login
  useEffect(() => {
    if (isAuthenticated) {
      if (user?.role === 'admin') {
        router.push('/admin/dashboard');
      } else {
        router.push('/dashboard');
      }
    }
  }, [isAuthenticated, user, router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 relative overflow-hidden">
      {/* Hero Section */}
      <section className="min-h-screen relative overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-32 h-32 bg-blue-400/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute top-40 right-20 w-40 h-40 bg-yellow-400/10 rounded-full blur-3xl animate-bounce"></div>
          <div className="absolute bottom-20 left-1/4 w-28 h-28 bg-indigo-400/10 rounded-full blur-2xl animate-pulse delay-1000"></div>
          <div className="absolute bottom-40 right-1/3 w-36 h-36 bg-purple-400/10 rounded-full blur-3xl animate-pulse delay-500"></div>
        </div>

        {/* Futuristic Grid Pattern */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.2'%3E%3Cpath d='M50 50L25 25M50 50L75 25M50 50L25 75M50 50L75 75M50 10L50 90M10 50L90 50' stroke='%23ffffff' stroke-width='0.5'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
          }}></div>
        </div>

        <div className="container mx-auto px-6 py-20 relative z-10">
          <div className="text-center mb-20">
            {/* Logo and Branding */}
            <div className="flex justify-center mb-12 animate-fade-in">
              <div className="relative">
                {/* CYBER SECURITY AWARENESS TNI AU Logo */}
                <div className="w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 lg:w-56 lg:h-56 relative">
                  <CyberAwareLogo 
                    width={224} 
                    height={224} 
                    animated={true}
                    className="w-full h-full hover:scale-105 transition-transform duration-300"
                  />
                  {/* Glow effect behind logo */}
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-400/20 via-cyan-400/20 to-blue-400/20 rounded-full blur-xl -z-10"></div>
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-cyan-500/10 to-blue-500/10 rounded-full blur-2xl -z-20 animate-pulse"></div>
                </div>
              </div>
            </div>
            
            <h1 className="text-6xl md:text-8xl font-black bg-gradient-to-r from-white via-blue-100 to-cyan-400 bg-clip-text text-transparent mb-8 animate-fade-in delay-200">
              CYBER SECURITY AWARENESS
            </h1>
            
            {isAuthenticated ? (
              /* Message untuk user yang sudah login */
              <div className="animate-slide-up delay-500">
                <p className="text-2xl md:text-3xl text-blue-200 mb-4 font-medium inline-flex items-center gap-3">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Dashboard Pembelajaran Siber Anda
                </p>
                <p className="text-yellow-300 text-xl font-bold tracking-wide mb-6">
                  &ldquo;DIRGANTARA CYBER SHIELD - Lanjutkan perjalanan pembelajaran Anda!&rdquo;
                </p>
              </div>
            ) : (
              /* Message untuk user yang belum login */
              <div className="animate-slide-up delay-500">
                <p className="text-2xl md:text-3xl text-blue-200 mb-4 font-medium">
                  🌐 Learning Management System Keamanan Siber
                </p>
                <p className="text-yellow-300 text-xl font-bold tracking-wide mb-8">
                  &ldquo;DIRGANTARA CYBER SHIELD&rdquo;
                </p>
                
                {/* Hotline Section */}
                <div className="mb-8 animate-fade-in delay-400">
                  <div className="inline-flex items-center justify-center bg-gradient-to-r from-green-500/20 to-green-600/20 backdrop-blur-sm border border-green-500/30 rounded-2xl px-6 py-3 mb-4">
                    <span className="text-green-400 text-lg font-semibold mr-3">📞 Hotline Admin Siber:</span>
                    <a 
                      href="tel:+6282295298226" 
                      className="text-white font-bold text-lg hover:text-green-300 transition-colors duration-300"
                    >
                      +62 822-9529-8226
                    </a>
                  </div>
                  <p className="text-green-300 text-sm">
                    Hubungi admin untuk bantuan teknis atau informasi lebih lanjut
                  </p>
                </div>
                
                <div className="flex flex-col md:flex-row items-center justify-center space-y-4 md:space-y-0 md:space-x-6">
                  <Link 
                    href="/login" 
                    className="relative group overflow-hidden bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-400 hover:to-amber-400 text-slate-900 px-8 py-4 rounded-2xl font-bold text-lg transition-all duration-300 transform hover:scale-105 shadow-xl shadow-yellow-500/25 hover:shadow-yellow-500/50"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -skew-x-12 translate-x-[-100%] group-hover:translate-x-[200%] transition-transform duration-1000"></div>
                    <span className="relative flex items-center gap-3">
                      🔐 <span>Masuk Sekarang</span>
                    </span>
                  </Link>
                  <Link 
                    href="/register" 
                    className="relative group border-2 border-yellow-500/70 hover:border-yellow-400 text-yellow-300 hover:text-yellow-200 px-8 py-4 rounded-2xl font-bold text-lg transition-all duration-300 transform hover:scale-105 backdrop-blur-sm hover:bg-yellow-500/10"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/0 via-yellow-500/20 to-yellow-500/0 -skew-x-12 translate-x-[-100%] group-hover:translate-x-[200%] transition-transform duration-1000"></div>
                    <span className="relative flex items-center gap-3">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      <span>Daftar</span>
                    </span>
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Features Section */}
          <div className="grid md:grid-cols-3 gap-8 mt-20 animate-fade-in delay-700">
            <div className="relative group">
              <div className="bg-white/10 backdrop-blur-lg p-8 rounded-2xl border border-white/20 hover:bg-white/15 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-blue-500/10 to-blue-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"></div>
                <div className="relative z-10">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-blue-500/25">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-4">Pembelajaran Interaktif</h3>
                  <p className="text-blue-200 leading-relaxed">
                    Kursus keamanan siber dengan materi terkini, quiz interaktif, dan sertifikasi resmi TNI AU.
                  </p>
                </div>
              </div>
            </div>

            <div className="relative group">
              <div className="bg-white/10 backdrop-blur-lg p-8 rounded-2xl border border-white/20 hover:bg-white/15 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2">
                <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/0 via-yellow-500/10 to-yellow-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"></div>
                <div className="relative z-10">
                  <div className="w-16 h-16 bg-gradient-to-br from-yellow-500 to-amber-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-yellow-500/25">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-4">E-Library Digital</h3>
                  <p className="text-blue-200 leading-relaxed">
                    Koleksi lengkap e-book, panduan, dan referensi keamanan siber yang dapat diakses kapan saja.
                  </p>
                </div>
              </div>
            </div>

            <div className="relative group">
              <div className="bg-white/10 backdrop-blur-lg p-8 rounded-2xl border border-white/20 hover:bg-white/15 transition-all duration-500 transform hover:scale-105 hover:-translate-y-2">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500/0 via-purple-500/10 to-purple-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"></div>
                <div className="relative z-10">
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-purple-500/25">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-4">Tracking Progress</h3>
                  <p className="text-blue-200 leading-relaxed">
                    Monitor kemajuan pembelajaran dengan dashboard analitik dan laporan progress yang detail.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Stats Section untuk User yang Login */}
      {isAuthenticated && (
        <section className="py-16 bg-gradient-to-r from-blue-800 to-indigo-800">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-white mb-4 inline-flex items-center gap-3 justify-center">
                Progres Pembelajaran Anda
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </h2>
              <p className="text-blue-200">
                Lihat sekilas kemajuan pembelajaran cyber security Anda
              </p>
            </div>
            
            <div className="grid md:grid-cols-4 gap-6">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-center">
                <div className="flex justify-center mb-2">
                  <svg className="w-10 h-10 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </div>
                <div className="text-2xl font-bold text-white mb-1">12</div>
                <div className="text-blue-200 text-sm">Course Tersedia</div>
              </div>
              
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-center">
                <div className="flex justify-center mb-2">
                  <svg className="w-10 h-10 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="text-2xl font-bold text-white mb-1">0</div>
                <div className="text-blue-200 text-sm">Course Selesai</div>
              </div>
              
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-center">
                <div className="text-3xl text-blue-400 mb-2">📖</div>
                <div className="text-2xl font-bold text-white mb-1">15</div>
                <div className="text-blue-200 text-sm">E-Book Tersedia</div>
              </div>
              
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-center">
                <div className="text-3xl text-purple-400 mb-2 flex justify-center">
                  <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                  </svg>
                </div>
                <div className="text-2xl font-bold text-white mb-1">0</div>
                <div className="text-blue-200 text-sm">Sertifikat</div>
              </div>
            </div>
            
            <div className="text-center mt-8">
              <Link 
                href={user?.role === 'admin' ? "/admin/dashboard" : "/dashboard"} 
                className="inline-flex items-center gap-2 bg-yellow-500 text-blue-900 px-6 py-3 rounded-lg font-semibold hover:bg-yellow-400 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Lihat Dashboard Lengkap
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* About LMS Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">
              Apa itu LMS Cyber Security Awareness?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Learning Management System (LMS) adalah platform pembelajaran digital yang dirancang khusus 
              untuk meningkatkan kesadaran dan kemampuan keamanan siber personel TNI Angkatan Udara.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6 bg-blue-50 rounded-xl">
              <div className="flex justify-center mb-4">
                <svg className="w-12 h-12 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-blue-900 mb-3">Definisi</h3>
              <p className="text-gray-700">
                Platform pembelajaran interaktif yang mengintegrasikan materi cyber security 
                dengan kebutuhan operasional TNI AU dalam melindungi infrastruktur digital militer.
              </p>
            </div>

            <div className="text-center p-6 bg-yellow-50 rounded-xl">
              <div className="flex justify-center mb-4">
                <svg className="w-12 h-12 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-yellow-700 mb-3">Keunggulan</h3>
              <p className="text-gray-700">
                Pembelajaran adaptif, simulasi real-time, sertifikasi resmi, 
                dan integrasi dengan sistem pertahanan siber TNI AU untuk pengalaman pembelajaran yang optimal.
              </p>
            </div>

            <div className="text-center p-6 bg-green-50 rounded-xl">
              <div className="flex justify-center mb-4">
                <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-green-700 mb-3">Inovasi</h3>
              <p className="text-gray-700">
                Menggunakan teknologi terdepan dengan pendekatan militer yang terstruktur 
                untuk membangun cyber warrior yang handal dan profesional.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">
              Fitur Unggulan Platform
            </h2>
            <p className="text-xl text-gray-600">
              Dilengkapi dengan berbagai fitur canggih untuk mendukung pembelajaran cyber security
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="flex mb-4">
                <svg className="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <h3 className="font-bold text-lg mb-2">Kursus Interaktif</h3>
              <p className="text-gray-600 text-sm mb-4">
                Materi pembelajaran cyber security dengan metode interaktif dan studi kasus nyata
              </p>
              {isAuthenticated && (
                <Link 
                  href="/courses" 
                  className="inline-block bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition-colors"
                >
                  Mulai Belajar →
                </Link>
              )}
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="text-3xl mb-4 text-green-600">🧠</div>
              <h3 className="font-bold text-lg mb-2">Quiz & Assessment</h3>
              <p className="text-gray-600 text-sm mb-4">
                Evaluasi pemahaman dengan quiz interaktif dan penilaian komprehensif
              </p>
              {isAuthenticated && (
                <Link 
                  href="/dashboard?tab=quiz" 
                  className="inline-block bg-green-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-700 transition-colors"
                >
                  Coba Quiz →
                </Link>
              )}
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="text-3xl mb-4 text-purple-600">📖</div>
              <h3 className="font-bold text-lg mb-2">E-Book Library</h3>
              <p className="text-gray-600 text-sm mb-4">
                Koleksi lengkap e-book dan referensi cyber security dalam format digital
              </p>
              {isAuthenticated && (
                <Link 
                  href="/dashboard/digital-resources" 
                  className="inline-block bg-purple-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-purple-700 transition-colors"
                >
                  Baca E-Book →
                </Link>
              )}
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="flex mb-4">
                <svg className="w-10 h-10 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                </svg>
              </div>
              <h3 className="font-bold text-lg mb-2">Sertifikasi</h3>
              <p className="text-gray-600 text-sm mb-4">
                Sertifikat resmi TNI AU untuk setiap penyelesaian kursus cyber security
              </p>
              {isAuthenticated && (
                <Link 
                  href="/dashboard?tab=certificates" 
                  className="inline-block bg-yellow-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-yellow-700 transition-colors"
                >
                  Lihat Sertifikat →
                </Link>
              )}
            </div>


          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-900 to-indigo-900 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-6">
            Siap Menjadi Cyber Warrior TNI AU?
          </h2>
          <p className="text-xl mb-10 max-w-2xl mx-auto">
            Bergabunglah dengan platform pembelajaran cyber security terdepan 
            dan tingkatkan kemampuan melindungi kedaulatan digital Indonesia
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center max-w-lg mx-auto">
            <Link 
              href="/login" 
              className="bg-gradient-to-r from-yellow-500 to-yellow-400 text-blue-900 px-8 py-4 rounded-lg font-bold text-lg hover:from-yellow-400 hover:to-yellow-300 transform hover:scale-105 transition-all duration-300 shadow-xl inline-flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              Masuk Platform
            </Link>
            <Link 
              href="/register" 
              className="bg-transparent border-2 border-yellow-500 text-yellow-400 px-8 py-4 rounded-lg font-bold text-lg hover:bg-yellow-500 hover:text-blue-900 transition-all duration-300 inline-flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Daftar
            </Link>
          </div>

          <div className="mt-12 text-center">
            <p className="text-yellow-300 text-lg font-semibold italic mb-2">
              &ldquo;DIRGANTARA CYBER SHIELD&rdquo;
            </p>
            <p className="text-blue-200">
              TNI Angkatan Udara - Keunggulan Cyber Security
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12 border-t border-white/10">
        <div className="container mx-auto px-6">
          <div className="text-center">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-amber-500 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-slate-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
            </div>
            <h3 className="text-2xl font-bold text-yellow-400 mb-3">CYBER SECURITY AWARENESS</h3>
            <p className="text-blue-200 mb-6 max-w-2xl mx-auto">
              Platform Pembelajaran Keamanan Siber TNI Angkatan Udara - Membangun Pertahanan Digital Masa Depan
            </p>
            <div className="border-t border-white/10 pt-6">
              <p className="text-blue-300 text-sm">
                &copy; 2025 Cyber Security Awareness. Melindungi Kedaulatan Digital Indonesia.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
