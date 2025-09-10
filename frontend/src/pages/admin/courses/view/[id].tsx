// src/pages/admin/courses/view/[id].tsx
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import Image from 'next/image';
import { useAuth } from '../../../../contexts/AuthContext';
import Header from '../../../../components/MainHeader';

interface Course {
  id: number;
  title: string;
  description: string;
  level: string;
  duration: string;
  createdAt: string;
  updatedAt: string;
  chapters: Array<{
    id: number;
    title: string;
    content: string;
    order: number;
    videoUrl?: string;
  }>;
  quizzes: Array<{
    id: number;
    question: string;
    courseId: number;
    options: Array<{
      id: number;
      optionText: string;
      isCorrect: boolean;
    }>;
  }>;
  _count: {
    chapters: number;
    quizzes: number;
    enrollments: number;
    certificates: number;
  };
}

export default function ViewCourse() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  const { id } = router.query;
  
  const [course, setCourse] = useState<Course | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedChapter, setSelectedChapter] = useState<number | null>(null);
  const [showQuizzes, setShowQuizzes] = useState(false);

  const fetchCourseData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError('');
      
      const token = localStorage.getItem('cyber_token');
      const response = await fetch(`/api/admin/courses/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const courseData = await response.json();
        setCourse(courseData);
      } else {
        setError('Gagal memuat data kursus');
      }
    } catch (error) {
      console.error('Error fetching course:', error);
      setError('Terjadi kesalahan saat memuat kursus');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  // Redirect if not admin
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      router.push('/dashboard');
      return;
    }
    if (id) {
      fetchCourseData();
    }
  }, [isAuthenticated, user, router, id, fetchCourseData]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-violet-800">
        <Header />
        <div className="flex justify-center items-center h-96">
          <div className="text-white text-xl">Loading...</div>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-violet-800">
        <Header />
        <div className="flex justify-center items-center h-96">
          <div className="text-white text-xl">Kursus tidak ditemukan</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-violet-800">
      <Header />
      
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">
              👁️ Detail Kursus
            </h1>
            <p className="text-purple-300">
              Lihat informasi lengkap kursus dan kontennya
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => router.push(`/admin/courses/edit/${id}`)}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-xl font-semibold transition-all duration-300 hover:scale-105"
            >
              ⚡ Edit Kursus
            </button>
            <button
              onClick={() => router.back()}
              className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-xl font-semibold transition-colors"
            >
              ← Kembali
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-500/30 rounded-xl text-red-300">
            {error}
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Course Information */}
          <div className="lg:col-span-2 space-y-8">
            {/* Basic Info */}
            <div className="bg-gray-900/50 backdrop-blur-md rounded-2xl p-8 border border-purple-500/30">
              <div className="flex items-start gap-6">
                <div className="flex-1">
                  <h2 className="text-3xl font-bold text-white mb-4">{course.title}</h2>
                  <p className="text-gray-300 mb-4 leading-relaxed">{course.description}</p>
                  <div className="flex flex-wrap gap-4">
                    <div className="flex items-center gap-2">
                      <span className="text-purple-400">📊</span>
                      <span className="text-white font-semibold">{course.level}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-blue-400">⏰</span>
                      <span className="text-white font-semibold">{course.duration}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-green-400">📅</span>
                      <span className="text-white font-semibold">
                        {new Date(course.createdAt).toLocaleDateString('id-ID')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Chapters */}
            <div className="bg-gray-900/50 backdrop-blur-md rounded-2xl p-8 border border-purple-500/30">
              <h3 className="text-2xl font-bold text-white mb-6">📖 Chapters ({course._count.chapters})</h3>
              
              {course.chapters.length > 0 ? (
                <div className="space-y-4">
                  {course.chapters
                    .sort((a, b) => a.order - b.order)
                    .map((chapter) => (
                    <div 
                      key={chapter.id} 
                      className={`bg-gray-800/50 rounded-xl p-6 border transition-all duration-300 cursor-pointer ${
                        selectedChapter === chapter.id 
                          ? 'border-purple-500 bg-purple-500/10' 
                          : 'border-gray-700/50 hover:border-purple-500/50'
                      }`}
                      onClick={() => setSelectedChapter(selectedChapter === chapter.id ? null : chapter.id)}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <span className="px-3 py-1 bg-purple-500/20 text-purple-300 text-sm font-semibold rounded-full">
                              Chapter {chapter.order}
                            </span>
                            <h4 className="text-white font-semibold text-lg">{chapter.title}</h4>
                          </div>
                          
                          {chapter.videoUrl && (
                            <div className="flex items-center gap-2 mb-3">
                              <span className="text-red-400">📹</span>
                              <span className="text-red-300 text-sm">Video tersedia</span>
                            </div>
                          )}

                          {selectedChapter === chapter.id ? (
                            <div className="mt-4 p-4 bg-gray-900/50 rounded-lg border border-gray-700/50">
                              <h5 className="text-purple-300 font-semibold mb-2">Konten Chapter:</h5>
                              <div className="text-gray-300 leading-relaxed whitespace-pre-wrap">
                                {chapter.content}
                              </div>
                              {chapter.videoUrl && (
                                <div className="mt-4">
                                  <h5 className="text-purple-300 font-semibold mb-2">Video URL:</h5>
                                  <a 
                                    href={chapter.videoUrl} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="text-blue-400 hover:text-blue-300 underline"
                                  >
                                    {chapter.videoUrl}
                                  </a>
                                </div>
                              )}
                            </div>
                          ) : (
                            <p className="text-gray-400 text-sm">
                              {chapter.content.substring(0, 150)}...
                            </p>
                          )}
                        </div>
                        <button className="ml-4 text-purple-400 hover:text-purple-300 transition-colors">
                          {selectedChapter === chapter.id ? '▲' : '▼'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-gray-400 text-lg mb-2">📚</div>
                  <p className="text-gray-400">Belum ada chapter untuk kursus ini</p>
                </div>
              )}
            </div>

            {/* Quizzes */}
            <div className="bg-gray-900/50 backdrop-blur-md rounded-2xl p-8 border border-purple-500/30">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-white">❓ Quizzes ({course._count.quizzes})</h3>
                <button
                  onClick={() => setShowQuizzes(!showQuizzes)}
                  className="px-4 py-2 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 rounded-xl transition-colors"
                >
                  {showQuizzes ? 'Sembunyikan' : 'Tampilkan'} Quiz
                </button>
              </div>
              
              {showQuizzes && course.quizzes.length > 0 ? (
                <div className="space-y-6">
                  {course.quizzes.map((quiz, index) => (
                    <div key={quiz.id} className="bg-gray-800/50 rounded-xl p-6 border border-gray-700/50">
                      <div className="flex items-start gap-3 mb-4">
                        <span className="px-3 py-1 bg-orange-500/20 text-orange-300 text-sm font-semibold rounded-full">
                          Quiz {index + 1}
                        </span>
                      </div>
                      <h4 className="text-white font-semibold text-lg mb-4">{quiz.question}</h4>
                      
                      <div className="space-y-2">
                        {quiz.options.map((option, optIndex) => (
                          <div 
                            key={option.id}
                            className={`p-3 rounded-lg border ${
                              option.isCorrect 
                                ? 'bg-green-500/10 border-green-500/30 text-green-300' 
                                : 'bg-gray-700/30 border-gray-600/30 text-gray-300'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <span className="font-semibold">
                                {String.fromCharCode(65 + optIndex)}.
                              </span>
                              <span>{option.optionText}</span>
                              {option.isCorrect && (
                                <span className="ml-auto text-green-400">✓ Benar</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : showQuizzes ? (
                <div className="text-center py-8">
                  <div className="text-gray-400 text-lg mb-2">❓</div>
                  <p className="text-gray-400">Belum ada quiz untuk kursus ini</p>
                </div>
              ) : null}
            </div>
          </div>

          {/* Sidebar - Statistics */}
          <div className="space-y-6">
            {/* Quick Stats */}
            <div className="bg-gray-900/50 backdrop-blur-md rounded-2xl p-6 border border-purple-500/30">
              <h3 className="text-xl font-bold text-white mb-4">📊 Statistik</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Chapters</span>
                  <span className="text-purple-400 font-semibold">{course._count.chapters}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Quizzes</span>
                  <span className="text-blue-400 font-semibold">{course._count.quizzes}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Enrollments</span>
                  <span className="text-green-400 font-semibold">{course._count.enrollments}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Certificates</span>
                  <span className="text-yellow-400 font-semibold">{course._count.certificates || 0}</span>
                </div>
              </div>
            </div>

            {/* Course Info */}
            <div className="bg-gray-900/50 backdrop-blur-md rounded-2xl p-6 border border-purple-500/30">
              <h3 className="text-xl font-bold text-white mb-4">ℹ️ Informasi</h3>
              <div className="space-y-3">
                <div>
                  <span className="text-gray-400 text-sm">Dibuat</span>
                  <div className="text-white font-semibold">
                    {new Date(course.createdAt).toLocaleDateString('id-ID', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </div>
                </div>
                <div>
                  <span className="text-gray-400 text-sm">Terakhir Diupdate</span>
                  <div className="text-white font-semibold">
                    {new Date(course.updatedAt).toLocaleDateString('id-ID', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </div>
                </div>
                <div>
                  <span className="text-gray-400 text-sm">Level</span>
                  <div className="text-white font-semibold">{course.level}</div>
                </div>
                <div>
                  <span className="text-gray-400 text-sm">Durasi</span>
                  <div className="text-white font-semibold">{course.duration}</div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-gray-900/50 backdrop-blur-md rounded-2xl p-6 border border-purple-500/30">
              <h3 className="text-xl font-bold text-white mb-4">⚡ Aksi Cepat</h3>
              <div className="space-y-3">
                <button
                  onClick={() => router.push(`/admin/courses/edit/${id}`)}
                  className="w-full px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-xl font-semibold transition-all duration-300 hover:scale-105"
                >
                  ⚡ Edit Kursus
                </button>
                <button
                  onClick={() => router.push(`/admin/quiz/create?courseId=${id}`)}
                  className="w-full px-4 py-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded-xl font-semibold transition-all duration-300 hover:scale-105"
                >
                  ❓ Tambah Quiz
                </button>
                <button
                  onClick={() => router.push('/admin/courses')}
                  className="w-full px-4 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-xl font-semibold transition-colors"
                >
                  📚 Kembali ke Daftar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
