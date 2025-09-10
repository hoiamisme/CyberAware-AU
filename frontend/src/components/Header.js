import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '../contexts/AuthContext';

const Header = ({ showNavigation = true }) => {
  const { user, isAuthenticated, logout } = useAuth();

  if (!showNavigation) {
    return (
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-xl">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center space-x-3 hover:opacity-80 transition-all duration-200">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center p-1 shadow-lg">
                <Image 
                  src="/logo-tni-au.jpg" 
                  alt="Logo TNI AU" 
                  width={48}
                  height={48}
                  className="w-full h-full object-cover rounded-full"
                />
              </div>
              <div>
                <h1 className="text-xl font-bold">CYBER-AWARE TNI AU</h1>
                <p className="text-blue-200 text-sm">Learning Management System</p>
              </div>
            </Link>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-xl">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-3 hover:opacity-80 transition-all duration-200">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center p-1 shadow-lg">
              <Image 
                src="/logo-tni-au.jpg" 
                alt="Logo TNI AU" 
                width={48}
                height={48}
                className="w-full h-full object-cover rounded-full"
              />
            </div>
            <div>
              <h1 className="text-xl font-bold">CYBER-AWARE TNI AU</h1>
              <p className="text-blue-200 text-sm">Learning Management System</p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center space-x-6">
            <Link 
              href={isAuthenticated ? (user?.role === 'admin' ? "/admin/dashboard" : "/dashboard") : "/"} 
              className="text-blue-200 hover:text-white transition-colors duration-200 font-medium"
            >
              🏠 Beranda
            </Link>
            <Link 
              href="/courses" 
              className="text-blue-200 hover:text-white transition-colors duration-200 font-medium"
            >
              📚 Kursus
            </Link>
            <Link 
              href="/ebooks" 
              className="text-blue-200 hover:text-white transition-colors duration-200 font-medium"
            >
              📖 E-Book
            </Link>
            {!isAuthenticated ? (
              <>
                <Link 
                  href="/login" 
                  className="bg-yellow-500 hover:bg-yellow-600 text-blue-900 px-4 py-2 rounded-lg font-bold transition-all duration-200"
                >
                  🔐 Masuk
                </Link>
                <Link 
                  href="/register" 
                  className="border-2 border-yellow-500 text-yellow-300 hover:bg-yellow-500 hover:text-blue-900 px-4 py-2 rounded-lg font-bold transition-all duration-200"
                >
                  📝 Daftar
                </Link>
              </>
            ) : (
              <>
                {user?.role === 'admin' && (
                  <div className="relative group">
                    <button className="text-blue-200 hover:text-white transition-colors duration-200 font-medium flex items-center space-x-1">
                      <span>⚙️ Admin</span>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    
                    <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                      <div className="py-2">
                        <Link 
                          href="/admin/dashboard" 
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                        >
                          📊 Dashboard Admin
                        </Link>
                        <Link 
                          href="/admin/courses" 
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                        >
                          📚 Kelola Kursus
                        </Link>
                        <Link 
                          href="/admin/users" 
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                        >
                          👥 Kelola User
                        </Link>
                        <Link 
                          href="/admin/quiz" 
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                        >
                          📝 Kelola Quiz
                        </Link>
                        <Link 
                          href="/admin/ebooks" 
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                        >
                          📖 Kelola E-Book
                        </Link>
                        <Link 
                          href="/admin/reports" 
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                        >
                          📈 Laporan
                        </Link>
                        <Link 
                          href="/admin/quiz" 
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                        >
                          📝 Kelola Kuis
                        </Link>
                        <Link 
                          href="/admin/reports" 
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                        >
                          � Laporan
                        </Link>
                        <Link 
                          href="/admin/settings" 
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                        >
                          ⚙️ Pengaturan
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
                
                {user?.role !== 'admin' && (
                  <Link 
                    href="/learning-progress" 
                    className="text-blue-200 hover:text-white transition-colors duration-200 font-medium"
                  >
                    � Kursus Saya
                  </Link>
                )}
                
                <Link 
                  href="/profile" 
                  className="text-blue-200 hover:text-white transition-colors duration-200 font-medium"
                >
                  👤 {user?.name || 'Profil'}
                </Link>

                <button 
                  onClick={logout}
                  className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-bold transition-all duration-200"
                >
                  🚪 Keluar
                </button>
              </>
            )}
          </nav>

          <div className="md:hidden flex items-center space-x-2">            
            <button className="text-white">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
