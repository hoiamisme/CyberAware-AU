// Type definitions for the application

export interface User {
  id: number
  name: string
  email: string
  role: string
  createdAt: string
  updatedAt: string
}

export interface Course {
  id: number
  title: string
  description: string
  createdAt: string
  updatedAt: string
}

export interface Lesson {
  id: number
  title: string
  content: string
  videoUrl?: string
  order: number
  courseId: number
  createdAt: string
  updatedAt: string
}

export interface Enrollment {
  id: number
  userId: number
  courseId: number
  progress: number
  status: string
  enrolledAt: string
  course?: Course
  user?: User
}

export interface AuthResponse {
  access_token: string
}

export interface LoginDto {
  email: string
  password: string
}

export interface RegisterDto {
  name: string
  email: string
  password: string
}

export interface CreateCourseDto {
  title: string
  description: string
}

export interface UpdateCourseDto {
  title?: string
  description?: string
}

export interface CreateLessonDto {
  courseId: number
  title: string
  content: string
  videoUrl?: string
  order?: number
}

export interface UpdateLessonDto {
  title?: string
  content?: string
  videoUrl?: string
  order?: number
}

export interface EnrollDto {
  courseId: number
}

export interface UpdateProgressDto {
  progress?: number
  status?: 'started' | 'in_progress' | 'completed'
}
