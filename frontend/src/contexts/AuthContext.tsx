// src/contexts/AuthContext.tsx
import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import { useRouter } from 'next/router'
import { getValidToken, setToken, clearAllTokens, isValidTokenFormat, cleanupInvalidTokens } from '../utils/tokenUtils'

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
  refreshUser: () => Promise<void>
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
    setToken(token)
    localStorage.setItem('user', JSON.stringify(userData))
    setUser(userData)
  }

  const logout = useCallback(() => {
    clearAllTokens()
    setUser(null)
    router.push('/login')
  }, [router])

  // Clean corrupted tokens
  const cleanCorruptedTokens = () => {
    return cleanupInvalidTokens()
  }

  const checkAuth = useCallback(async () => {
    setIsLoading(true)
    
    // First check if token format is valid
    if (cleanCorruptedTokens()) {
      setIsLoading(false)
      return
    }
    
    try {
      const token = getValidToken()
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
  }, [logout])

  const refreshUser = async () => {
    try {
      const token = getValidToken()
      if (token) {
        console.log('Refreshing user data from database...')
        const response = await fetch('/api/user/profile', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
        
        if (response.ok) {
          const userData = await response.json()
          console.log('Fresh user data from database:', userData)
          setUser(userData)
          // Update localStorage with fresh data
          localStorage.setItem('user', JSON.stringify(userData))
          console.log('User data updated in context and localStorage')
        } else {
          console.error('Failed to refresh user data:', response.status)
        }
      }
    } catch (error) {
      console.error('Refresh user failed:', error)
    }
  }

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  const value: AuthContextType = {
    user,
    isAuthenticated,
    isLoading,
    login,
    logout,
    checkAuth,
    refreshUser,
    cleanCorruptedTokens
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
