// src/pages/reset-password.tsx
import React, { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/router'
import Captcha from '../components/Captcha'
import { apiFetch } from '../lib/api'

type Step = 'email' | 'questions' | 'newPassword' | 'success'

interface SecurityQuestion {
  question: string
  answer: string
}

export default function ResetPassword() {
  const [step, setStep] = useState<Step>('email')
  const [email, setEmail] = useState('')
  const [securityQuestions, setSecurityQuestions] = useState<string[]>([])
  const [answers, setAnswers] = useState<string[]>(['', '', ''])
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [captchaVerified, setCaptchaVerified] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [verificationToken, setVerificationToken] = useState('')
  
  const router = useRouter()

  // Step 1: Verify email and get security questions
  const handleVerifyEmail = async (e: React.FormEvent) => {
    e.preventDefault()
    
    console.log('🔍 Starting email verification...')
    console.log('Email:', email)
    console.log('Captcha verified:', captchaVerified)
    
    if (!email.trim()) {
      setError('Email harus diisi')
      return
    }

    if (!captchaVerified) {
      setError('Silakan verifikasi captcha terlebih dahulu')
      return
    }

    setIsLoading(true)
    setError('')

    try {
      console.log('📤 Sending request to verify-email API...')
      const response = await apiFetch('/auth/reset-password/verify-email', {
        method: 'POST',
        body: JSON.stringify({ email })
      })

      console.log('📥 Response from verify-email API:', response)

      if (response.success) {
        console.log('✅ Email verified! Questions:', response.questions)
        setSecurityQuestions(response.questions)
        setStep('questions')
      } else {
        console.log('❌ Verification failed:', response.message)
        setError(response.message || 'Email tidak ditemukan')
      }
    } catch (error: any) {
      console.error('💥 Verify email error:', error)
      console.error('Error details:', {
        message: error.message,
        stack: error.stack,
        response: error.response
      })
      setError(error.message || 'Terjadi kesalahan. Silakan coba lagi.')
    } finally {
      setIsLoading(false)
    }
  }

  // Step 2: Verify security answers
  const handleVerifyAnswers = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (answers.some(a => !a.trim())) {
      setError('Semua jawaban harus diisi')
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const response = await apiFetch('/auth/reset-password/verify-answers', {
        method: 'POST',
        body: JSON.stringify({ 
          email, 
          answers: answers.map(a => a.trim().toLowerCase())
        })
      })

      if (response.success) {
        setVerificationToken(response.token)
        setStep('newPassword')
      } else {
        setError(response.message || 'Jawaban tidak sesuai. Silakan coba lagi.')
      }
    } catch (error: any) {
      setError('Jawaban tidak sesuai atau terjadi kesalahan.')
      console.error('Verify answers error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  // Step 3: Set new password
  const handleSetNewPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!newPassword || newPassword.length < 8) {
      setError('Password minimal 8 karakter')
      return
    }

    if (newPassword !== confirmPassword) {
      setError('Password dan konfirmasi password tidak sama')
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const response = await apiFetch('/auth/reset-password/set-new-password', {
        method: 'POST',
        body: JSON.stringify({ 
          email, 
          newPassword,
          token: verificationToken
        })
      })

      if (response.success) {
        setStep('success')
      } else {
        setError(response.message || 'Gagal mengubah password')
      }
    } catch (error: any) {
      setError('Terjadi kesalahan. Silakan coba lagi.')
      console.error('Set password error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  // Render Success Screen
  if (step === 'success') {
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
                <svg className="relative w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              
              <h2 className="text-3xl font-bold bg-gradient-to-r from-white via-green-200 to-cyan-200 bg-clip-text text-transparent mb-4">
                Password Berhasil Diubah!
              </h2>
              
              <p className="text-gray-300 mb-6 leading-relaxed">
                Password Anda telah berhasil diubah dengan keamanan tinggi.
                <br />
                <span className="text-cyan-400 font-semibold">Silakan login dengan password baru Anda</span>
              </p>
              
              <Link 
                href="/login"
                className="inline-block bg-gradient-to-r from-green-500 to-cyan-500 text-white font-bold py-3 px-8 rounded-xl hover:from-green-600 hover:to-cyan-600 transition-all duration-300 shadow-lg shadow-green-500/50"
              >
                Login Sekarang
              </Link>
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
      
      <div className="container mx-auto px-4 py-12 relative z-10">
        <div className="max-w-2xl mx-auto">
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
                Reset Password
              </h1>
              <p className="text-gray-300 text-lg mb-2">Pemulihan Akses Anda</p>
              <p className="text-cyan-400 text-sm font-medium tracking-wider">&ldquo;SECURE AUTHENTICATION&rdquo;</p>
              
              {/* Progress Indicator */}
              <div className="flex items-center justify-center mt-6 space-x-4">
                <div className={`w-3 h-3 rounded-full ${step === 'email' ? 'bg-cyan-400 animate-pulse' : 'bg-gray-500'}`}></div>
                <div className={`w-3 h-3 rounded-full ${step === 'questions' ? 'bg-cyan-400 animate-pulse' : 'bg-gray-500'}`}></div>
                <div className={`w-3 h-3 rounded-full ${step === 'newPassword' ? 'bg-cyan-400 animate-pulse' : 'bg-gray-500'}`}></div>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="backdrop-blur-sm bg-red-500/20 border border-red-400/30 rounded-2xl p-4 mb-6 relative overflow-hidden">
                <div className="absolute inset-0 bg-red-500/10 rounded-2xl"></div>
                <div className="relative z-10 flex items-center">
                  <div className="w-6 h-6 rounded-full bg-red-400 flex items-center justify-center mr-3 animate-pulse">
                    <span className="text-white text-xs">⚠️</span>
                  </div>
                  <p className="text-red-200 font-medium">{error}</p>
                </div>
              </div>
            )}

            {/* Step 1: Email Verification */}
            {step === 'email' && (
              <form onSubmit={handleVerifyEmail} className="space-y-6 relative z-10">
                <div className="backdrop-blur-sm bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-400/30 rounded-2xl p-6 mb-6">
                  <div className="flex items-center mb-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-400 to-purple-400 flex items-center justify-center mr-3">
                      <span className="text-white text-lg">📧</span>
                    </div>
                    <h3 className="font-bold text-cyan-300 text-xl">Verifikasi Email</h3>
                  </div>
                  <p className="text-gray-200 text-sm leading-relaxed">
                    Masukkan email yang terdaftar untuk memulai proses pemulihan password.
                  </p>
                </div>

                <div className="group">
                  <label className="block text-purple-300 text-base font-semibold mb-3 flex items-center">
                    <span className="w-2 h-2 bg-cyan-400 rounded-full mr-2 animate-pulse"></span>
                    Email TNI AU *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-4 bg-gray-800/50 border border-purple-500/30 rounded-xl text-white placeholder-gray-300 focus:outline-none focus:border-cyan-400 focus:bg-gray-800/70 transition-all duration-300 backdrop-blur-sm text-base"
                    placeholder="contoh@tni.au.mil.id"
                    required
                  />
                </div>

                <div className="mb-6">
                  <Captcha 
                    onVerify={(verified) => {
                      console.log('🎯 Captcha verification status changed:', verified)
                      setCaptchaVerified(verified)
                    }} 
                    theme="dark"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading || !captchaVerified}
                  className="w-full bg-gradient-to-r from-purple-500 to-cyan-500 text-white font-bold py-4 px-6 rounded-xl hover:from-purple-600 hover:to-cyan-600 focus:outline-none focus:ring-4 focus:ring-purple-400/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-purple-500/50 relative overflow-hidden"
                >
                  <span className="relative z-10">
                    {isLoading ? 'Memverifikasi...' : 'Verifikasi Email'}
                  </span>
                </button>

                <div className="text-center mt-6">
                  <Link href="/login" className="text-cyan-400 hover:text-cyan-300 transition-colors duration-300">
                    ← Kembali ke Login
                  </Link>
                </div>
              </form>
            )}

            {/* Step 2: Security Questions */}
            {step === 'questions' && (
              <form onSubmit={handleVerifyAnswers} className="space-y-6 relative z-10">
                <div className="backdrop-blur-sm bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-400/30 rounded-2xl p-6 mb-6">
                  <div className="flex items-center mb-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-yellow-400 to-orange-400 flex items-center justify-center mr-3">
                      <span className="text-white text-lg">🔐</span>
                    </div>
                    <h3 className="font-bold text-yellow-300 text-xl">Jawab Pertanyaan Keamanan</h3>
                  </div>
                  <p className="text-gray-200 text-sm leading-relaxed">
                    Jawab 3 pertanyaan keamanan yang Anda pilih saat registrasi.
                  </p>
                </div>

                {securityQuestions.map((question, index) => (
                  <div key={index} className="group">
                    <label className="block text-purple-300 text-base font-semibold mb-3 flex items-center">
                      <span className="w-2 h-2 bg-yellow-400 rounded-full mr-2 animate-pulse"></span>
                      Pertanyaan {index + 1}
                    </label>
                    <div className="bg-gray-800/30 border border-gray-600/50 rounded-xl p-4 mb-3">
                      <p className="text-gray-200 text-sm italic">{question}</p>
                    </div>
                    <input
                      type="text"
                      value={answers[index]}
                      onChange={(e) => {
                        const newAnswers = [...answers]
                        newAnswers[index] = e.target.value
                        setAnswers(newAnswers)
                      }}
                      className="w-full px-4 py-4 bg-gray-800/50 border border-purple-500/30 rounded-xl text-white placeholder-gray-300 focus:outline-none focus:border-yellow-400 focus:bg-gray-800/70 transition-all duration-300 backdrop-blur-sm text-base"
                      placeholder="Jawaban Anda"
                      required
                    />
                  </div>
                ))}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-bold py-4 px-6 rounded-xl hover:from-yellow-600 hover:to-orange-600 focus:outline-none focus:ring-4 focus:ring-yellow-400/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-yellow-500/50"
                >
                  {isLoading ? 'Memverifikasi...' : 'Verifikasi Jawaban'}
                </button>
              </form>
            )}

            {/* Step 3: New Password */}
            {step === 'newPassword' && (
              <form onSubmit={handleSetNewPassword} className="space-y-6 relative z-10">
                <div className="backdrop-blur-sm bg-gradient-to-r from-green-500/20 to-cyan-500/20 border border-green-400/30 rounded-2xl p-6 mb-6">
                  <div className="flex items-center mb-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-green-400 to-cyan-400 flex items-center justify-center mr-3">
                      <span className="text-white text-lg">🔑</span>
                    </div>
                    <h3 className="font-bold text-green-300 text-xl">Buat Password Baru</h3>
                  </div>
                  <p className="text-gray-200 text-sm leading-relaxed">
                    Masukkan password baru yang kuat dan mudah Anda ingat.
                  </p>
                </div>

                <div className="group">
                  <label className="block text-purple-300 text-base font-semibold mb-3 flex items-center">
                    <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
                    Password Baru *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-4 py-4 bg-gray-800/50 border border-purple-500/30 rounded-xl text-white placeholder-gray-300 focus:outline-none focus:border-green-400 focus:bg-gray-800/70 transition-all duration-300 backdrop-blur-sm pr-12 text-base"
                      placeholder="Minimal 8 karakter"
                      required
                      minLength={8}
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
                  </div>
                </div>

                <div className="group">
                  <label className="block text-purple-300 text-base font-semibold mb-3 flex items-center">
                    <span className="w-2 h-2 bg-cyan-400 rounded-full mr-2 animate-pulse"></span>
                    Konfirmasi Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-4 py-4 bg-gray-800/50 border border-purple-500/30 rounded-xl text-white placeholder-gray-300 focus:outline-none focus:border-cyan-400 focus:bg-gray-800/70 transition-all duration-300 backdrop-blur-sm pr-12 text-base"
                      placeholder="Ulangi password baru"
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
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-green-500 to-cyan-500 text-white font-bold py-4 px-6 rounded-xl hover:from-green-600 hover:to-cyan-600 focus:outline-none focus:ring-4 focus:ring-green-400/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-green-500/50"
                >
                  {isLoading ? 'Mengubah Password...' : 'Ubah Password'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
