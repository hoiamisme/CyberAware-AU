// src/contexts/AuthContext.tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { useRouter } from 'next/router'
import { getToken, removeToken } from '../lib/api'

interface User {
  id: number
  name: string
  email: string
  role: string
  rank?: string
  unit?: string
}

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (userData: User, token: string) => void
  logout: () => void
  checkAuth: () => Promise<void>
  cleanCorruptedTokens: () => boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  const isAuthenticated = !!user

  const login = (userData: User, token: string) => {
    localStorage.setItem('cyber_token', token)
    localStorage.setItem('user', JSON.stringify(userData))
    setUser(userData)
  }

  const logout = () => {
    removeToken()
    localStorage.removeItem('user')
    setUser(null)
    router.push('/login')
  }

  // Validate token format
  const isValidTokenFormat = (token: string | null): boolean => {
    if (!token) return false
    
    // Allow demo tokens
    const isDemoToken = token === 'demo-admin-token-12345' || token === 'demo-user-token-12345'
    if (isDemoToken) return true
    
    // Regular JWT should have 3 parts
    const parts = token.split('.')
    return parts.length === 3
  }

  // Clean corrupted tokens
  const cleanCorruptedTokens = () => {
    const token = getToken()
    if (token && !isValidTokenFormat(token)) {
      console.log('Removing corrupted token')
      removeToken()
      localStorage.removeItem('user')
      setUser(null)
      return true
    }
    return false
  }

  const checkAuth = async () => {
    setIsLoading(true)
    
    // First check if token format is valid
    if (cleanCorruptedTokens()) {
      setIsLoading(false)
      return
    }
    
    try {
      const token = getToken()
      const storedUser = localStorage.getItem('user')
      
      if (token && storedUser) {
        // Verify token is still valid by calling profile API
        const response = await fetch('/api/user/profile', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
        
        if (response.ok) {
          const userData = await response.json()
          setUser(userData)
        } else if (response.status === 401) {
          // Only logout if token is actually invalid/expired (401)
          console.log('Token expired or invalid, logging out')
          logout()
        } else {
          // For other errors (500, etc), keep user logged in but try to get from localStorage
          console.warn('Profile API error:', response.status, 'keeping user session')
          try {
            const storedUserStr = localStorage.getItem('user')
            if (storedUserStr) {
              const storedUser = JSON.parse(storedUserStr)
              setUser(storedUser)
            }
          } catch (e) {
            console.error('Error parsing stored user:', e)
            setUser(null)
          }
        }
      } else {
        setUser(null)
      }
    } catch (error) {
      console.error('Auth check failed:', error)
      setUser(null)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    checkAuth()
  }, [])

  const value: AuthContextType = {
    user,
    isAuthenticated,
    isLoading,
    login,
    logout,
    checkAuth,
    cleanCorruptedTokens
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
