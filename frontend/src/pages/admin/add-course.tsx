// src/pages/admin/add-course.tsx
import { useState } from 'react'
import { useRouter } from 'next/router'
import { getValidToken } from '../../utils/tokenUtils'

interface Chapter {
  title: string
  content: string
  order: number
}

interface Quiz {
  question: string
  answer: number
  options: { text: string; order: number }[]
}

export default function AddCourse() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState('')
  
  // Course form
  const [courseForm, setCourseForm] = useState({
    title: '',
    description: '',
    level: 'Dasar',
    duration: ''
  })
  
  // Chapters
  const [chapters, setChapters] = useState<Chapter[]>([
    { title: '', content: '', order: 1 }
  ])
  
  // Quizzes
  const [quizzes, setQuizzes] = useState<Quiz[]>([
    {
      question: '',
      answer: 1,
      options: [
        { text: '', order: 1 },
        { text: '', order: 2 },
        { text: '', order: 3 },
        { text: '', order: 4 }
      ]
    }
  ])

  const addChapter = () => {
    setChapters([...chapters, { title: '', content: '', order: chapters.length + 1 }])
  }

  const removeChapter = (index: number) => {
    setChapters(chapters.filter((_, i) => i !== index))
  }

  const updateChapter = (index: number, field: keyof Chapter, value: string | number) => {
    const updated = chapters.map((chapter, i) => 
      i === index ? { ...chapter, [field]: value } : chapter
    )
    setChapters(updated)
  }

  const addQuiz = () => {
    setQuizzes([...quizzes, {
      question: '',
      answer: 1,
      options: [
        { text: '', order: 1 },
        { text: '', order: 2 },
        { text: '', order: 3 },
        { text: '', order: 4 }
      ]
    }])
  }

  const removeQuiz = (index: number) => {
    setQuizzes(quizzes.filter((_, i) => i !== index))
  }

  const updateQuiz = (quizIndex: number, field: string, value: any) => {
    const updated = quizzes.map((quiz, i) => 
      i === quizIndex ? { ...quiz, [field]: value } : quiz
    )
    setQuizzes(updated)
  }

  const updateQuizOption = (quizIndex: number, optionIndex: number, text: string) => {
    const updated = quizzes.map((quiz, i) => {
      if (i === quizIndex) {
        const newOptions = quiz.options.map((option, j) => 
          j === optionIndex ? { ...option, text } : option
        )
        return { ...quiz, options: newOptions }
      }
      return quiz
    })
    setQuizzes(updated)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setMessage('')

    const token = getValidToken()
    if (!token) {
      setMessage('❌ Token tidak valid. Silakan login ulang.')
      setIsLoading(false)
      return
    }

    try {
      // Create course
      const courseResponse = await fetch('/api/admin/courses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(courseForm)
      })

      const courseData = await courseResponse.json()
      
      if (!courseResponse.ok) {
        throw new Error(courseData.message)
      }

      const courseId = courseData.id

      // Add chapters
      for (const chapter of chapters) {
        if (chapter.title.trim()) {
          await fetch('/api/admin/chapters', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
              ...chapter,
              courseId
            })
          })
        }
      }

      // Add quizzes
      for (const quiz of quizzes) {
        if (quiz.question.trim()) {
          const quizResponse = await fetch('/api/admin/quizzes', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
              question: quiz.question,
              answer: quiz.answer,
              courseId
            })
          })

          const quizData = await quizResponse.json()
          const quizId = quizData.id

          // Add quiz options
          for (const option of quiz.options) {
            if (option.text.trim()) {
              await fetch('/api/admin/quiz-options', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                  text: option.text,
                  order: option.order,
                  quizId
                })
              })
            }
          }
        }
      }

      setMessage('✅ Course berhasil ditambahkan dengan chapters dan quizzes!')
      
      // Reset form
      setCourseForm({ title: '', description: '', level: 'Dasar', duration: '' })
      setChapters([{ title: '', content: '', order: 1 }])
      setQuizzes([{
        question: '',
        answer: 1,
        options: [
          { text: '', order: 1 },
          { text: '', order: 2 },
          { text: '', order: 3 },
          { text: '', order: 4 }
        ]
      }])

    } catch (error: any) {
      setMessage(`❌ Error: ${error.message}`)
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
            ➕ Tambah Course Real
          </h1>
          <p className="text-gray-600">
            Input course lengkap dengan chapters dan quizzes
          </p>
        </div>

        {message && (
          <div className={`p-4 rounded-lg mb-6 ${
            message.includes('✅') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
          }`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Course Info */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">📚 Informasi Course</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Judul Course *
                </label>
                <input
                  type="text"
                  required
                  value={courseForm.title}
                  onChange={(e) => setCourseForm({...courseForm, title: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Contoh: Cyber Security Awareness untuk TNI AU"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Deskripsi *
                </label>
                <textarea
                  required
                  value={courseForm.description}
                  onChange={(e) => setCourseForm({...courseForm, description: e.target.value})}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Deskripsi lengkap course..."
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Level
                  </label>
                  <select
                    value={courseForm.level}
                    onChange={(e) => setCourseForm({...courseForm, level: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Dasar">Dasar</option>
                    <option value="Menengah">Menengah</option>
                    <option value="Lanjutan">Lanjutan</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Durasi
                  </label>
                  <input
                    type="text"
                    value={courseForm.duration}
                    onChange={(e) => setCourseForm({...courseForm, duration: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Contoh: 4 jam"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Chapters */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">📖 Chapters</h2>
              <button
                type="button"
                onClick={addChapter}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
              >
                + Tambah Chapter
              </button>
            </div>
            
            {chapters.map((chapter, index) => (
              <div key={index} className="border rounded-lg p-4 mb-4">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-medium">Chapter {index + 1}</h3>
                  {chapters.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeChapter(index)}
                      className="text-red-600 hover:text-red-800"
                    >
                      🗑️ Hapus
                    </button>
                  )}
                </div>
                
                <div className="space-y-3">
                  <input
                    type="text"
                    value={chapter.title}
                    onChange={(e) => updateChapter(index, 'title', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Judul chapter..."
                  />
                  
                  <textarea
                    value={chapter.content}
                    onChange={(e) => updateChapter(index, 'content', e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Konten chapter..."
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Quizzes */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">❓ Quizzes</h2>
              <button
                type="button"
                onClick={addQuiz}
                className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
              >
                + Tambah Quiz
              </button>
            </div>
            
            {quizzes.map((quiz, quizIndex) => (
              <div key={quizIndex} className="border rounded-lg p-4 mb-4">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-medium">Quiz {quizIndex + 1}</h3>
                  {quizzes.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeQuiz(quizIndex)}
                      className="text-red-600 hover:text-red-800"
                    >
                      🗑️ Hapus
                    </button>
                  )}
                </div>
                
                <div className="space-y-3">
                  <input
                    type="text"
                    value={quiz.question}
                    onChange={(e) => updateQuiz(quizIndex, 'question', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Pertanyaan quiz..."
                  />
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Pilihan Jawaban:
                    </label>
                    {quiz.options.map((option, optionIndex) => (
                      <div key={optionIndex} className="flex items-center space-x-2 mb-2">
                        <input
                          type="radio"
                          name={`quiz-${quizIndex}-answer`}
                          checked={quiz.answer === optionIndex + 1}
                          onChange={() => updateQuiz(quizIndex, 'answer', optionIndex + 1)}
                          className="text-blue-600"
                        />
                        <span className="text-sm font-medium">{String.fromCharCode(65 + optionIndex)}.</span>
                        <input
                          type="text"
                          value={option.text}
                          onChange={(e) => updateQuizOption(quizIndex, optionIndex, e.target.value)}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder={`Pilihan ${String.fromCharCode(65 + optionIndex)}`}
                        />
                      </div>
                    ))}
                    <p className="text-xs text-gray-500 mt-1">
                      Pilih radio button untuk jawaban yang benar
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Submit */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 font-medium"
            >
              {isLoading ? '⏳ Menyimpan Course...' : '💾 Simpan Course Lengkap'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export async function getServerSideProps() {
  return { props: {} }
}
