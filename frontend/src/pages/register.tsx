// src/pages/register.tsx
import React, { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/router'
import Captcha from '../components/Captcha'
import PasswordStrength from '../components/PasswordStrength'
import { apiFetch } from '../lib/api'
import { useAuth } from '../contexts/AuthContext'
import { SECURITY_QUESTIONS, validateSecurityAnswer } from '../utils/securityQuestions'

export default function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    rank: '',
    unit: '',
    securityQuestion1: '',
    securityAnswer1: '',
    securityQuestion2: '',
    securityAnswer2: '',
    securityQuestion3: '',
    securityAnswer3: ''
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [captchaVerified, setCaptchaVerified] = useState(false)
  const [passwordStrength, setPasswordStrength] = useState(0)
  const [passwordValid, setPasswordValid] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [showErrorPopup, setShowErrorPopup] = useState(false)
  const [errorField, setErrorField] = useState('')
  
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
      scrollToTop()
      return false
    }

    if (!formData.email.trim()) {
      setError('Email harus diisi')
      scrollToTop()
      return false
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      setError('Format email tidak valid')
      scrollToTop()
      return false
    }

    // Password validation
    if (!passwordValid) {
      setError('Password tidak memenuhi persyaratan keamanan')
      scrollToTop()
      return false
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Password dan konfirmasi password tidak sama')
      scrollToTop()
      return false
    }

    // Security Questions Validation
    if (!formData.securityQuestion1 || !formData.securityQuestion2 || !formData.securityQuestion3) {
      setError('⚠️ PENTING: Anda harus memilih 3 Pertanyaan Keamanan yang berbeda. Scroll ke bawah untuk melihat bagian "Pertanyaan Keamanan".')
      scrollToTop()
      return false
    }

    // Check for duplicate questions
    const questions = [formData.securityQuestion1, formData.securityQuestion2, formData.securityQuestion3]
    const uniqueQuestions = new Set(questions)
    if (uniqueQuestions.size !== 3) {
      setError('Ketiga pertanyaan keamanan harus berbeda. Pilih pertanyaan yang berbeda untuk setiap dropdown.')
      scrollToTop()
      return false
    }

    // Validate security answers
    const answer1Valid = validateSecurityAnswer(formData.securityAnswer1)
    const answer2Valid = validateSecurityAnswer(formData.securityAnswer2)
    const answer3Valid = validateSecurityAnswer(formData.securityAnswer3)

    if (!answer1Valid.valid) {
      setError(`Pertanyaan Keamanan 1 - ${answer1Valid.message}`)
      scrollToTop()
      return false
    }
    if (!answer2Valid.valid) {
      setError(`Pertanyaan Keamanan 2 - ${answer2Valid.message}`)
      scrollToTop()
      return false
    }
    if (!answer3Valid.valid) {
      setError(`Pertanyaan Keamanan 3 - ${answer3Valid.message}`)
      scrollToTop()
      return false
    }

    // Captcha validation
    if (!captchaVerified) {
      setError('Silakan verifikasi captcha terlebih dahulu (scroll ke bawah)')
      scrollToTop()
      return false
    }

    return true
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return

    setIsLoading(true)
    setError('')
    setShowErrorPopup(false)

    try {
      const response = await apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          rank: formData.rank,
          unit: formData.unit,
          securityQuestion1: formData.securityQuestion1,
          securityAnswer1: formData.securityAnswer1,
          securityQuestion2: formData.securityQuestion2,
          securityAnswer2: formData.securityAnswer2,
          securityQuestion3: formData.securityQuestion3,
          securityAnswer3: formData.securityAnswer3
        })
      })

      console.log('Registration response:', response);

      // Check if registration was successful
      // Success if: response.user exists OR message contains "berhasil"
      if (response.user || (response.message && response.message.toLowerCase().includes('berhasil'))) {
        console.log('✅ Registration successful!');
        setSuccess(true)
        setTimeout(() => {
          router.push('/login')
        }, 3000)
      } else {
        // Check if it's a specific field error
        if (response.field) {
          setErrorField(response.field)
          setShowErrorPopup(true)
        }
        setError(response.message || 'Terjadi kesalahan saat mendaftar')
        scrollToTop()
      }
    } catch (error: any) {
      // Handle API error response
      if (error.response) {
        try {
          const errorData = await error.response.json()
          if (errorData.field) {
            setErrorField(errorData.field)
            setShowErrorPopup(true)
          }
          setError(errorData.message || 'Terjadi kesalahan saat mendaftar')
        } catch {
          setError('Terjadi kesalahan saat mendaftar')
        }
      } else {
        setError('Terjadi kesalahan saat mendaftar')
      }
      console.error('Register error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-green-900 to-blue-900 relative overflow-hidden flex items-center justify-center">
        {/* Futuristic Animated Background */}
        <div className="absolute inset-0 opacity-30 -z-10">
          <div className="absolute top-32 left-20 w-96 h-96 bg-green-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
          <div className="absolute top-60 right-10 w-96 h-96 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-2000"></div>
          <div className="absolute -bottom-48 left-60 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-4000"></div>
        </div>
        
        {/* Cyberpunk Grid Pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.15)_1px,transparent_0)] bg-[size:40px_40px] opacity-20"></div>
        
        <div className="max-w-md w-full mx-4">
          <div className="backdrop-blur-lg bg-white/10 rounded-3xl shadow-2xl border border-white/20 p-8 text-center relative overflow-hidden">
            {/* Holographic Border Effect */}
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-green-400/20 via-transparent to-cyan-400/20 opacity-75"></div>
            <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-green-600 via-blue-600 to-cyan-600 opacity-20 blur-sm"></div>
            
            <div className="relative z-10">
              {/* Success Icon */}
              <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-r from-green-500 to-cyan-500 mb-6 shadow-2xl shadow-green-500/50 animate-bounce relative">
                <div className="absolute inset-0 rounded-full bg-gradient-to-r from-green-500 to-cyan-500 blur-md opacity-75"></div>
                <svg className="w-12 h-12 text-white relative" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              
              <h2 className="text-3xl font-bold bg-gradient-to-r from-white via-green-200 to-cyan-200 bg-clip-text text-transparent mb-4">
                Pendaftaran Berhasil!
              </h2>
              
              <p className="text-gray-300 mb-6 leading-relaxed">
                Akun Anda telah berhasil dibuat dengan keamanan tinggi. 
                <br />
                <span className="text-cyan-400 font-semibold">Anda akan dialihkan ke halaman login...</span>
              </p>
              
              {/* Loading Animation */}
              <div className="flex items-center justify-center space-x-2 mb-4">
                <div className="w-3 h-3 bg-green-400 rounded-full animate-bounce"></div>
                <div className="w-3 h-3 bg-cyan-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                <div className="w-3 h-3 bg-blue-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
              </div>
              
              {/* Countdown or Progress */}
              <div className="w-16 h-16 border-4 border-green-400/30 border-t-green-400 rounded-full animate-spin mx-auto"></div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-blue-900 relative overflow-hidden">
      {/* Futuristic Animated Background */}
      <div className="absolute inset-0 opacity-30 -z-10">
        <div className="absolute top-32 left-20 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
        <div className="absolute top-60 right-10 w-96 h-96 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-2000"></div>
        <div className="absolute -bottom-48 left-60 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-4000"></div>
      </div>
      
      {/* Cyberpunk Grid Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.15)_1px,transparent_0)] bg-[size:40px_40px] opacity-20"></div>
      
      {/* Glowing Lines */}
      <div className="absolute top-0 left-1/4 w-px h-full bg-gradient-to-b from-transparent via-purple-400 to-transparent opacity-50"></div>
      <div className="absolute top-0 right-1/3 w-px h-full bg-gradient-to-b from-transparent via-blue-400 to-transparent opacity-50"></div>
      
      <div className="container mx-auto px-4 py-12 relative z-10">
        <div className="max-w-4xl mx-auto">
          <div className="backdrop-blur-lg bg-white/10 rounded-3xl shadow-2xl border border-white/20 p-8 relative overflow-hidden">
            {/* Holographic Border Effect */}
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-purple-400/20 via-transparent to-cyan-400/20 opacity-75"></div>
            <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 opacity-20 blur-sm"></div>
            
            {/* Futuristic Header */}
            <div className="text-center mb-8 relative z-10">
              <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-r from-purple-500 to-cyan-500 mb-6 shadow-2xl shadow-purple-500/50 animate-pulse relative">
                <div className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-500 to-cyan-500 blur-md opacity-75"></div>
                <div className="relative w-20 h-20 rounded-full overflow-hidden border-2 border-white/30">
                  <Image 
                    src="/logo-tni-au.jpg" 
                    alt="Logo TNI AU" 
                    width={80}
                    height={80}
                    className="object-cover"
                  />
                </div>
              </div>
              
              <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-purple-200 to-cyan-200 bg-clip-text text-transparent mb-3">
                Daftar Akun Baru
              </h1>
              <p className="text-gray-300 text-lg mb-2">Bergabung dengan CYBER SECURITY AWARENESS</p>
              <p className="text-cyan-400 text-sm font-medium tracking-wider">&ldquo;DIRGANTARA CYBER SHIELD&rdquo;</p>
              
              {/* Futuristic Decorative Lines */}
              <div className="flex items-center justify-center mt-6 space-x-4">
                <div className="w-16 h-px bg-gradient-to-r from-transparent to-purple-400"></div>
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                <div className="w-16 h-px bg-gradient-to-l from-transparent to-cyan-400"></div>
              </div>
            </div>

            {/* Cyberpunk Security Notice */}
            <div className="backdrop-blur-sm bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-400/30 rounded-2xl p-6 mb-8 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-2xl"></div>
              <div className="relative z-10">
                <div className="flex items-center mb-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-400 to-purple-400 flex items-center justify-center mr-3">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <h3 className="font-bold text-cyan-300 text-xl">Keamanan Tinggi</h3>
                </div>
                <p className="text-gray-200 text-base leading-relaxed">
                  Untuk keamanan maksimal, sistem ini menggunakan validasi password yang kuat dan captcha verifikasi.
                </p>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="backdrop-blur-sm bg-red-500/20 border border-red-400/30 rounded-2xl p-4 mb-6 relative overflow-hidden">
                <div className="absolute inset-0 bg-red-500/10 rounded-2xl"></div>
                <div className="relative z-10 flex items-center">
                  <div className="w-6 h-6 rounded-full bg-red-400 flex items-center justify-center mr-3 animate-pulse">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                  <p className="text-red-200 font-medium">{error}</p>
                </div>
              </div>
            )}

            {/* Futuristic Register Form */}
            <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="group">
                  <label className="block text-purple-300 text-base font-semibold mb-3 flex items-center">
                    <span className="w-2 h-2 bg-purple-400 rounded-full mr-2 animate-pulse"></span>
                    Nama Lengkap *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full px-4 py-4 bg-gray-800/50 border border-purple-500/30 rounded-xl text-white placeholder-gray-300 focus:outline-none focus:border-purple-400 focus:bg-gray-800/70 transition-all duration-300 backdrop-blur-sm text-base"
                      placeholder="Masukkan nama lengkap"
                      required
                    />
                    <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                  </div>
                </div>

                <div className="group">
                  <label className="block text-purple-300 text-base font-semibold mb-3 flex items-center">
                    <span className="w-2 h-2 bg-cyan-400 rounded-full mr-2 animate-pulse"></span>
                    Email TNI AU *
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full px-4 py-4 bg-gray-800/50 border border-purple-500/30 rounded-xl text-white placeholder-gray-300 focus:outline-none focus:border-cyan-400 focus:bg-gray-800/70 transition-all duration-300 backdrop-blur-sm text-base"
                      placeholder="contoh@tni.au.mil.id"
                      required
                    />
                    <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-cyan-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                  </div>
                </div>

                <div className="group">
                  <label className="block text-purple-300 text-base font-semibold mb-3 flex items-center">
                    <span className="w-2 h-2 bg-yellow-400 rounded-full mr-2 animate-pulse"></span>
                    Pangkat
                  </label>
                  <div className="relative">
                    <select
                      name="rank"
                      value={formData.rank}
                      onChange={handleChange}
                      className="w-full px-4 py-4 bg-gray-800/50 border border-purple-500/30 rounded-xl text-white focus:outline-none focus:border-yellow-400 focus:bg-gray-800/70 transition-all duration-300 backdrop-blur-sm appearance-none text-base"
                    >
                      <option value="" className="bg-gray-800">Pilih Pangkat</option>
                      <option value="Prajurit Satu" className="bg-gray-800">Prajurit Satu</option>
                      <option value="Prajurit Dua" className="bg-gray-800">Prajurit Dua</option>
                      <option value="Kopral" className="bg-gray-800">Kopral</option>
                      <option value="Sersan" className="bg-gray-800">Sersan</option>
                      <option value="Letnan Dua" className="bg-gray-800">Letnan Dua</option>
                      <option value="Letnan Satu" className="bg-gray-800">Letnan Satu</option>
                      <option value="Kapten" className="bg-gray-800">Kapten</option>
                      <option value="Mayor" className="bg-gray-800">Mayor</option>
                      <option value="Letnan Kolonel" className="bg-gray-800">Letnan Kolonel</option>
                      <option value="Kolonel" className="bg-gray-800">Kolonel</option>
                      <option value="Marsekal Pertama" className="bg-gray-800">Marsekal Pertama (1 bintang)</option>
                      <option value="Marsekal Muda" className="bg-gray-800">Marsekal Muda (2 bintang)</option>
                      <option value="Marsekal Madya" className="bg-gray-800">Marsekal Madya (3 bintang)</option>
                      <option value="Marsekal" className="bg-gray-800">Marsekal (4 bintang)</option>
                    </select>
                    <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
                      <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                    <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-yellow-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                  </div>
                </div>

                <div className="group">
                  <label className="block text-purple-300 text-base font-semibold mb-3 flex items-center">
                    <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
                    Unit/Satuan
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      name="unit"
                      value={formData.unit}
                      onChange={handleChange}
                      className="w-full px-4 py-4 bg-gray-800/50 border border-purple-500/30 rounded-xl text-white placeholder-gray-300 focus:outline-none focus:border-green-400 focus:bg-gray-800/70 transition-all duration-300 backdrop-blur-sm text-base"
                      placeholder="Contoh: Squadron 14, Kodiklatau"
                    />
                    <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-green-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                  </div>
                </div>
              </div>

              {/* Security Questions Section */}
              <div className="mt-8">
                <div className="backdrop-blur-sm bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-2 border-yellow-400 rounded-2xl p-6 mb-6 animate-pulse">
                  <div className="flex items-center mb-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-yellow-400 to-orange-400 flex items-center justify-center mr-3 animate-bounce">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                    </div>
                    <h3 className="font-bold text-yellow-300 text-xl">Pertanyaan Keamanan (WAJIB DIISI) *</h3>
                  </div>
                  <p className="text-white font-semibold text-base leading-relaxed mb-2 bg-red-500/30 p-3 rounded-lg border border-red-400 flex items-center gap-2">
                    <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    PENTING: Anda HARUS mengisi 3 pertanyaan keamanan di bawah ini untuk melanjutkan registrasi!
                  </p>
                  <p className="text-gray-200 text-sm leading-relaxed mb-2">
                    Pilih 3 pertanyaan berbeda dan jawab dengan benar. Jawaban ini akan digunakan untuk pemulihan password jika lupa.
                  </p>
                  <p className="text-yellow-300 text-xs italic flex items-center gap-2">
                    <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                    Tips: Pilih pertanyaan yang mudah Anda ingat tapi sulit ditebak orang lain
                  </p>
                </div>

                {/* Question 1 */}
                <div className="grid md:grid-cols-2 gap-6 mb-6">
                  <div className="group">
                    <label className="block text-purple-300 text-base font-semibold mb-3 flex items-center">
                      <span className="w-2 h-2 bg-yellow-400 rounded-full mr-2 animate-pulse"></span>
                      Pertanyaan Keamanan 1 *
                      {formData.securityQuestion1 && <span className="ml-2 text-green-400">✓</span>}
                    </label>
                    <div className="relative">
                      <select
                        name="securityQuestion1"
                        value={formData.securityQuestion1}
                        onChange={handleChange}
                        className={`w-full px-4 py-4 bg-gray-800/50 border ${formData.securityQuestion1 ? 'border-green-500/50' : 'border-red-500/50'} rounded-xl text-white focus:outline-none focus:border-yellow-400 focus:bg-gray-800/70 transition-all duration-300 backdrop-blur-sm appearance-none text-base`}
                        required
                      >
                        <option value="" className="bg-gray-800">Pilih Pertanyaan 1</option>
                        {SECURITY_QUESTIONS.map((q, idx) => (
                          <option key={idx} value={q} className="bg-gray-800">{q}</option>
                        ))}
                      </select>
                      <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
                        <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  <div className="group">
                    <label className="block text-purple-300 text-base font-semibold mb-3 flex items-center">
                      <span className="w-2 h-2 bg-yellow-400 rounded-full mr-2 animate-pulse"></span>
                      Jawaban 1 *
                      {formData.securityAnswer1 && formData.securityAnswer1.length >= 2 && <span className="ml-2 text-green-400">✓</span>}
                    </label>
                    <input
                      type="text"
                      name="securityAnswer1"
                      value={formData.securityAnswer1}
                      onChange={handleChange}
                      className={`w-full px-4 py-4 bg-gray-800/50 border ${formData.securityAnswer1 && formData.securityAnswer1.length >= 2 ? 'border-green-500/50' : 'border-red-500/50'} rounded-xl text-white placeholder-gray-300 focus:outline-none focus:border-yellow-400 focus:bg-gray-800/70 transition-all duration-300 backdrop-blur-sm text-base`}
                      placeholder="Jawaban Anda (2-100 karakter)"
                      required
                    />
                  </div>
                </div>

                {/* Question 2 */}
                <div className="grid md:grid-cols-2 gap-6 mb-6">
                  <div className="group">
                    <label className="block text-purple-300 text-base font-semibold mb-3 flex items-center">
                      <span className="w-2 h-2 bg-orange-400 rounded-full mr-2 animate-pulse"></span>
                      Pertanyaan Keamanan 2 *
                      {formData.securityQuestion2 && <span className="ml-2 text-green-400">✓</span>}
                    </label>
                    <div className="relative">
                      <select
                        name="securityQuestion2"
                        value={formData.securityQuestion2}
                        onChange={handleChange}
                        className={`w-full px-4 py-4 bg-gray-800/50 border ${formData.securityQuestion2 ? 'border-green-500/50' : 'border-red-500/50'} rounded-xl text-white focus:outline-none focus:border-orange-400 focus:bg-gray-800/70 transition-all duration-300 backdrop-blur-sm appearance-none text-base`}
                        required
                      >
                        <option value="" className="bg-gray-800">Pilih Pertanyaan 2</option>
                        {SECURITY_QUESTIONS.map((q, idx) => (
                          <option key={idx} value={q} className="bg-gray-800">{q}</option>
                        ))}
                      </select>
                      <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
                        <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  <div className="group">
                    <label className="block text-purple-300 text-base font-semibold mb-3 flex items-center">
                      <span className="w-2 h-2 bg-orange-400 rounded-full mr-2 animate-pulse"></span>
                      Jawaban 2 *
                      {formData.securityAnswer2 && formData.securityAnswer2.length >= 2 && <span className="ml-2 text-green-400">✓</span>}
                    </label>
                    <input
                      type="text"
                      name="securityAnswer2"
                      value={formData.securityAnswer2}
                      onChange={handleChange}
                      className={`w-full px-4 py-4 bg-gray-800/50 border ${formData.securityAnswer2 && formData.securityAnswer2.length >= 2 ? 'border-green-500/50' : 'border-red-500/50'} rounded-xl text-white placeholder-gray-300 focus:outline-none focus:border-orange-400 focus:bg-gray-800/70 transition-all duration-300 backdrop-blur-sm text-base`}
                      placeholder="Jawaban Anda (2-100 karakter)"
                      required
                    />
                  </div>
                </div>

                {/* Question 3 */}
                <div className="grid md:grid-cols-2 gap-6 mb-6">
                  <div className="group">
                    <label className="block text-purple-300 text-base font-semibold mb-3 flex items-center">
                      <span className="w-2 h-2 bg-pink-400 rounded-full mr-2 animate-pulse"></span>
                      Pertanyaan Keamanan 3 *
                      {formData.securityQuestion3 && <span className="ml-2 text-green-400">✓</span>}
                    </label>
                    <div className="relative">
                      <select
                        name="securityQuestion3"
                        value={formData.securityQuestion3}
                        onChange={handleChange}
                        className={`w-full px-4 py-4 bg-gray-800/50 border ${formData.securityQuestion3 ? 'border-green-500/50' : 'border-red-500/50'} rounded-xl text-white focus:outline-none focus:border-pink-400 focus:bg-gray-800/70 transition-all duration-300 backdrop-blur-sm appearance-none text-base`}
                        required
                      >
                        <option value="" className="bg-gray-800">Pilih Pertanyaan 3</option>
                        {SECURITY_QUESTIONS.map((q, idx) => (
                          <option key={idx} value={q} className="bg-gray-800">{q}</option>
                        ))}
                      </select>
                      <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
                        <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  <div className="group">
                    <label className="block text-purple-300 text-base font-semibold mb-3 flex items-center">
                      <span className="w-2 h-2 bg-pink-400 rounded-full mr-2 animate-pulse"></span>
                      Jawaban 3 *
                      {formData.securityAnswer3 && formData.securityAnswer3.length >= 2 && <span className="ml-2 text-green-400">✓</span>}
                    </label>
                    <input
                      type="text"
                      name="securityAnswer3"
                      value={formData.securityAnswer3}
                      onChange={handleChange}
                      className={`w-full px-4 py-4 bg-gray-800/50 border ${formData.securityAnswer3 && formData.securityAnswer3.length >= 2 ? 'border-green-500/50' : 'border-red-500/50'} rounded-xl text-white placeholder-gray-300 focus:outline-none focus:border-pink-400 focus:bg-gray-800/70 transition-all duration-300 backdrop-blur-sm text-base`}
                      placeholder="Jawaban Anda (2-100 karakter)"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Futuristic Password Section */}
              <div className="space-y-6">
                <div className="group">
                  <label className="block text-purple-300 text-base font-semibold mb-3 flex items-center">
                    <span className="w-2 h-2 bg-red-400 rounded-full mr-2 animate-pulse"></span>
                    Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      className="w-full px-4 py-4 bg-gray-800/50 border border-purple-500/30 rounded-xl text-white placeholder-gray-300 focus:outline-none focus:border-red-400 focus:bg-gray-800/70 transition-all duration-300 backdrop-blur-sm pr-12 text-base"
                      placeholder="Buat password yang kuat"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-purple-400 transition-colors duration-300"
                    >
                      {showPassword ? (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                        </svg>
                      ) : (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      )}
                    </button>
                    <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-red-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                  </div>
                  
                  <div className="mt-3">
                    <PasswordStrength 
                      password={formData.password} 
                      onStrengthChange={handlePasswordStrengthChange}
                    />
                  </div>
                </div>

                <div className="group">
                  <label className="block text-purple-300 text-base font-semibold mb-3 flex items-center">
                    <span className="w-2 h-2 bg-orange-400 rounded-full mr-2 animate-pulse"></span>
                    Konfirmasi Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className={`w-full px-4 py-4 bg-gray-800/50 border rounded-xl text-white placeholder-gray-300 focus:outline-none transition-all duration-300 backdrop-blur-sm pr-12 text-base ${
                        formData.confirmPassword && formData.password !== formData.confirmPassword
                          ? 'border-red-500/50 focus:border-red-400 bg-red-900/20'
                          : formData.confirmPassword && formData.password === formData.confirmPassword
                            ? 'border-green-500/50 focus:border-green-400 bg-green-900/20'
                            : 'border-purple-500/30 focus:border-orange-400 focus:bg-gray-800/70'
                      }`}
                      placeholder="Ulangi password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-purple-400 transition-colors duration-300"
                    >
                      {showConfirmPassword ? (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                        </svg>
                      ) : (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      )}
                    </button>
                    <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-orange-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                  </div>
                  
                  {formData.confirmPassword && (
                    <div className={`text-base mt-3 p-3 rounded-lg flex items-center font-medium ${
                      formData.password === formData.confirmPassword 
                        ? 'text-green-200 bg-green-900/20 border border-green-500/30' 
                        : 'text-red-200 bg-red-900/20 border border-red-500/30'
                    }`}>
                      <span className="mr-2">
                        {formData.password === formData.confirmPassword ? (
                          <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        ) : (
                          <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        )}
                      </span>
                      {formData.password === formData.confirmPassword 
                        ? 'Password cocok!' 
                        : 'Password tidak cocok!'
                      }
                    </div>
                  )}
                </div>
              </div>

              {/* Futuristic Captcha Section */}
              <div className="backdrop-blur-sm bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border border-indigo-400/30 rounded-2xl p-6 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 rounded-2xl"></div>
                <div className="relative z-10">
                  <Captcha 
                    onVerify={setCaptchaVerified}
                    onReset={() => setCaptchaVerified(false)}
                  />
                </div>
              </div>

              {/* Futuristic Submit Button */}
              <div className="pt-4">
                <button
                  type="submit"
                  disabled={isLoading || !passwordValid || !captchaVerified}
                  className={`w-full py-4 rounded-2xl font-bold text-lg transition-all duration-500 relative overflow-hidden group ${
                    isLoading || !passwordValid || !captchaVerified
                      ? 'bg-gray-600/50 text-gray-400 cursor-not-allowed border border-gray-500/30'
                      : 'bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 text-white hover:from-purple-500 hover:via-blue-500 hover:to-cyan-500 transform hover:scale-105 shadow-2xl hover:shadow-purple-500/50 border border-purple-400/30'
                  }`}
                >
                  {/* Button Background Effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-400/20 via-blue-400/20 to-cyan-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  
                  {/* Button Content */}
                  <div className="relative z-10 flex items-center justify-center">
                    {isLoading ? (
                      <>
                        <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin mr-3"></div>
                        <span>Memproses...</span>
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        <span>Daftar Sekarang</span>
                        <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                        </svg>
                      </>
                    )}
                  </div>
                  
                  {/* Glowing Border Effect */}
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 opacity-0 group-hover:opacity-20 blur-sm transition-opacity duration-500"></div>
                </button>
              </div>
            </form>

            {/* Futuristic Login Link */}
            <div className="mt-8 text-center relative z-10">
              <div className="flex items-center justify-center mb-4">
                <div className="w-16 h-px bg-gradient-to-r from-transparent to-purple-400"></div>
                <div className="mx-4 w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                <div className="w-16 h-px bg-gradient-to-l from-transparent to-purple-400"></div>
              </div>
              
              <p className="text-gray-200 mb-3 text-base">
                Sudah punya akun?{' '}
                <Link href="/login" className="text-transparent bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text hover:from-purple-300 hover:to-cyan-300 font-bold transition-all duration-300 hover:scale-105 inline-block text-lg">
                  Masuk di sini
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Error Popup */}
      {showErrorPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="relative bg-gradient-to-br from-red-900/90 to-red-800/90 backdrop-blur-md rounded-2xl border border-red-500/30 p-8 max-w-md w-full mx-4 shadow-2xl shadow-red-500/20">
            {/* Modal Glow Effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-red-600/10 rounded-2xl"></div>
            
            <div className="relative z-10 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r from-red-500 to-red-600 mb-4 shadow-lg shadow-red-500/30">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              
              <h3 className="text-2xl font-bold text-white mb-2">Data Sudah Terdaftar</h3>
              <p className="text-red-100 mb-6 leading-relaxed">
                {errorField === 'name' && 'Nama yang Anda masukkan sudah terdaftar dalam sistem.'}
                {errorField === 'email' && 'Email yang Anda masukkan sudah terdaftar dalam sistem.'}
                {errorField === 'password' && 'Password yang Anda masukkan sudah digunakan oleh user lain.'}
                <br />
                <span className="text-red-300 font-semibold">Silakan gunakan data yang berbeda.</span>
              </p>
              
              <button
                onClick={() => {
                  setShowErrorPopup(false)
                  setErrorField('')
                  setError('')
                }}
                className="group relative bg-gradient-to-r from-red-500 to-red-600 text-white py-3 px-8 rounded-xl font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-red-500/30"
              >
                <span className="relative z-10">Tutup</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
