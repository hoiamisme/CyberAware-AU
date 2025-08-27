// src/lib/client.ts
import { apiFetch } from './api'
import type { Course, User } from './types'

export const apiClient = {
  // Auth endpoints
  async login(credentials: { email: string; password: string }) {
    return apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    })
  },

  async register(userData: { name: string; email: string; password: string }) {
    return apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    })
  },

  async getProfile(): Promise<User> {
    return apiFetch('/auth/profile')
  },

  // Course endpoints
  async getCourses(): Promise<Course[]> {
    return apiFetch('/courses')
  },

  async getCourse(id: number): Promise<Course> {
    return apiFetch(`/courses/${id}`)
  },

  async createCourse(courseData: { title: string; description: string }) {
    return apiFetch('/courses', {
      method: 'POST',
      body: JSON.stringify(courseData)
    })
  },

  // Enrollment endpoints
  async enrollCourse(data: { courseId: number }) {
    return apiFetch('/enrollments', {
      method: 'POST',
      body: JSON.stringify(data)
    })
  },

  async getMyCourses() {
    return apiFetch('/enrollments/my-courses')
  }
}
