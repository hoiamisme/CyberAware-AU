import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useAuth } from '../contexts/AuthContext'

interface MainHeaderProps {
  showNavigation?: boolean;
}

const MainHeader: React.FC<MainHeaderProps> = ({ showNavigation = true }) => {
  const { user, logout } = useAuth()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  // Futuristic header with scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleLogout = () => {
    logout()
    setIsProfileDropdownOpen(false)
  }

  // Determine navigation items based on user role
  const isAdmin = user?.role === 'admin'
  
  // Admin navigation items
  const adminNavigationItems = [
    { name: 'Dashboard', href: '/admin/dashboard' },
    { name: 'Kelola Kursus', href: '/admin/courses' },
    { name: 'E-Book', href: '/admin/ebooks' },
    { name: 'Kelola User', href: '/admin/users' },
    { name: 'Kelola Kuis', href: '/admin/quiz' },
    { name: 'Laporan', href: '/admin/reports' },
  ]

  // User navigation items
  const userNavigationItems = [
    { name: 'Beranda', href: '/dashboard' },
    { name: 'Kursus', href: '/courses' },
    { name: 'Kursus Saya', href: '/my-courses' },
    { name: 'E-Book', href: '/ebooks' },
  ]

  // Choose navigation based on role
  const navigationItems = isAdmin ? adminNavigationItems : userNavigationItems

  return (
    <header className="bg-gradient-to-r from-slate-800 to-slate-900 text-white shadow-lg relative z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Brand */}
          <div className="flex items-center space-x-4">
            <Link href={isAdmin ? '/admin/dashboard' : '/dashboard'} className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">🛡️</span>
              </div>
              <div>
                <h1 className="text-lg font-semibold text-white">
                  CyberAware AU
                </h1>
                <p className="text-xs text-blue-300">Learning Management System</p>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          {showNavigation && (
            <nav className="hidden md:flex items-center space-x-6 relative z-10">
              {navigationItems.map((item) => (
                <Link 
                  key={item.name}
                  href={item.href}
                  className="text-blue-200 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 cursor-pointer"
                >
                  {item.name}
                </Link>
              ))}
            </nav>
          )}

          {/* Right Side */}
          <div className="flex items-center space-x-4">
            {user ? (
              <>
                {/* User Info Display */}
                <div className="hidden md:flex items-center space-x-3">
                  <span className="text-blue-200 text-sm">
                    {isAdmin ? 'Administrator TNI AU' : 'Anggota TNI AU'}
                  </span>
                  <span className="text-gray-400">|</span>
                  <span className="text-white text-sm font-medium">
                    {isAdmin ? 'Admin' : 'User'}
                  </span>
                </div>

                {/* Profile Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                    className="flex items-center space-x-2 p-2 rounded-lg hover:bg-slate-700 transition-colors duration-200"
                  >
                    <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-medium">
                        {user.name?.charAt(0).toUpperCase() || 'U'}
                      </span>
                    </div>
                    <svg className={`w-4 h-4 text-blue-300 transition-transform duration-200 ${
                      isProfileDropdownOpen ? 'rotate-180' : ''
                    }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {/* Dropdown Menu */}
                  {isProfileDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-slate-800 rounded-lg shadow-xl border border-slate-600 py-2 z-50">
                      <div className="px-4 py-3 border-b border-slate-600">
                        <p className="text-sm font-medium text-white">{user.name}</p>
                        <p className="text-xs text-blue-300">{user.email}</p>
                        <p className="text-xs text-cyan-400 capitalize">{user.role}</p>
                      </div>
                      
                      <Link 
                        href={isAdmin ? "/admin/profile" : "/profile"}
                        onClick={() => setIsProfileDropdownOpen(false)}
                        className="flex items-center px-4 py-3 text-sm text-blue-200 hover:bg-slate-700 hover:text-white transition-colors duration-200"
                      >
                        <svg className="w-4 h-4 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        {isAdmin ? 'Profil Admin' : 'Profil Saya'}
                      </Link>

                      <div className="border-t border-slate-600 my-2"></div>
                      
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center px-4 py-3 text-sm text-red-300 hover:bg-red-900/20 hover:text-red-200 transition-colors duration-200"
                      >
                        <svg className="w-4 h-4 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        Keluar
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-3">
                <Link 
                  href="/login"
                  className="px-4 py-2 text-sm text-blue-300 hover:text-white transition-colors duration-200"
                >
                  Masuk
                </Link>
                <Link 
                  href="/register"
                  className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                >
                  Daftar
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 rounded-lg text-blue-200 hover:text-white hover:bg-slate-700 transition-colors duration-200"
            >
              {isMenuOpen ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-slate-800 border-t border-slate-600">
          <div className="px-4 py-3 space-y-2">
            {navigationItems.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setIsMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-blue-200 hover:bg-slate-700 hover:text-white transition-colors duration-200"
              >
                {item.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  )
}

export default MainHeader
