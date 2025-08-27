// src/lib/urlCrypto.ts - URL Encryption System
import CryptoJS from 'crypto-js'

// Secret key untuk encryption (dalam production, simpan di env)
const SECRET_KEY = 'TNI-AU-CYBER-AWARE-2025-SECURE-KEY'

// Base64 custom alphabet untuk extra obfuscation
const CUSTOM_ALPHABET = 'ZYXWVUTSRQPONMLKJIHGFEDCBAzyxwvutsrqponmlkjihgfedcba9876543210'
const STANDARD_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'

function customBase64Encode(str: string): string {
  const standard = btoa(str)
  let result = ''
  for (let char of standard) {
    const index = STANDARD_ALPHABET.indexOf(char)
    result += index !== -1 ? CUSTOM_ALPHABET[index] : char
  }
  return result
}

function customBase64Decode(str: string): string {
  let result = ''
  for (let char of str) {
    const index = CUSTOM_ALPHABET.indexOf(char)
    result += index !== -1 ? STANDARD_ALPHABET[index] : char
  }
  return atob(result)
}

// Map URL asli ke path yang ter-encrypt
export const SECURE_ROUTES = {
  // Authentication
  '/login': '/auth/ac7f2f8b9d6e1c4a8e3b2f7d9c5a1e4b',
  '/register': '/auth/e4b1a5c9d7f2b8e6c1a4f9d7b3e8c2a5',
  '/logout': '/auth/f9d7b3e8c2a5e4b1a5c9d7f2b8e6c1a4',
  
  // Main pages
  '/dashboard': '/portal/d7f2b8e6c1a4f9d7b3e8c2a5e4b1a5c9',
  '/courses': '/learn/c1a4f9d7b3e8c2a5e4b1a5c9d7f2b8e6',
  '/my-courses': '/personal/b3e8c2a5e4b1a5c9d7f2b8e6c1a4f9d7',
  '/test-profile': '/user/a5e4b1a5c9d7f2b8e6c1a4f9d7b3e8c2',
  '/ebooks': '/library/e8c2a5e4b1a5c9d7f2b8e6c1a4f9d7b3',
  
  // Admin routes
  '/admin': '/control/f2b8e6c1a4f9d7b3e8c2a5e4b1a5c9d7',
  '/admin/dashboard': '/control/f2b8e6c1a4f9d7b3e8c2a5e4b1a5c9d7/main',
  '/admin/courses': '/control/f2b8e6c1a4f9d7b3e8c2a5e4b1a5c9d7/curriculum',
  '/admin/users': '/control/f2b8e6c1a4f9d7b3e8c2a5e4b1a5c9d7/personnel',
  '/admin/quiz': '/control/f2b8e6c1a4f9d7b3e8c2a5e4b1a5c9d7/assessment',
  '/admin/ebooks': '/control/f2b8e6c1a4f9d7b3e8c2a5e4b1a5c9d7/resources',
  '/admin/reports': '/control/f2b8e6c1a4f9d7b3e8c2a5e4b1a5c9d7/analytics',
  '/admin/settings': '/control/f2b8e6c1a4f9d7b3e8c2a5e4b1a5c9d7/config'
}

// Reverse mapping untuk decryption
export const ROUTE_MAPPING = Object.fromEntries(
  Object.entries(SECURE_ROUTES).map(([original, secure]) => [secure, original])
)

// Encrypt URL dengan timestamp untuk extra security
export function encryptURL(originalPath: string): string {
  const timestamp = Date.now().toString()
  const data = `${originalPath}|${timestamp}`
  
  // Double encryption
  const firstEncrypt = CryptoJS.AES.encrypt(data, SECRET_KEY).toString()
  const secondEncrypt = customBase64Encode(firstEncrypt)
  
  return `/secure/${secondEncrypt.replace(/[+/=]/g, (char) => {
    switch (char) {
      case '+': return '-'
      case '/': return '_'
      case '=': return '.'
      default: return char
    }
  })}`
}

// Decrypt URL
export function decryptURL(encryptedPath: string): string | null {
  try {
    // Remove /secure/ prefix
    let encrypted = encryptedPath.replace('/secure/', '')
    
    // Restore base64 characters
    encrypted = encrypted.replace(/[-_.]/g, (char) => {
      switch (char) {
        case '-': return '+'
        case '_': return '/'
        case '.': return '='
        default: return char
      }
    })
    
    // Double decryption
    const firstDecrypt = customBase64Decode(encrypted)
    const decryptedBytes = CryptoJS.AES.decrypt(firstDecrypt, SECRET_KEY)
    const decryptedData = decryptedBytes.toString(CryptoJS.enc.Utf8)
    
    if (!decryptedData) return null
    
    const [originalPath, timestamp] = decryptedData.split('|')
    
    // Validate timestamp (max 24 hours old)
    const now = Date.now()
    const urlTime = parseInt(timestamp)
    const maxAge = 24 * 60 * 60 * 1000 // 24 hours
    
    if (now - urlTime > maxAge) {
      return null // URL expired
    }
    
    return originalPath
  } catch (error) {
    return null
  }
}

// Get secure URL untuk link navigation
export function getSecureURL(originalPath: string): string {
  // Jika ada mapping static, gunakan itu
  if (originalPath in SECURE_ROUTES) {
    return SECURE_ROUTES[originalPath as keyof typeof SECURE_ROUTES]
  }
  
  // Jika tidak, encrypt secara dynamic
  return encryptURL(originalPath)
}

// Validate apakah user bisa akses route tertentu
export function validateRouteAccess(path: string, userRole?: string): boolean {
  // Admin routes hanya untuk admin
  if (path.startsWith('/admin') || path.startsWith('/control')) {
    return userRole === 'admin'
  }
  
  // Protected routes butuh login
  const protectedRoutes = ['/dashboard', '/portal', '/my-courses', '/personal', '/test-profile', '/user']
  if (protectedRoutes.some(route => path.startsWith(route))) {
    return !!userRole // any logged in user
  }
  
  return true // public routes
}

// Generate session-based URL yang berubah setiap login
export function generateSessionURL(basePath: string, sessionId: string): string {
  const sessionHash = CryptoJS.MD5(sessionId + SECRET_KEY).toString().substring(0, 16)
  return `${basePath}/${sessionHash}`
}

// URL patterns untuk berbagai halaman
export const URL_PATTERNS = {
  COURSE_DETAIL: (courseId: number) => getSecureURL(`/courses/${courseId}`),
  QUIZ_TAKE: (quizId: number) => getSecureURL(`/quiz/${quizId}`),
  EBOOK_VIEW: (ebookId: number) => getSecureURL(`/ebooks/${ebookId}`),
  USER_PROFILE: (userId: number) => getSecureURL(`/test-profile/${userId}`),
  ADMIN_COURSE_EDIT: (courseId: number) => getSecureURL(`/admin/courses/${courseId}/edit`)
}
