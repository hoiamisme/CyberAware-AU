// src/components/Captcha.tsx
import React, { useState, useEffect, useCallback } from 'react'

interface CaptchaProps {
  onVerify: (isValid: boolean) => void
  onReset?: () => void
}

export default function Captcha({ onVerify, onReset }: CaptchaProps) {
  const [captchaText, setCaptchaText] = useState('')
  const [userInput, setUserInput] = useState('')
  const [isVerified, setIsVerified] = useState(false)
  const [attempts, setAttempts] = useState(0)

  const generateCaptcha = useCallback(() => {
    // Menggunakan karakter yang mudah dibedakan
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    let result = ''
    for (let i = 0; i < 5; i++) { // Mengurangi menjadi 5 karakter
      result += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    setCaptchaText(result)
    setUserInput('')
    setIsVerified(false)
    onVerify(false)
    console.log('Generated captcha:', result) // Debug log
  }, [onVerify])

  useEffect(() => {
    generateCaptcha()
  }, [generateCaptcha])

  // Auto-verify ketika user mengetik
  useEffect(() => {
    if (userInput.length === captchaText.length && userInput.length > 0) {
      const isValid = userInput.toUpperCase() === captchaText.toUpperCase()
      setIsVerified(isValid)
      onVerify(isValid)
      
      if (!isValid) {
        setAttempts(prev => prev + 1)
        // Generate captcha baru setelah 3 attempts gagal
        if (attempts >= 2) {
          setTimeout(() => {
            generateCaptcha()
            setAttempts(0)
          }, 1500)
        }
      }
    } else {
      setIsVerified(false)
      onVerify(false)
    }
  }, [userInput, captchaText, onVerify, attempts, generateCaptcha])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '') // Hanya huruf dan angka
    setUserInput(value)
  }

  const handleRefresh = () => {
    generateCaptcha()
    setAttempts(0)
  }

  return (
    <div className="space-y-4">
      <label className="block text-sm font-medium text-gray-700">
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
          className="bg-gray-500 text-white p-3 rounded-lg hover:bg-gray-600 transition-all duration-300 transform hover:scale-105"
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
          className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300 text-center text-xl font-mono tracking-widest ${
            isVerified 
              ? 'border-green-500 bg-green-50 text-green-800' 
              : userInput && userInput.length === captchaText.length && !isVerified
                ? 'border-red-500 bg-red-50 text-red-800' 
                : 'border-gray-300 bg-white'
          }`}
          placeholder="Ketik kode di atas..."
          maxLength={5}
          autoComplete="off"
          spellCheck={false}
        />

        {/* Status Messages */}
        <div className="text-center">
          {!userInput && (
            <div className="text-sm text-gray-500">
              💡 Ketik {captchaText.length} karakter kode di atas
            </div>
          )}
          
          {userInput && userInput.length < captchaText.length && (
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
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
        <div className="text-xs text-blue-700">
          <strong>Tips:</strong> Ketik persis seperti yang terlihat. Huruf besar/kecil tidak berpengaruh.
          Jika sulit dibaca, klik tombol 🔄 untuk captcha baru.
        </div>
      </div>
    </div>
  )
}
