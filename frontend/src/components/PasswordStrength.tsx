// src/components/PasswordStrength.tsx
import React from 'react'

interface PasswordStrengthProps {
  password: string
  onStrengthChange: (strength: number, isValid: boolean) => void
}

export default function PasswordStrength({ password, onStrengthChange }: PasswordStrengthProps) {
  const checkPasswordStrength = (password: string) => {
    let strength = 0
    const requirements = {
      length: password.length >= 8,
      lowercase: /[a-z]/.test(password),
      uppercase: /[A-Z]/.test(password),
      number: /[0-9]/.test(password),
      symbol: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    }

    // Calculate strength
    if (requirements.length) strength += 1
    if (requirements.lowercase) strength += 1
    if (requirements.uppercase) strength += 1
    if (requirements.number) strength += 1
    if (requirements.symbol) strength += 1

    const isValid = Object.values(requirements).every(req => req)
    
    return { strength, requirements, isValid }
  }

  const { strength, requirements, isValid } = checkPasswordStrength(password)

  // Use useEffect at component level
  React.useEffect(() => {
    onStrengthChange(strength, isValid)
  }, [strength, isValid, onStrengthChange])

  const getStrengthColor = (strength: number) => {
    if (strength <= 2) return 'bg-red-500'
    if (strength <= 3) return 'bg-yellow-500'
    if (strength <= 4) return 'bg-blue-500'
    return 'bg-green-500'
  }

  const getStrengthText = (strength: number) => {
    if (strength <= 2) return 'Lemah'
    if (strength <= 3) return 'Sedang'
    if (strength <= 4) return 'Kuat'
    return 'Sangat Kuat'
  }

  if (!password) return null

  return (
    <div className="mt-3 space-y-3">
      {/* Strength Bar */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">Kekuatan Password</span>
          <span className={`text-sm font-bold ${
            strength <= 2 ? 'text-red-600' :
            strength <= 3 ? 'text-yellow-600' :
            strength <= 4 ? 'text-blue-600' : 'text-green-600'
          }`}>
            {getStrengthText(strength)}
          </span>
        </div>
        
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className={`h-2 rounded-full transition-all duration-300 ${getStrengthColor(strength)}`}
            style={{ width: `${(strength / 5) * 100}%` }}
          ></div>
        </div>
      </div>

      {/* Requirements Checklist */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <p className="text-sm font-medium text-gray-700 mb-3">Persyaratan Password:</p>
        <div className="grid grid-cols-1 gap-2 text-sm">
          <div className={`flex items-center space-x-2 ${requirements.length ? 'text-green-600' : 'text-gray-500'}`}>
            <span>{requirements.length ? '✅' : '⭕'}</span>
            <span>Minimal 8 karakter</span>
          </div>
          
          <div className={`flex items-center space-x-2 ${requirements.lowercase ? 'text-green-600' : 'text-gray-500'}`}>
            <span>{requirements.lowercase ? '✅' : '⭕'}</span>
            <span>Huruf kecil (a-z)</span>
          </div>
          
          <div className={`flex items-center space-x-2 ${requirements.uppercase ? 'text-green-600' : 'text-gray-500'}`}>
            <span>{requirements.uppercase ? '✅' : '⭕'}</span>
            <span>Huruf besar (A-Z)</span>
          </div>
          
          <div className={`flex items-center space-x-2 ${requirements.number ? 'text-green-600' : 'text-gray-500'}`}>
            <span>{requirements.number ? '✅' : '⭕'}</span>
            <span>Angka (0-9)</span>
          </div>
          
          <div className={`flex items-center space-x-2 ${requirements.symbol ? 'text-green-600' : 'text-gray-500'}`}>
            <span>{requirements.symbol ? '✅' : '⭕'}</span>
            <span>Simbol khusus (!@#$%^&*)</span>
          </div>
        </div>
      </div>

      {/* Validation Status */}
      {password.length > 0 && (
        <div className={`text-sm font-medium ${isValid ? 'text-green-600' : 'text-red-600'}`}>
          {isValid 
            ? '✅ Password memenuhi semua persyaratan keamanan!'
            : '❌ Password belum memenuhi persyaratan keamanan.'
          }
        </div>
      )}
    </div>
  )
}
