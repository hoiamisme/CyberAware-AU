// src/pages/login.tsx
import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import Header from '../components/Header'
import { apiFetch } from '../lib/api'
import { useAuth } from '../contexts/AuthContext'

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
    <>
      <Header showNavigation={false} />
      
      <section className="min-h-screen bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 flex items-center justify-center py-12 px-4">
        {/* Background with modern geometric pattern */}
        <div className="absolute inset-0 overflow-hidden">
          {/* Diagonal lines pattern similar to the image */}
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-transparent via-cyan-400 to-transparent transform skew-y-12"></div>
            <div className="absolute top-10 left-10 w-full h-full bg-gradient-to-br from-transparent via-blue-300 to-transparent transform -skew-y-12"></div>
            <div className="absolute bottom-0 right-0 w-full h-full bg-gradient-to-tl from-transparent via-indigo-400 to-transparent transform skew-y-12"></div>
          </div>
        </div>

        <div className="max-w-6xl w-full relative z-10">
          <div className="bg-white rounded-3xl shadow-2xl overflow-hidden grid lg:grid-cols-2 min-h-[600px]">
            
            {/* Left Side - Welcome Section */}
            <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 p-12 flex flex-col justify-center text-white relative overflow-hidden">
              {/* Geometric pattern overlay */}
              <div className="absolute inset-0 opacity-20">
                <div className="absolute top-0 left-0 w-32 h-32 border border-cyan-400 rounded-full"></div>
                <div className="absolute top-20 right-10 w-24 h-24 bg-gradient-to-r from-cyan-400 to-blue-400 rounded-lg transform rotate-45"></div>
                <div className="absolute bottom-20 left-10 w-20 h-20 bg-yellow-400 rounded-full opacity-60"></div>
                <div className="absolute bottom-10 right-20 w-16 h-16 border-2 border-yellow-400 rounded-lg transform rotate-12"></div>
              </div>
              
              <div className="relative z-10">
                {/* Logo */}
                <div className="mb-8">
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center p-2 shadow-lg">
                    <img 
                      src="/logo-tni-au.jpg" 
                      alt="Logo TNI AU" 
                      className="w-full h-full object-cover rounded-full"
                    />
                  </div>
                </div>
                
                <h1 className="text-4xl lg:text-5xl font-bold mb-4">
                  Selamat Datang!
                </h1>
                
                <p className="text-xl text-blue-100 mb-6 leading-relaxed">
                  Platform pembelajaran keamanan siber terdepan untuk TNI Angkatan Udara dalam melindungi kedaulatan digital Indonesia.
                </p>
                
                <div className="space-y-2">
                  <p className="text-yellow-300 text-lg font-semibold italic">
                    "Swa Bhuwana Paksa"
                  </p>
                  <p className="text-blue-200 text-sm">
                    Melindungi Angkasa Indonesia
                  </p>
                </div>
                
                {/* Features */}
                <div className="mt-8 space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                    <span className="text-blue-100">Pembelajaran Interaktif</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                    <span className="text-blue-100">Sertifikasi Resmi</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                    <span className="text-blue-100">Akses 24/7</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Side - Login Form */}
            <div className="p-12 flex flex-col justify-center bg-gray-50">
              <div className="max-w-md mx-auto w-full">
                {/* Header */}
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold text-gray-800 mb-2">Masuk ke Akun</h2>
                  <p className="text-gray-600">CYBER-AWARE TNI AU</p>
                </div>

                {/* Error Message */}
                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
                    <p className="text-red-600 text-center text-sm">{error}</p>
                  </div>
                )}

                {/* Demo Accounts Info */}
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
                  <h3 className="font-semibold text-blue-800 mb-2 text-sm">🔑 Akun Demo</h3>
                  <div className="text-xs text-blue-700 space-y-1">
                    <p><strong>Admin:</strong> admin@tni.au.mil.id / admin123</p>
                    <p><strong>User:</strong> demo@tni.au.mil.id / demo123</p>
                  </div>
                </div>

                {/* Login Form */}
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email TNI AU
                    </label>
                    <div className="relative">
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full px-4 py-4 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-700 placeholder-gray-400"
                        placeholder="name@mail.com"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        className="w-full px-4 py-4 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-gray-700 placeholder-gray-400"
                        placeholder="••••••••••••••••"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <input
                        id="remember-me"
                        name="remember-me"
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-600">
                        Remember me
                      </label>
                    </div>

                    <div className="text-sm">
                      <a href="#" className="text-blue-600 hover:text-blue-800">
                        Forgot password?
                      </a>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full bg-blue-600 text-white py-4 rounded-xl font-semibold hover:bg-blue-700 focus:ring-4 focus:ring-blue-500/20 transition-all duration-200 disabled:opacity-50 shadow-lg"
                    >
                      {isLoading ? 'Memproses...' : 'Login'}
                    </button>
                    
                    <div className="text-center">
                      <p className="text-gray-600 text-sm">
                        Not a member yet?
                      </p>
                      <Link 
                        href="/register" 
                        className="inline-block w-full mt-2 bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition-all duration-200"
                      >
                        Sign up
                      </Link>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
