// src/pages/admin/clear-data.tsx
import { useState } from 'react'
import { useRouter } from 'next/router'
import { getValidToken } from '../../utils/tokenUtils'

export default function ClearData() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState('')

  const clearAllData = async () => {
    if (!confirm('⚠️ Yakin ingin menghapus SEMUA data dummy?\n\nUser login akan tetap dipertahankan untuk akses admin & user.')) {
      return
    }
    
    setIsLoading(true)
    setMessage('')

    const token = getValidToken()
    if (!token) {
      setMessage('❌ Token tidak valid. Silakan login ulang.')
      setIsLoading(false)
      return
    }
    
    try {
      const response = await fetch('/api/admin/clear-data', {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      
      const data = await response.json()
      
      if (response.ok) {
        setMessage('✅ Semua data dummy berhasil dihapus! User login tetap dipertahankan.')
      } else {
        setMessage(`❌ Error: ${data.message}`)
      }
    } catch (error) {
      setMessage('❌ Error menghapus data')
      console.error('Clear data error:', error)
    }
    
    setIsLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button 
            onClick={() => router.push('/admin')}
            className="text-blue-600 hover:text-blue-800 mb-4"
          >
            ← Kembali ke Admin
          </button>
          
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            🧹 Clear Data Dummy
          </h1>
          <p className="text-gray-600">
            Hapus semua data dummy dan persiapkan untuk data real
          </p>
        </div>

        {message && (
          <div className={`p-4 rounded-lg mb-6 ${
            message.includes('✅') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
          }`}>
            {message}
          </div>
        )}

        {/* Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Clear Data Card */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              🗑️ Hapus Data Dummy
            </h2>
            
            <div className="mb-4">
              <h3 className="font-medium text-gray-900 mb-2">Yang akan dihapus:</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Semua courses dummy</li>
                <li>• Semua chapters dummy</li>
                <li>• Semua quizzes dummy</li>
                <li>• Semua ebooks dummy</li>
                <li>• Semua enrollments dummy</li>
                <li>• Semua certificates dummy</li>
              </ul>
            </div>
            
            <div className="mb-4">
              <h3 className="font-medium text-green-700 mb-2">Yang TIDAK akan dihapus:</h3>
              <ul className="text-sm text-green-600 space-y-1">
                <li>• ✅ User login (admin & user)</li>
                <li>• ✅ Database schema</li>
                <li>• ✅ Aplikasi tetap berfungsi</li>
              </ul>
            </div>
            
            <button
              onClick={clearAllData}
              disabled={isLoading}
              className="w-full bg-red-600 text-white py-3 px-4 rounded-md hover:bg-red-700 disabled:opacity-50 font-medium"
            >
              {isLoading ? '⏳ Menghapus Data...' : '🗑️ Hapus Semua Data Dummy'}
            </button>
          </div>

          {/* Info Card */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              📋 Langkah Selanjutnya
            </h2>
            
            <div className="space-y-4">
              <div>
                <h3 className="font-medium text-gray-900 mb-2">1. Setelah clear data:</h3>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Login masih berfungsi normal</li>
                  <li>• Database siap untuk data real</li>
                  <li>• Semua fitur tetap berjalan</li>
                </ul>
              </div>
              
              <div>
                <h3 className="font-medium text-gray-900 mb-2">2. Input data real:</h3>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Tambah course real via admin panel</li>
                  <li>• Upload ebook real</li>
                  <li>• Tambah quiz untuk setiap course</li>
                  <li>• Upload infografis</li>
                </ul>
              </div>
              
              <div>
                <h3 className="font-medium text-gray-900 mb-2">3. Test semua fitur:</h3>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Login sebagai user</li>
                  <li>• Enroll ke course</li>
                  <li>• Download ebook</li>
                  <li>• Lihat infografis</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="mt-8 flex gap-4">
          <button
            onClick={() => router.push('/admin/courses')}
            className="bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700"
          >
            📚 Kelola Courses
          </button>
          <button
            onClick={() => router.push('/admin/ebooks')}
            className="bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700"
          >
            📖 Kelola Ebooks
          </button>
          <button
            onClick={() => router.push('/admin')}
            className="bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700"
          >
            🏠 Dashboard Admin
          </button>
        </div>
      </div>
    </div>
  )
}

export async function getServerSideProps() {
  return { props: {} }
}
