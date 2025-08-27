// src/pages/register.tsx
import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import Header from '../components/Header'
import Captcha from '../components/Captcha'
import PasswordStrength from '../components/PasswordStrength'
import { apiFetch } from '../lib/api'
import { useAuth } from '../contexts/AuthContext'

export default function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    rank: '',
    unit: ''
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [captchaVerified, setCaptchaVerified] = useState(false)
  const [passwordStrength, setPasswordStrength] = useState(0)
  const [passwordValid, setPasswordValid] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  
  const router = useRouter()
  const { login } = useAuth()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handlePasswordStrengthChange = (strength: number, isValid: boolean) => {
    setPasswordStrength(strength)
    setPasswordValid(isValid)
  }

  const validateForm = () => {
    // Reset error
    setError('')

    // Basic validation
    if (!formData.name.trim()) {
      setError('Nama lengkap harus diisi')
      return false
    }

    if (!formData.email.trim()) {
      setError('Email harus diisi')
      return false
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      setError('Format email tidak valid')
      return false
    }

    // Password validation
    if (!passwordValid) {
      setError('Password tidak memenuhi persyaratan keamanan')
      return false
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Password dan konfirmasi password tidak sama')
      return false
    }

    // Captcha validation
    if (!captchaVerified) {
      setError('Silakan verifikasi captcha terlebih dahulu')
      return false
    }

    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return

    setIsLoading(true)
    setError('')

    try {
      const response = await apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          rank: formData.rank,
          unit: formData.unit
        })
      })

      if (response.user) {
        setSuccess(true)
        setTimeout(() => {
          router.push('/login')
        }, 3000)
      } else {
        setError(response.message || 'Terjadi kesalahan saat mendaftar')
      }
    } catch (error) {
      setError('Terjadi kesalahan saat mendaftar')
      console.error('Register error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  if (success) {
    return (
      <>
        <Header />
        <section className="min-h-screen bg-gradient-to-br from-green-900 via-blue-900 to-indigo-900 flex items-center justify-center py-12 px-4">
          <div className="max-w-md w-full">
            <div className="bg-white rounded-2xl shadow-2xl p-8 text-center">
              <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-white text-3xl">✅</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Pendaftaran Berhasil!</h2>
              <p className="text-gray-600 mb-6">
                Akun Anda telah berhasil dibuat dengan keamanan tinggi. Anda akan dialihkan ke halaman login...
              </p>
              <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
            </div>
          </div>
        </section>
      </>
    )
  }

  return (
    <>
      <Header showNavigation={false} />
      
      <section className="min-h-screen bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-900 py-12 px-4">
        {/* Background Animation */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-20 left-10 w-32 h-32 bg-yellow-400 rounded-full opacity-10 animate-pulse"></div>
          <div className="absolute top-32 right-20 w-24 h-24 bg-blue-400 rounded-full opacity-20 animate-bounce"></div>
          <div className="absolute bottom-20 left-1/4 w-20 h-20 bg-purple-400 rounded-full opacity-15 animate-ping"></div>
        </div>

        <div className="max-w-4xl mx-auto relative z-10">
          <div className="bg-white rounded-2xl shadow-2xl p-8 border-t-4 border-yellow-500">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 p-2 shadow-lg">
                <img 
                  src="/logo-tni-au.jpg" 
                  alt="Logo TNI AU" 
                  className="w-full h-full object-cover rounded-full"
                />
              </div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">Daftar Akun Baru</h1>
              <p className="text-gray-600">Bergabung dengan CYBER-AWARE TNI AU</p>
              <p className="text-blue-600 text-sm mt-2 font-medium">"Swa Bhuwana Paksa"</p>
            </div>

            {/* Security Notice */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <h3 className="font-semibold text-blue-800 mb-2">🔐 Keamanan Tinggi</h3>
              <p className="text-sm text-blue-700">
                Untuk keamanan maksimal, sistem ini menggunakan validasi password yang kuat dan captcha verifikasi.
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <p className="text-red-600 text-center">{error}</p>
              </div>
            )}

            {/* Register Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nama Lengkap *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Masukkan nama lengkap"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email TNI AU *</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="contoh@tni.au.mil.id"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Pangkat</label>
                  <select
                    name="rank"
                    value={formData.rank}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Pilih Pangkat</option>
                    <option value="Prajurit Satu">Prajurit Satu</option>
                    <option value="Prajurit Dua">Prajurit Dua</option>
                    <option value="Kopral">Kopral</option>
                    <option value="Sersan">Sersan</option>
                    <option value="Letnan Dua">Letnan Dua</option>
                    <option value="Letnan Satu">Letnan Satu</option>
                    <option value="Kapten">Kapten</option>
                    <option value="Mayor">Mayor</option>
                    <option value="Letnan Kolonel">Letnan Kolonel</option>
                    <option value="Kolonel">Kolonel</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Unit/Satuan</label>
                  <input
                    type="text"
                    name="unit"
                    value={formData.unit}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Contoh: Squadron 14, Kodiklatau"
                  />
                </div>
              </div>

              {/* Password Section */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Password *</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-12"
                      placeholder="Buat password yang kuat"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    >
                      {showPassword ? '🙈' : '👁️'}
                    </button>
                  </div>
                  
                  <PasswordStrength 
                    password={formData.password} 
                    onStrengthChange={handlePasswordStrengthChange}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Konfirmasi Password *</label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 pr-12 ${
                        formData.confirmPassword && formData.password !== formData.confirmPassword
                          ? 'border-red-500 bg-red-50'
                          : formData.confirmPassword && formData.password === formData.confirmPassword
                            ? 'border-green-500 bg-green-50'
                            : 'border-gray-300'
                      }`}
                      placeholder="Ulangi password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    >
                      {showConfirmPassword ? '🙈' : '👁️'}
                    </button>
                  </div>
                  
                  {formData.confirmPassword && (
                    <div className={`text-sm mt-2 ${
                      formData.password === formData.confirmPassword 
                        ? 'text-green-600' 
                        : 'text-red-600'
                    }`}>
                      {formData.password === formData.confirmPassword 
                        ? '✅ Password cocok!' 
                        : '❌ Password tidak cocok!'
                      }
                    </div>
                  )}
                </div>
              </div>

              {/* Captcha */}
              <Captcha 
                onVerify={setCaptchaVerified}
                onReset={() => setCaptchaVerified(false)}
              />

              <div>
                <button
                  type="submit"
                  disabled={isLoading || !passwordValid || !captchaVerified}
                  className={`w-full py-3 rounded-lg font-semibold transition-all duration-300 ${
                    isLoading || !passwordValid || !captchaVerified
                      ? 'bg-gray-400 text-gray-700 cursor-not-allowed'
                      : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 transform hover:scale-105 shadow-lg hover:shadow-xl'
                  }`}
                >
                  {isLoading ? '⏳ Memproses...' : '🚀 Daftar Sekarang'}
                </button>
              </div>
            </form>

            {/* Login Link */}
            <div className="mt-8 text-center">
              <p className="text-gray-600">
                Sudah punya akun?{' '}
                <Link href="/login" className="text-blue-600 hover:text-blue-800 font-semibold">
                  Masuk di sini
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
