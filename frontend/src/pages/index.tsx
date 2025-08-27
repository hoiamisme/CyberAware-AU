// src/pages/index.tsx
import { useEffect } from 'react';
import { useRouter } from 'next/router';
import Header from '../components/Header';
import Link from 'next/link';
import { useAuth } from '../contexts/AuthContext';

export default function LandingPage() {
  const { isAuthenticated, user } = useAuth();
  const router = useRouter();

  // Tidak auto-redirect, biarkan user tetap bisa mengakses landing page
  // useEffect(() => {
  //   if (isAuthenticated) {
  //     router.push('/dashboard');
  //   }
  // }, [isAuthenticated, router]);

  return (
    <>
      <Header showNavigation={false} />

      {/* Hero Section */}
      <section className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
          }}></div>
        </div>

        <div className="container mx-auto px-4 py-20 relative z-10">
          <div className="text-center mb-16">
            {/* Logo and Branding */}
            <div className="flex justify-center mb-8">
              <img 
                src="/logo-tni-au.jpg" 
                alt="TNI AU Logo" 
                className="w-20 h-20 rounded-full shadow-2xl border-4 border-yellow-400"
              />
            </div>
            
            <h1 className="text-5xl md:text-6xl font-bold text-yellow-400 mb-4">
              CYBER-AWARE TNI AU
            </h1>
            
            {isAuthenticated ? (
              /* Message untuk user yang sudah login */
              <div>
                <p className="text-xl md:text-2xl text-blue-200 mb-2">
                  Dashboard Pembelajaran Siber Anda
                </p>
                <p className="text-yellow-300 text-lg font-semibold italic">
                  "Lanjutkan perjalanan pembelajaran Anda!"
                </p>
              </div>
            ) : (
              /* Message untuk user yang belum login */
              <div>
                <p className="text-xl md:text-2xl text-blue-200 mb-2">
                  Learning Management System Keamanan Siber
                </p>
                <p className="text-yellow-300 text-lg font-semibold italic">
                  "Swa Bhuwana Paksa"
                </p>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="text-center mb-20">
            {isAuthenticated ? (
              /* User sudah login */
              <div className="flex flex-col items-center">
                <p className="text-blue-200 mb-4">
                  Selamat datang kembali! 👋
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
                  <Link 
                    href={user?.role === 'admin' ? "/admin/dashboard" : "/dashboard"} 
                    className="bg-gradient-to-r from-yellow-500 to-yellow-400 text-blue-900 px-8 py-4 rounded-lg font-bold text-lg hover:from-yellow-400 hover:to-yellow-300 transform hover:scale-105 transition-all duration-300 shadow-xl"
                  >
                    📊 Ke Dashboard
                  </Link>
                  <Link 
                    href="/courses" 
                    className="bg-transparent border-2 border-yellow-500 text-yellow-400 px-8 py-4 rounded-lg font-bold text-lg hover:bg-yellow-500 hover:text-blue-900 transition-all duration-300"
                  >
                    📚 Lihat Kursus
                  </Link>
                </div>
              </div>
            ) : (
              /* User belum login */
              <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
                <Link 
                  href="/login" 
                  className="bg-gradient-to-r from-yellow-500 to-yellow-400 text-blue-900 px-8 py-4 rounded-lg font-bold text-lg hover:from-yellow-400 hover:to-yellow-300 transform hover:scale-105 transition-all duration-300 shadow-xl"
                >
                  🔐 Sudah Punya Akun
                </Link>
                <Link 
                  href="/register" 
                  className="bg-transparent border-2 border-yellow-500 text-yellow-400 px-8 py-4 rounded-lg font-bold text-lg hover:bg-yellow-500 hover:text-blue-900 transition-all duration-300"
                >
                  📝 Daftar Disini
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Quick Stats Section untuk User yang Login */}
      {isAuthenticated && (
        <section className="py-16 bg-gradient-to-r from-blue-800 to-indigo-800">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-white mb-4">
                Progres Pembelajaran Anda 📈
              </h2>
              <p className="text-blue-200">
                Lihat sekilas kemajuan pembelajaran cyber security Anda
              </p>
            </div>
            
            <div className="grid md:grid-cols-4 gap-6">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-center">
                <div className="text-3xl text-yellow-400 mb-2">📚</div>
                <div className="text-2xl font-bold text-white mb-1">12</div>
                <div className="text-blue-200 text-sm">Course Tersedia</div>
              </div>
              
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-center">
                <div className="text-3xl text-green-400 mb-2">✅</div>
                <div className="text-2xl font-bold text-white mb-1">0</div>
                <div className="text-blue-200 text-sm">Course Selesai</div>
              </div>
              
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-center">
                <div className="text-3xl text-blue-400 mb-2">📖</div>
                <div className="text-2xl font-bold text-white mb-1">15</div>
                <div className="text-blue-200 text-sm">E-Book Tersedia</div>
              </div>
              
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-center">
                <div className="text-3xl text-purple-400 mb-2">🏆</div>
                <div className="text-2xl font-bold text-white mb-1">0</div>
                <div className="text-blue-200 text-sm">Sertifikat</div>
              </div>
            </div>
            
            <div className="text-center mt-8">
              <Link 
                href={user?.role === 'admin' ? "/admin/dashboard" : "/dashboard"} 
                className="inline-flex items-center gap-2 bg-yellow-500 text-blue-900 px-6 py-3 rounded-lg font-semibold hover:bg-yellow-400 transition-colors"
              >
                <span>📊</span>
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
              Apa itu LMS Cyber-Aware?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Learning Management System (LMS) adalah platform pembelajaran digital yang dirancang khusus 
              untuk meningkatkan kesadaran dan kemampuan keamanan siber personel TNI Angkatan Udara.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6 bg-blue-50 rounded-xl">
              <div className="text-4xl mb-4">🎯</div>
              <h3 className="text-xl font-bold text-blue-900 mb-3">Definisi</h3>
              <p className="text-gray-700">
                Platform pembelajaran interaktif yang mengintegrasikan materi cyber security 
                dengan kebutuhan operasional TNI AU dalam melindungi infrastruktur digital militer.
              </p>
            </div>

            <div className="text-center p-6 bg-yellow-50 rounded-xl">
              <div className="text-4xl mb-4">⚡</div>
              <h3 className="text-xl font-bold text-yellow-700 mb-3">Keunggulan</h3>
              <p className="text-gray-700">
                Pembelajaran adaptif, simulasi real-time, sertifikasi resmi, 
                dan integrasi dengan sistem pertahanan siber TNI AU untuk pengalaman pembelajaran yang optimal.
              </p>
            </div>

            <div className="text-center p-6 bg-green-50 rounded-xl">
              <div className="text-4xl mb-4">🚀</div>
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
              <div className="text-3xl mb-4 text-blue-600">📚</div>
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
              <div className="text-3xl mb-4 text-yellow-600">🏆</div>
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

            <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="text-3xl mb-4 text-red-600">🛡️</div>
              <h3 className="font-bold text-lg mb-2">Simulasi Keamanan</h3>
              <p className="text-gray-600 text-sm">
                Latihan simulasi serangan cyber dan respons keamanan secara real-time
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="text-3xl mb-4 text-indigo-600">📊</div>
              <h3 className="font-bold text-lg mb-2">Progress Tracking</h3>
              <p className="text-gray-600 text-sm mb-4">
                Pantau kemajuan pembelajaran dan pencapaian setiap personel secara detail
              </p>
              {isAuthenticated && (
                <Link 
                  href={user?.role === 'admin' ? "/admin/dashboard" : "/dashboard"} 
                  className="inline-block bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition-colors"
                >
                  Lihat Progress →
                </Link>
              )}
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="text-3xl mb-4 text-teal-600">👥</div>
              <h3 className="font-bold text-lg mb-2">Kolaborasi Tim</h3>
              <p className="text-gray-600 text-sm">
                Fitur diskusi dan kolaborasi antar personel dalam pembelajaran cyber security
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="text-3xl mb-4 text-orange-600">📱</div>
              <h3 className="font-bold text-lg mb-2">Multi-Platform</h3>
              <p className="text-gray-600 text-sm">
                Akses pembelajaran dari berbagai perangkat: desktop, tablet, dan mobile
              </p>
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
              className="bg-gradient-to-r from-yellow-500 to-yellow-400 text-blue-900 px-8 py-4 rounded-lg font-bold text-lg hover:from-yellow-400 hover:to-yellow-300 transform hover:scale-105 transition-all duration-300 shadow-xl"
            >
              🔐 Masuk Platform
            </Link>
            <Link 
              href="/register" 
              className="bg-transparent border-2 border-yellow-500 text-yellow-400 px-8 py-4 rounded-lg font-bold text-lg hover:bg-yellow-500 hover:text-blue-900 transition-all duration-300"
            >
              📝 Daftar Sekarang
            </Link>
          </div>

          <div className="mt-12 text-center">
            <p className="text-yellow-300 text-lg font-semibold italic mb-2">
              "Swa Bhuwana Paksa"
            </p>
            <p className="text-blue-200">
              Melindungi Angkasa Indonesia melalui Keunggulan Cyber Security
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="flex justify-center mb-4">
              <img 
                src="/logo-tni-au.jpg" 
                alt="TNI AU Logo" 
                className="w-12 h-12 rounded-full"
              />
            </div>
            <h3 className="text-xl font-bold text-yellow-400 mb-2">CYBER-AWARE TNI AU</h3>
            <p className="text-gray-400 mb-4">
              Platform Pembelajaran Keamanan Siber TNI Angkatan Udara
            </p>
            <div className="border-t border-gray-700 pt-6">
              <p className="text-gray-400 text-sm">
                &copy; 2025 Cyber-Aware TNI AU. Semua hak dilindungi undang-undang.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
