// src/components/Header.tsx
import React from 'react';
import Link from 'next/link';
import { useAuth } from '../contexts/AuthContext';

interface HeaderProps {
  showNavigation?: boolean;
}

export default function Header({ showNavigation = true }: HeaderProps) {
  const { user, isAuthenticated, logout, isLoading } = useAuth();

  // Jika showNavigation adalah false, hanya tampilkan header sederhana tanpa navigasi
  if (!showNavigation) {
    return (
      <header className="bg-blue-900 text-white shadow-lg">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-center">
            {/* Logo & Title - Clickable to Landing Page */}
            <Link href="/" className="flex items-center space-x-3 hover:opacity-80 transition-opacity cursor-pointer">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center p-1 shadow-lg">
                <img 
                  src="/logo-tni-au.jpg" 
                  alt="Logo TNI AU" 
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

  // Header dengan navigasi lengkap
  return (
    <header className="bg-blue-900 text-white shadow-lg">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo & Title - Clickable to Landing Page */}
          <Link href="/" className="flex items-center space-x-3 hover:opacity-80 transition-opacity cursor-pointer">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center p-1 shadow-lg">
              <img 
                src="/logo-tni-au.jpg" 
                alt="Logo TNI AU" 
                className="w-full h-full object-cover rounded-full"
              />
            </div>
            <div>
              <h1 className="text-xl font-bold">CYBER-AWARE TNI AU</h1>
              <p className="text-blue-200 text-sm">Learning Management System</p>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link 
              href={isAuthenticated ? (user?.role === 'admin' ? "/admin/dashboard" : "/dashboard") : "/"} 
              className="text-blue-200 hover:text-white transition-colors duration-200 font-medium"
            >
              🏠 Beranda
            </Link>
            <Link 
              href="/cyber-training" 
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
                  href="/auth-portal" 
                  className="text-blue-200 hover:text-white transition-colors duration-200 font-medium"
                >
                  🔐 Masuk
                </Link>
                <Link 
                  href="/registration-portal" 
                  className="bg-yellow-500 text-blue-900 px-4 py-2 rounded-lg font-bold hover:bg-yellow-400 transition-colors duration-200"
                >
                  📝 Daftar
                </Link>
              </>
            ) : (
              <>
                {/* Admin Menu */}
                {user?.role === 'admin' && (
                  <div className="relative group">
                    <button className="text-blue-200 hover:text-white transition-colors duration-200 font-medium flex items-center space-x-1">
                      <span>⚙️ Admin</span>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    
                    {/* Dropdown Menu */}
                    <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                      <div className="py-2">
                        <Link 
                          href="/system-dashboard" 
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600"
                        >
                          📊 Dashboard Admin
                        </Link>
                        <Link 
                          href="/course-management" 
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600"
                        >
                          📚 Kelola Kursus
                        </Link>
                        <Link 
                          href="/user-management" 
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600"
                        >
                          👥 Kelola User
                        </Link>
                        <Link 
                          href="/quiz-management" 
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600"
                        >
                          📝 Kelola Quiz
                        </Link>
                        <Link 
                          href="/admin/ebooks" 
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600"
                        >
                          📖 Kelola E-Book
                        </Link>
                        <Link 
                          href="/analytics-dashboard" 
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600"
                        >
                          📈 Laporan
                        </Link>
                        <Link 
                          href="/system-config" 
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600"
                        >
                          ⚙️ Pengaturan
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* Menu Kursus Saya - Hanya untuk user biasa, bukan admin */}
                {user?.role !== 'admin' && (
                  <Link 
                    href="/learning-progress" 
                    className="text-blue-200 hover:text-white transition-colors duration-200 font-medium"
                  >
                    📖 Kursus Saya
                  </Link>
                )}
                
                <Link 
                  href="/simple-profile" 
                  className="text-blue-200 hover:text-white transition-colors duration-200 font-medium"
                >
                  👤 {user?.name || 'Profil'}
                </Link>
                <button 
                  onClick={logout}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-red-700 transition-colors duration-200"
                >
                  🚪 Keluar
                </button>
              </>
            )}
          </nav>

          {/* Mobile menu button */}
          <div className="md:hidden">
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
}
