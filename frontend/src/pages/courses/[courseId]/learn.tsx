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
  }, [isAuthenticated, router]);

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
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 relative overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 opacity-30 -z-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
          <div className="absolute top-40 right-20 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-2000"></div>
        </div>
        <Header />
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center bg-gradient-to-br from-gray-800/60 to-gray-900/80 backdrop-blur-md rounded-2xl border border-cyan-500/30 p-12 shadow-2xl">
            <div className="w-20 h-20 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
            <p className="text-2xl text-cyan-300 font-bold animate-pulse">Loading Cyber Course...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 relative overflow-hidden">
        <div className="absolute inset-0 opacity-30 -z-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
        </div>
        <Header />
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center bg-gradient-to-br from-gray-800/60 to-gray-900/80 backdrop-blur-md rounded-2xl border border-cyan-500/30 p-12 shadow-2xl">
            <div className="text-8xl mb-6 opacity-70">🔍</div>
            <h2 className="text-3xl font-bold text-white mb-6">Course Not Found</h2>
            <Link href="/courses" className="inline-flex items-center gap-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-8 py-4 rounded-2xl font-bold hover:from-cyan-600 hover:to-blue-700 transform hover:scale-105 transition-all duration-300 shadow-xl">
              <span className="text-xl">⬅️</span>
              <span>Back to Courses</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const currentChapter = getCurrentChapter();
  const currentChapterIndex = course.chapters.findIndex(ch => ch.id === progress.currentChapter);
  const isChapterCompleted = progress.completedChapters.includes(progress.currentChapter);
  const chapterQuizzes = getChapterQuizzes(progress.currentChapter);
return (
  <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 relative overflow-hidden">
    {/* Futuristic Animated Background */}
    <div className="absolute inset-0 opacity-30 -z-10">
      <div className="absolute top-20 left-10 w-72 h-72 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
      <div className="absolute top-40 right-20 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-2000"></div>
      <div className="absolute -bottom-32 left-40 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-4000"></div>
    </div>
    <Header />
    {/* Futuristic Course Header */}
    <section className="relative z-10 py-12">
      <div className="container mx-auto px-6">
        <div className="bg-gradient-to-br from-gray-800/60 to-gray-900/80 backdrop-blur-md rounded-3xl shadow-2xl border border-cyan-500/30 p-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl md:text-5xl font-extrabold mb-4 bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent animate-pulse">
                {course.title}
              </h1>
              <div className="flex items-center gap-4 text-cyan-300">
                <span className="flex items-center gap-2 text-lg font-semibold">
                  📚 Chapter {currentChapterIndex + 1} of {course.chapters.length}
                </span>
                <div className="w-48 bg-gray-700/50 rounded-full h-3">
                  <div 
                    className="bg-gradient-to-r from-cyan-400 to-blue-500 h-3 rounded-full transition-all duration-300 shadow-lg"
                    style={{ width: `${((currentChapterIndex + 1) / course.chapters.length) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>
            <Link href={`/courses/${courseId}`}>
              <button className="flex items-center gap-3 bg-gradient-to-r from-gray-600/30 to-gray-700/30 text-gray-300 px-6 py-4 rounded-xl hover:from-gray-500/40 hover:to-gray-600/40 transition-all duration-300 border border-gray-500/40">
                <span className="text-xl">⬅️</span>
                <span className="font-bold">Back to Overview</span>
              </button>
            </Link>
          </div>
        </div>
      </div>
    </section>
    <div className="relative z-10 py-12">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Futuristic Sidebar - Chapter Navigation */}
          <div className="lg:col-span-1">
            <div className="bg-gradient-to-br from-gray-800/60 to-gray-900/80 backdrop-blur-md rounded-2xl border border-cyan-500/20 p-6 sticky top-4 shadow-xl">
              <h3 className="text-2xl font-bold text-cyan-300 mb-6 flex items-center gap-3">
                📚 Chapter Navigation
              </h3>
              <div className="space-y-3">
                {course.chapters.map((chapter, index) => (
                  <button
                    key={chapter.id}
                    onClick={() => {
                      const newProgress = { ...progress, currentChapter: chapter.id };
                      saveProgress(newProgress);
                    }}
                    className={`w-full text-left p-4 rounded-xl transition-all duration-300 border group ${
                      chapter.id === progress.currentChapter
                        ? 'bg-gradient-to-r from-cyan-500/40 to-blue-500/40 border-cyan-400 shadow-lg'
                        : progress.completedChapters.includes(chapter.id)
                          ? 'bg-gradient-to-r from-green-500/20 to-emerald-500/20 border-green-500/40 hover:border-green-400'
                          : 'bg-gradient-to-r from-gray-700/30 to-gray-800/30 border-gray-600 hover:border-cyan-500/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className={`font-bold text-sm mb-1 ${
                          chapter.id === progress.currentChapter ? 'text-cyan-200' :
                          progress.completedChapters.includes(chapter.id) ? 'text-green-200' : 'text-white'
                        }`}>
                          Chapter {index + 1}
                        </div>
                        <div className={`text-sm leading-relaxed ${
                          chapter.id === progress.currentChapter ? 'text-cyan-100' :
                          progress.completedChapters.includes(chapter.id) ? 'text-green-100' : 'text-gray-300'
                        }`}>
                          {chapter.title}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {progress.completedChapters.includes(chapter.id) && (
                          <span className="bg-green-500/80 text-green-900 p-1 rounded-lg text-xs font-bold">✅</span>
                        )}
                        {chapter.id === progress.currentChapter && (
                          <span className="bg-cyan-500/80 text-cyan-900 p-1 rounded-lg text-xs font-bold animate-pulse">▶️</span>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
              {/* ...other sidebar content... */}
            </div>
          </div>
          {/* ...main content area... */}
        <div className="lg:col-span-3">
          {/* Main Content: Quiz or Quiz Result */}
          {!showQuizResult ? (
            <div className="space-y-6">
              {currentQuiz && (
                <div className="p-6 border border-gray-200 rounded-lg">
                  <h3 className="text-lg font-semibold mb-4">
                    {currentQuiz.question}
                  </h3>
                  <div className="space-y-3">
                    {currentQuiz.options && currentQuiz.options.map((option, index) => (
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
              )}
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
            <div className="space-y-6">
              <div className="text-center p-6 bg-blue-50 rounded-lg">
                <h3 className="text-2xl font-bold text-blue-800 mb-2">
                  Hasil Quiz
                </h3>
                <div className="text-4xl font-bold text-blue-600 mb-2">
                  {currentQuiz ? `${Object.values(quizResults).filter(Boolean).length} / ${currentQuiz.options.length}` : ''}
                </div>
                <p className="text-blue-700">
                  Skor: {currentQuiz ? Math.round((Object.values(quizResults).filter(Boolean).length / currentQuiz.options.length) * 100) : 0}%
                </p>
              </div>
              <div className="p-6 border border-gray-200 rounded-lg">
                <h4 className="font-semibold mb-4">Pembahasan:</h4>
                <div className="space-y-3">
                  <div className="font-medium">{currentQuiz && currentQuiz.question}</div>
                  {currentQuiz && currentQuiz.options && currentQuiz.options.map((option, index) => (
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
        </div>
      </div>
    </div>
      </div>
    </div>
  </div>
);
}
