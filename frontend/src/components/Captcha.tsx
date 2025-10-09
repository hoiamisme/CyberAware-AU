// src/components/Captcha.tsx
import React, { useState, useEffect, useCallback, useRef } from 'react'

interface CaptchaProps {
  onVerify: (isValid: boolean) => void
  onReset?: () => void
  theme?: 'default' | 'dark' // Add theme support
}

export default function Captcha({ onVerify, onReset, theme = 'default' }: CaptchaProps) {
  const [captchaText, setCaptchaText] = useState('')
  const [userInput, setUserInput] = useState('')
  const [isVerified, setIsVerified] = useState(false)
  const [attempts, setAttempts] = useState(0)
  
  // Use ref to avoid re-creating generateCaptcha on every render
  const onVerifyRef = useRef(onVerify)
  
  // Update ref when onVerify changes
  useEffect(() => {
    onVerifyRef.current = onVerify
  }, [onVerify])

  const generateCaptcha = useCallback(() => {
    // Menggunakan karakter yang mudah dibedakan
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    let result = ''
    for (let i = 0; i < 5; i++) { // 5 karakter
      result += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    setCaptchaText(result)
    setUserInput('')
    setIsVerified(false)
    onVerifyRef.current(false)
    console.log('🎯 Generated captcha:', result) // Debug log
  }, []) // ✅ Remove onVerify from dependencies

  useEffect(() => {
    generateCaptcha()
  }, [generateCaptcha])

  // Auto-verify ketika user mengetik
  useEffect(() => {
    if (userInput.length === captchaText.length && userInput.length > 0) {
      const isValid = userInput.toUpperCase() === captchaText.toUpperCase()
      console.log('🔍 Checking captcha:', {
        userInput: userInput.toUpperCase(),
        captchaText: captchaText.toUpperCase(),
        isValid
      })
      
      setIsVerified(isValid)
      onVerifyRef.current(isValid)
      
      if (!isValid) {
        setAttempts(prev => prev + 1)
        // Generate captcha baru setelah 3 attempts gagal
        if (attempts >= 2) {
          console.log('⚠️ Too many failed attempts, generating new captcha...')
          setTimeout(() => {
            generateCaptcha()
            setAttempts(0)
          }, 1500)
        }
      } else {
        console.log('✅ Captcha verified successfully!')
      }
    } else {
      // Only set to false if not yet fully typed
      if (userInput.length < captchaText.length) {
        setIsVerified(false)
        onVerifyRef.current(false)
      }
    }
  }, [userInput, captchaText, attempts, generateCaptcha])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Don't allow input change if already verified
    if (isVerified) {
      console.log('⚠️ Captcha already verified, ignoring input change')
      return
    }
    
    const value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '') // Hanya huruf dan angka
    setUserInput(value)
  }

  const handleRefresh = () => {
    console.log('🔄 Refreshing captcha...')
    generateCaptcha()
    setAttempts(0)
  }

  // Theme-based styles
  const isDark = theme === 'dark'
  const labelClass = isDark ? 'text-purple-300' : 'text-gray-700'
  const inputBgClass = isDark ? 'bg-gray-800/50 border-purple-500/30 text-white placeholder-gray-300' : 'bg-white border-gray-300'
  const inputFocusClass = isDark ? 'focus:border-cyan-400 focus:bg-gray-800/70' : 'focus:border-blue-500'
  const helpBgClass = isDark ? 'bg-purple-900/30 border-purple-500/30 text-purple-200' : 'bg-blue-50 border-blue-200 text-blue-700'

  return (
    <div className="space-y-4">
      <label className={`block text-sm font-medium ${labelClass}`}>
        Verifikasi Keamanan (Captcha) *
      </label>
      
      {/* Captcha Display */}
      <div className="flex items-center space-x-4">
        <div className="bg-gradient-to-r from-blue-100 to-indigo-200 border-2 border-blue-300 rounded-lg p-4 select-none relative overflow-hidden">
          {/* Background noise untuk security */}
          <div className="absolute inset-0 opacity-10">
            <div className="w-full h-full bg-blue-300 transform rotate-12"></div>
            <div className="absolute top-2 left-2 w-8 h-8 bg-blue-400 rounded-full"></div>
            <div className="absolute bottom-2 right-2 w-6 h-6 bg-indigo-400 rounded-full"></div>
          </div>
          
          <div 
            className="relative text-3xl font-bold text-blue-800 tracking-wider transform -rotate-2 z-10"
            style={{
              fontFamily: 'monospace',
              textShadow: '2px 2px 4px rgba(0,0,0,0.3)',
              letterSpacing: '8px'
            }}
          >
            {captchaText}
          </div>
        </div>
        
        <button
          type="button"
          onClick={handleRefresh}
          disabled={isVerified} // Don't allow refresh if verified
          className={`${isDark ? 'bg-purple-600 hover:bg-purple-700' : 'bg-gray-500 hover:bg-gray-600'} text-white p-3 rounded-lg transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed`}
          title="Generate captcha baru"
        >
          🔄
        </button>
      </div>

      {/* Input Field */}
      <div className="space-y-3">
        <input
          type="text"
          value={userInput}
          onChange={handleInputChange}
          disabled={isVerified} // Lock input when verified
          className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-2 focus:ring-blue-500 transition-all duration-300 text-center text-xl font-mono tracking-widest ${inputBgClass} ${inputFocusClass} ${
            isVerified 
              ? 'border-green-500 bg-green-50 text-green-800 cursor-not-allowed' 
              : userInput && userInput.length === captchaText.length && !isVerified
                ? 'border-red-500 bg-red-50 text-red-800' 
                : ''
          }`}
          placeholder="Ketik kode di atas..."
          maxLength={5}
          autoComplete="off"
          spellCheck={false}
        />

        {/* Status Messages */}
        <div className="text-center">
          {!userInput && !isVerified && (
            <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              💡 Ketik {captchaText.length} karakter kode di atas
            </div>
          )}
          
          {userInput && userInput.length < captchaText.length && !isVerified && (
            <div className="text-sm text-blue-600">
              ⏳ Masukkan {captchaText.length - userInput.length} karakter lagi...
            </div>
          )}
          
          {userInput && userInput.length === captchaText.length && (
            <div className={`text-sm font-semibold ${isVerified ? 'text-green-600' : 'text-red-600'}`}>
              {isVerified 
                ? '✅ Captcha berhasil diverifikasi!' 
                : '❌ Kode tidak sesuai. Silakan coba lagi.'
              }
            </div>
          )}

          {attempts >= 2 && !isVerified && (
            <div className="text-sm text-orange-600 mt-2">
              🔄 Captcha akan diganti otomatis karena terlalu banyak percobaan gagal...
            </div>
          )}
        </div>
      </div>

      {/* Help Text */}
      <div className={`border rounded-lg p-3 ${helpBgClass}`}>
        <div className="text-xs">
          <strong>Tips:</strong> Ketik persis seperti yang terlihat. Huruf besar/kecil tidak berpengaruh.
          {!isVerified && ' Jika sulit dibaca, klik tombol 🔄 untuk captcha baru.'}
        </div>
      </div>
    </div>
  )
}
