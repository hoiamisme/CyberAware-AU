// src/pages/courses/[courseId]/learn.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Header from '../../../components/MainHeader';
import { useAuth } from '../../../contexts/AuthContext';

interface Course {
  id: number;
  title: string;
  description: string;
  level: string;
  duration: string;
  chapters: Chapter[];
  quizzes: Quiz[];
}

interface Chapter {
  id: number;
  title: string;
  content: string;
  videoUrl?: string;
  order: number;
  courseId: number;
}

interface Quiz {
  id: number;
  question: string;
  options: QuizOption[];
  answer: number;
  courseId: number;
}

interface QuizOption {
  id: number;
  text: string;
  order: number;
}

interface Progress {
  completedChapters: number[];
  quizResults: { [key: number]: number };
  currentChapter: number;
}

export default function CourseLearn() {
  const router = useRouter();
  const { courseId } = router.query;
  const { user, isAuthenticated } = useAuth();

  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState<Progress>({
    completedChapters: [],
    quizResults: {},
    currentChapter: 0
  });
  const [showQuiz, setShowQuiz] = useState(false);
  const [currentQuiz, setCurrentQuiz] = useState<Quiz | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<{ [key: number]: number }>({});
  const [quizResults, setQuizResults] = useState<{ [key: number]: boolean }>({});
  const [showQuizResult, setShowQuizResult] = useState(false);

  const fetchCourse = useCallback(async () => {
    try {
      const response = await fetch(`/api/courses/${courseId}`);
      if (response.ok) {
        const data = await response.json();
        setCourse(data);
        if (data.chapters?.length > 0 && progress.currentChapter === 0) {
          setProgress(prev => ({ ...prev, currentChapter: data.chapters[0].id }));
        }
      }
    } catch (error) {
      console.error('Error fetching course:', error);
    } finally {
      setLoading(false);
    }
  }, [courseId, progress.currentChapter]);

  const loadProgress = useCallback(() => {
    const savedProgress = localStorage.getItem(`course_progress_${courseId}`);
    if (savedProgress) {
      setProgress(JSON.parse(savedProgress));
    }
  }, [courseId]);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    if (courseId) {
      fetchCourse();
      loadProgress();
    }
  }, [courseId, isAuthenticated, fetchCourse, loadProgress, router]);

  const saveProgress = (newProgress: Progress) => {
    setProgress(newProgress);
    localStorage.setItem(`course_progress_${courseId}`, JSON.stringify(newProgress));
  };

  const markChapterComplete = (chapterId: number) => {
    const newProgress = {
      ...progress,
      completedChapters: [...progress.completedChapters, chapterId]
    };
    saveProgress(newProgress);
  };

  const startQuiz = (quiz: Quiz) => {
    setCurrentQuiz(quiz);
    setQuizAnswers({});
    setQuizResults({});
    setShowQuiz(true);
    setShowQuizResult(false);
  };

  const submitQuiz = () => {
    if (!currentQuiz) return;

    const results: { [key: number]: boolean } = {};
    let correctCount = 0;

    currentQuiz.options.forEach((_, index) => {
      const isCorrect = quizAnswers[index] === currentQuiz.answer;
      results[index] = isCorrect;
      if (isCorrect) correctCount++;
    });

    setQuizResults(results);
    setShowQuizResult(true);

    // Save quiz result to progress
    const newProgress = {
      ...progress,
      quizResults: {
        ...progress.quizResults,
        [currentQuiz.id]: correctCount
      }
    };
    saveProgress(newProgress);
  };

  const nextChapter = () => {
    if (!course) return;
    
    const currentIndex = course.chapters.findIndex(ch => ch.id === progress.currentChapter);
    if (currentIndex < course.chapters.length - 1) {
      const nextChapterId = course.chapters[currentIndex + 1].id;
      const newProgress = {
        ...progress,
        currentChapter: nextChapterId
      };
      saveProgress(newProgress);
    }
  };

  const prevChapter = () => {
    if (!course) return;
    
    const currentIndex = course.chapters.findIndex(ch => ch.id === progress.currentChapter);
    if (currentIndex > 0) {
      const prevChapterId = course.chapters[currentIndex - 1].id;
      const newProgress = {
        ...progress,
        currentChapter: prevChapterId
      };
      saveProgress(newProgress);
    }
  };

  const getCurrentChapter = () => {
    return course?.chapters.find(ch => ch.id === progress.currentChapter);
  };

  const getChapterQuizzes = (chapterId: number) => {
    // For now, we'll show quizzes at the end of each chapter
    // In a real implementation, you might want to associate quizzes with specific chapters
    return course?.quizzes || [];
  };

  if (loading) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-xl text-gray-600">Memuat kursus...</p>
          </div>
        </div>
      </>
    );
  }

  if (!course) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Kursus tidak ditemukan</h2>
            <Link href="/courses" className="text-blue-600 hover:text-blue-800">
              ← Kembali ke daftar kursus
            </Link>
          </div>
        </div>
      </>
    );
  }

  const currentChapter = getCurrentChapter();
  const currentChapterIndex = course.chapters.findIndex(ch => ch.id === progress.currentChapter);
  const isChapterCompleted = progress.completedChapters.includes(progress.currentChapter);
  const chapterQuizzes = getChapterQuizzes(progress.currentChapter);

  return (
    <>
      <Header />
      
      {/* Course Header */}
      <section className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white py-8">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">{course.title}</h1>
              <p className="text-blue-200">Bab {currentChapterIndex + 1} dari {course.chapters.length}</p>
            </div>
            <Link href={`/courses/${courseId}`} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
              ← Kembali ke Overview
            </Link>
          </div>
        </div>
      </section>

      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid lg:grid-cols-4 gap-8">
            
            {/* Sidebar - Chapter Navigation */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-lg p-6 sticky top-4">
                <h3 className="font-bold text-lg mb-4">📚 Daftar Materi</h3>
                
                {course.chapters.map((chapter, index) => (
                  <div key={chapter.id} className="mb-3">
                    <button
                      onClick={() => {
                        const newProgress = { ...progress, currentChapter: chapter.id };
                        saveProgress(newProgress);
                      }}
                      className={`w-full text-left p-3 rounded-lg transition-all ${
                        chapter.id === progress.currentChapter
                          ? 'bg-blue-600 text-white'
                          : progress.completedChapters.includes(chapter.id)
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium">Bab {index + 1}</div>
                          <div className="text-sm truncate">{chapter.title}</div>
                        </div>
                        {progress.completedChapters.includes(chapter.id) && (
                          <span className="text-green-600">✅</span>
                        )}
                      </div>
                    </button>
                  </div>
                ))}
                
                {/* Progress Summary */}
                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-semibold text-blue-800 mb-2">Progress Anda</h4>
                  <div className="text-sm text-blue-700">
                    <p>Bab selesai: {progress.completedChapters.length}/{course.chapters.length}</p>
                    <p>Quiz selesai: {Object.keys(progress.quizResults).length}/{course.quizzes.length}</p>
                  </div>
                  <div className="w-full bg-blue-200 rounded-full h-2 mt-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ 
                        width: `${(progress.completedChapters.length / course.chapters.length) * 100}%` 
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3">
              {!showQuiz ? (
                /* Chapter Content */
                <div className="bg-white rounded-xl shadow-lg p-8">
                  {currentChapter && (
                    <>
                      <div className="mb-6">
                        <h2 className="text-3xl font-bold text-gray-800 mb-4">
                          {currentChapter.title}
                        </h2>
                        
                        {/* Chapter Navigation */}
                        <div className="flex items-center justify-between mb-6">
                          <button
                            onClick={prevChapter}
                            disabled={currentChapterIndex === 0}
                            className="flex items-center space-x-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <span>←</span>
                            <span>Bab Sebelumnya</span>
                          </button>
                          
                          <span className="text-gray-600">
                            Bab {currentChapterIndex + 1} dari {course.chapters.length}
                          </span>
                          
                          <button
                            onClick={nextChapter}
                            disabled={currentChapterIndex === course.chapters.length - 1}
                            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <span>Bab Selanjutnya</span>
                            <span>→</span>
                          </button>
                        </div>
                      </div>

                      {/* Video Player */}
                      {currentChapter.videoUrl && (
                        <div className="mb-8">
                          <h3 className="text-xl font-semibold mb-4">🎥 Video Pembelajaran</h3>
                          <div className="aspect-video">
                            <iframe
                              width="100%"
                              height="100%"
                              src={currentChapter.videoUrl}
                              title="Video Pembelajaran"
                              frameBorder="0"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                              className="rounded-lg shadow-lg"
                            ></iframe>
                          </div>
                        </div>
                      )}

                      {/* Chapter Content */}
                      <div className="prose max-w-none mb-8">
                        <div className="text-gray-700 leading-relaxed text-lg">
                          {currentChapter.content.split('\n').map((paragraph, index) => (
                            <p key={index} className="mb-4">{paragraph}</p>
                          ))}
                        </div>
                      </div>

                      {/* Chapter Actions */}
                      <div className="flex items-center justify-between pt-6 border-t border-gray-200">
                        <div>
                          {!isChapterCompleted && (
                            <button
                              onClick={() => markChapterComplete(currentChapter.id)}
                              className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 font-semibold"
                            >
                              ✅ Tandai Selesai
                            </button>
                          )}
                          {isChapterCompleted && (
                            <div className="text-green-600 font-semibold">
                              ✅ Bab ini sudah selesai
                            </div>
                          )}
                        </div>

                        {/* Quiz Access */}
                        {isChapterCompleted && chapterQuizzes.length > 0 && (
                          <div>
                            <button
                              onClick={() => startQuiz(chapterQuizzes[0])}
                              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 font-semibold"
                            >
                              📝 Mulai Quiz
                            </button>
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              ) : (
                /* Quiz Section */
                <div className="bg-white rounded-xl shadow-lg p-8">
                  {currentQuiz && (
                    <>
                      <div className="mb-6">
                        <h2 className="text-2xl font-bold text-gray-800 mb-2">
                          📝 Quiz: {currentChapter?.title}
                        </h2>
                        <p className="text-gray-600">
                          Jawab pertanyaan berikut untuk menguji pemahaman Anda
                        </p>
                      </div>

                      {!showQuizResult ? (
                        /* Quiz Questions */
                        <div className="space-y-6">
                          <div className="p-6 border border-gray-200 rounded-lg">
                            <h3 className="text-lg font-semibold mb-4">
                              {currentQuiz.question}
                            </h3>
                            
                            <div className="space-y-3">
                              {currentQuiz.options.map((option, index) => (
                                <label
                                  key={option.id}
                                  className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
                                >
                                  <input
                                    type="radio"
                                    name={`quiz_${currentQuiz.id}`}
                                    value={index}
                                    checked={quizAnswers[0] === index}
                                    onChange={() => setQuizAnswers({ 0: index })}
                                    className="w-4 h-4 text-blue-600"
                                  />
                                  <span>{option.text}</span>
                                </label>
                              ))}
                            </div>
                          </div>

                          <div className="flex justify-between">
                            <button
                              onClick={() => setShowQuiz(false)}
                              className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
                            >
                              Kembali ke Materi
                            </button>
                            
                            <button
                              onClick={submitQuiz}
                              disabled={Object.keys(quizAnswers).length === 0}
                              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              Submit Quiz
                            </button>
                          </div>
                        </div>
                      ) : (
                        /* Quiz Results */
                        <div className="space-y-6">
                          <div className="text-center p-6 bg-blue-50 rounded-lg">
                            <h3 className="text-2xl font-bold text-blue-800 mb-2">
                              Hasil Quiz
                            </h3>
                            <div className="text-4xl font-bold text-blue-600 mb-2">
                              {Object.values(quizResults).filter(Boolean).length} / {currentQuiz.options.length}
                            </div>
                            <p className="text-blue-700">
                              Skor: {Math.round((Object.values(quizResults).filter(Boolean).length / currentQuiz.options.length) * 100)}%
                            </p>
                          </div>

                          <div className="p-6 border border-gray-200 rounded-lg">
                            <h4 className="font-semibold mb-4">Pembahasan:</h4>
                            <div className="space-y-3">
                              <div className="font-medium">{currentQuiz.question}</div>
                              {currentQuiz.options.map((option, index) => (
                                <div
                                  key={option.id}
                                  className={`p-3 rounded-lg ${
                                    index === currentQuiz.answer
                                      ? 'bg-green-100 border border-green-500'
                                      : quizAnswers[0] === index && index !== currentQuiz.answer
                                        ? 'bg-red-100 border border-red-500'
                                        : 'bg-gray-50'
                                  }`}
                                >
                                  <div className="flex justify-between items-center">
                                    <span>{option.text}</span>
                                    {index === currentQuiz.answer && <span className="text-green-600">✅ Benar</span>}
                                    {quizAnswers[0] === index && index !== currentQuiz.answer && <span className="text-red-600">❌ Salah</span>}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="flex justify-between">
                            <button
                              onClick={() => {
                                setShowQuiz(false);
                                setShowQuizResult(false);
                              }}
                              className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
                            >
                              Kembali ke Materi
                            </button>
                            
                            <button
                              onClick={() => {
                                setQuizAnswers({});
                                setQuizResults({});
                                setShowQuizResult(false);
                              }}
                              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                            >
                              Ulangi Quiz
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
