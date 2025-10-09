// src/pages/login.tsx
import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/router'
import { apiFetch } from '../lib/api'
import { useAuth } from '../contexts/AuthContext'
import CyberAwareLogo from '../components/CyberAwareLogo'

export default function Login() {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const router = useRouter()
  const { login, isAuthenticated, user } = useAuth()

  // Redirect jika sudah login
  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'admin') {
        router.push('/admin/dashboard')
      } else if (user.role === 'pimpinan') {
        router.push('/pimpinan/dashboard')
      } else {
        router.push('/dashboard')
      }
    }
  }, [isAuthenticated, user, router])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      // Demo login check
      if (formData.email === 'admin@tni.au.mil.id' && formData.password === 'admin123') {
        const adminUser = {
          id: 1,
          name: 'Administrator TNI AU',
          email: 'admin@tni.au.mil.id',
          role: 'admin',
          rank: 'Kolonel',
          unit: 'Cyber Command'
        }
        const demoToken = 'demo-admin-token-12345'
        login(adminUser, demoToken)
        router.push('/admin/dashboard')
        return
      }
      
      if (formData.email === 'pimpinan@tni.au.mil.id' && formData.password === 'pimpinan123') {
        const pimpinanUser = {
          id: 3,
          name: 'Pimpinan TNI AU',
          email: 'pimpinan@tni.au.mil.id',
          role: 'pimpinan',
          rank: 'Marsekal',
          unit: 'Mabes TNI AU'
        }
        const demoToken = 'demo-pimpinan-token-12345'
        login(pimpinanUser, demoToken)
        router.push('/pimpinan/dashboard')
        return
      }
      
      if (formData.email === 'demo@tni.au.mil.id' && formData.password === 'demo123') {
        const demoUser = {
          id: 2,
          name: 'Demo User TNI AU',
          email: 'demo@tni.au.mil.id',
          role: 'user',
          rank: 'Letnan',
          unit: 'Skuadron 11'
        }
        const demoToken = 'demo-user-token-12345'
        login(demoUser, demoToken)
        router.push('/dashboard')
        return
      }

      // Real API call (when backend is ready)
      const response = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: formData.email,
          password: formData.password
        })
      })

      if (response.token && response.user) {
        login(response.user, response.token)
      } else {
        setError(response.message || 'Email atau password salah')
      }
    } catch (error) {
      setError('Terjadi kesalahan saat login')
      console.error('Login error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-500 rounded-full opacity-20 animate-pulse"></div>
        <div className="absolute top-3/4 right-1/4 w-48 h-48 bg-yellow-400 rounded-full opacity-20 animate-pulse delay-1000"></div>
        <div className="absolute bottom-1/4 left-1/2 w-32 h-32 bg-blue-400 rounded-full opacity-30 animate-bounce"></div>
        <div className="absolute top-1/2 right-1/2 w-24 h-24 bg-gradient-to-r from-blue-400 to-cyan-400 rounded-lg opacity-30 animate-spin slow"></div>
      </div>

      {/* Grid Pattern */}
      <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>

      {/* Main Content */}
      <div className="relative z-10 flex items-center justify-center min-h-screen px-4 py-12">
        <div className="w-full max-w-md">
          {/* Logo Section */}
          <div className="text-center mb-8">
            <Link href="/" className="inline-block">
              <div className="inline-flex items-center justify-center w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 mb-4 hover:scale-105 transition-transform duration-300 relative">
                <CyberAwareLogo 
                  width={128} 
                  height={128} 
                  animated={true}
                  className="w-full h-full"
                />
                {/* Glow effect behind logo */}
                <div className="absolute inset-0 bg-gradient-to-r from-blue-400/20 via-cyan-400/20 to-blue-400/20 rounded-full blur-xl -z-10"></div>
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-cyan-500/10 to-blue-500/10 rounded-full blur-2xl -z-20 animate-pulse"></div>
              </div>
            </Link>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mb-8 font-sans bg-gradient-to-r from-blue-300 to-cyan-300 bg-clip-text text-transparent">
              CYBER SECURITY AWARENESS
            </h1>
          </div>

          {/* Login Form */}
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 p-8 hover:bg-white/15 transition-all duration-300">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-white mb-2">Masuk</h2>
              <p className="text-blue-200 text-sm">Masuk ke akun Anda untuk melanjutkan</p>
            </div>

            {error && (
              <div className="mb-4 p-4 bg-red-500/20 border border-red-500/30 rounded-lg backdrop-blur-sm">
                <p className="text-red-300 text-sm text-center">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-white text-sm font-medium mb-2">
                  Email TNI AU
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-blue-200 backdrop-blur-sm transition-all duration-300 hover:bg-white/15"
                  placeholder="Masukkan email TNI AU Anda"
                  required
                />
              </div>

              <div>
                <label className="block text-white text-sm font-medium mb-2">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white placeholder-blue-200 backdrop-blur-sm transition-all duration-300 hover:bg-white/15"
                  placeholder="••••••••••••••••"
                  required
                />
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center">
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 text-blue-600 bg-white/10 border-white/20 rounded focus:ring-blue-500 focus:ring-2"
                  />
                  <span className="ml-2 text-sm text-blue-200">Ingat saya</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-transparent disabled:opacity-50 disabled:transform-none shadow-lg hover:shadow-xl"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Memproses...
                  </div>
                ) : (
                  'Masuk'
                )}
              </button>

              <div className="text-center space-y-3">
                <Link 
                  href="/reset-password"
                  className="block text-cyan-400 hover:text-cyan-300 text-sm font-medium transition-colors"
                >
                  🔒 Lupa Password?
                </Link>
                
                <p className="text-blue-200 text-sm">
                  Belum punya akun?{' '}
                  <Link href="/register" className="text-yellow-400 hover:text-yellow-300 font-medium transition-colors">
                    Daftar di sini
                  </Link>
                </p>
              </div>
            </form>
          </div>

          {/* Back to Home */}
          <div className="text-center mt-6">
            <Link 
              href="/" 
              className="inline-flex items-center text-blue-300 hover:text-blue-200 text-sm transition-colors group"
            >
              <svg className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>

      {/* Floating particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/3 w-2 h-2 bg-blue-400 rounded-full animate-ping"></div>
        <div className="absolute top-3/4 left-2/3 w-1 h-1 bg-yellow-400 rounded-full animate-ping delay-500"></div>
        <div className="absolute top-1/2 left-1/4 w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping delay-1000"></div>
      </div>
    </div>
  )
}
