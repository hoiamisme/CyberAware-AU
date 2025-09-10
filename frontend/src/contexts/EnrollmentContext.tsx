// src/contexts/EnrollmentContext.tsx
import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import { useAuth } from './AuthContext'

interface Enrollment {
  id: number
  courseId: number
  progress: number
  status: string
  enrolledAt: string
  course: {
    id: number
    title: string
    description: string
    level: string
    duration: string
    chapters: any[]
    quizzes: any[]
    _count: {
      chapters: number
      quizzes: number
    }
  }
}

interface EnrollmentContextType {
  enrollments: Enrollment[]
  isLoading: boolean
  enrollToCourse: (courseId: number) => Promise<boolean>
  updateProgress: (enrollmentId: number, progress: number, status?: string) => Promise<void>
  refreshEnrollments: () => Promise<void>
  isEnrolled: (courseId: number) => boolean
  getEnrollmentByCourseId: (courseId: number) => Enrollment | undefined
}

const EnrollmentContext = createContext<EnrollmentContextType | undefined>(undefined)

export const useEnrollment = () => {
  const context = useContext(EnrollmentContext)
  if (context === undefined) {
    throw new Error('useEnrollment must be used within an EnrollmentProvider')
  }
  return context
}

interface EnrollmentProviderProps {
  children: ReactNode
}

export const EnrollmentProvider: React.FC<EnrollmentProviderProps> = ({ children }) => {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const { user, isAuthenticated } = useAuth()

  const getAuthHeaders = () => {
    const token = localStorage.getItem('cyber_token')
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  }

  const refreshEnrollments = useCallback(async () => {
    if (!isAuthenticated || !user) return

    setIsLoading(true)
    try {
      const response = await fetch('/api/enrollments', {
        headers: getAuthHeaders()
      })

      if (response.ok) {
        const data = await response.json()
        setEnrollments(data)
      } else {
        console.error('Failed to fetch enrollments')
      }
    } catch (error) {
      console.error('Error fetching enrollments:', error)
    } finally {
      setIsLoading(false)
    }
  }, [isAuthenticated, user])

  // Auto-refresh enrollments when user changes or authentication state changes
  useEffect(() => {
    if (isAuthenticated && user) {
      refreshEnrollments()
    } else {
      setEnrollments([])
    }
  }, [isAuthenticated, user?.id, user, refreshEnrollments])

  const enrollToCourse = async (courseId: number): Promise<boolean> => {
    if (!isAuthenticated || !user) return false

    setIsLoading(true)
    try {
      const response = await fetch('/api/enrollments', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ courseId })
      })

      if (response.ok) {
        const data = await response.json()
        setEnrollments(prev => [...prev, data.enrollment])
        return true
      } else {
        const error = await response.json()
        alert(error.message || 'Gagal mendaftar ke kursus')
        return false
      }
    } catch (error) {
      console.error('Error enrolling to course:', error)
      alert('Terjadi kesalahan saat mendaftar')
      return false
    } finally {
      setIsLoading(false)
    }
  }

  const updateProgress = async (enrollmentId: number, progress: number, status?: string) => {
    if (!isAuthenticated || !user) return

    try {
      const response = await fetch(`/api/enrollments/${enrollmentId}/progress`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ progress, status })
      })

      if (response.ok) {
        const data = await response.json()
        setEnrollments(prev => 
          prev.map(enrollment => 
            enrollment.id === enrollmentId 
              ? { ...enrollment, progress, status: status || enrollment.status }
              : enrollment
          )
        )
      } else {
        console.error('Failed to update progress')
      }
    } catch (error) {
      console.error('Error updating progress:', error)
    }
  }

  const isEnrolled = (courseId: number): boolean => {
    return enrollments.some(enrollment => enrollment.courseId === courseId)
  }

  const getEnrollmentByCourseId = (courseId: number): Enrollment | undefined => {
    return enrollments.find(enrollment => enrollment.courseId === courseId)
  }

  const value: EnrollmentContextType = {
    enrollments,
    isLoading,
    enrollToCourse,
    updateProgress,
    refreshEnrollments,
    isEnrolled,
    getEnrollmentByCourseId
  }

  return (
    <EnrollmentContext.Provider value={value}>
      {children}
    </EnrollmentContext.Provider>
  )
}
