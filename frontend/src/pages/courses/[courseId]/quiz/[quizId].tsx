// Placeholder quiz page - akan dikembangkan kemudian
import React from 'react'
import { useRouter } from 'next/router'

export default function QuizPage() {
  const router = useRouter()
  const { courseId, quizId } = router.query

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">
          Quiz Coming Soon
        </h1>
        <p className="text-gray-600 mb-6">
          Quiz untuk Course {courseId}, Quiz {quizId} sedang dalam pengembangan
        </p>
        <button
          onClick={() => router.back()}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
        >
          Kembali
        </button>
      </div>
    </div>
  )
}
