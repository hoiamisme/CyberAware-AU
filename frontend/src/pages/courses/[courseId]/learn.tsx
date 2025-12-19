// src/pages/courses/[courseId]/learn.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Header from '../../../components/MainHeader';
import { useAuth } from '../../../contexts/AuthContext';
import { SimpleGamification } from '../../../components/SimpleGamification';
import { AnswerFeedback } from '../../../components/AnswerFeedback';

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

  // Gamification states
  const [gamificationScore, setGamificationScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(600); // 10 minutes default
  const [isAnswerCorrect, setIsAnswerCorrect] = useState<boolean | undefined>(undefined);
  const [earnedPoints, setEarnedPoints] = useState(0);
  const [showGamificationFeedback, setShowGamificationFeedback] = useState(false);
  const [powerUps, setPowerUps] = useState([
    { type: '50/50', count: 2, icon: 'target' },
    { type: 'Skip', count: 1, icon: 'skip' },
    { type: 'Time', count: 1, icon: 'clock' }
  ]);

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

  // Timer countdown for quiz
  useEffect(() => {
    if (showQuiz && !showQuizResult && timeRemaining > 0) {
      const timer = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            submitQuiz(); // Auto submit when time runs out
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [showQuiz, showQuizResult, timeRemaining]);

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
    // Reset gamification
    setCurrentQuestionIndex(0);
    setGamificationScore(0);
    setStreak(0);
    setTimeRemaining(600); // 10 minutes
    setPowerUps([
      { type: '50/50', count: 2, icon: 'target' },
      { type: 'Skip', count: 1, icon: 'skip' },
      { type: 'Time', count: 1, icon: 'clock' }
    ]);
  };

  const handleUsePowerUp = (type: string) => {
    const powerUpIndex = powerUps.findIndex(p => p.type === type);
    if (powerUpIndex === -1 || powerUps[powerUpIndex].count === 0) return;
    
    const newPowerUps = [...powerUps];
    newPowerUps[powerUpIndex].count--;
    setPowerUps(newPowerUps);
    
    switch (type) {
      case '50/50':
        alert('50/50 activated! 2 wrong answers will be hidden.');
        break;
      case 'Skip':
        if (currentQuestionIndex < (currentQuiz?.options.length || 0) - 1) {
          setCurrentQuestionIndex(prev => prev + 1);
        }
        break;
      case 'Time':
        setTimeRemaining(prev => prev + 60); // Add 60 seconds
        break;
    }
  };

  const handleAnswerWithGamification = (questionIndex: number, answerIndex: number) => {
    if (!currentQuiz) return;
    
    // Save answer
    setQuizAnswers(prev => ({
      ...prev,
      [questionIndex]: answerIndex
    }));
    
    // Check if correct
    const isCorrect = answerIndex === currentQuiz.answer;
    setIsAnswerCorrect(isCorrect);
    setShowGamificationFeedback(true);
    
    if (isCorrect) {
      // Calculate points: base 100 + streak bonus + speed bonus
      const basePoints = 100;
      const streakBonus = streak * 10;
      const speedBonus = timeRemaining > 300 ? 50 : 0; // Bonus if answered quickly
      const totalPoints = basePoints + streakBonus + speedBonus;
      
      setEarnedPoints(totalPoints);
      setGamificationScore(prev => prev + totalPoints);
      setStreak(prev => prev + 1);
    } else {
      setEarnedPoints(0);
      setStreak(0); // Reset streak on wrong answer
    }
    
    // Auto-advance after feedback
    setTimeout(() => {
      setShowGamificationFeedback(false);
      setIsAnswerCorrect(undefined);
      
      // Move to next question or finish
      if (questionIndex < (currentQuiz.options.length - 1)) {
        setCurrentQuestionIndex(questionIndex + 1);
      } else {
        // All questions answered, submit quiz
        submitQuiz();
      }
    }, 2000); // 2 seconds feedback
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
            <div className="flex justify-center mb-6">
              <svg className="w-32 h-32 text-cyan-400 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h2 className="text-3xl font-bold text-white mb-6">Course Not Found</h2>
            <Link href="/courses" className="inline-flex items-center gap-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-8 py-4 rounded-2xl font-bold hover:from-cyan-600 hover:to-blue-700 transform hover:scale-105 transition-all duration-300 shadow-xl">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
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
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                  Chapter {currentChapterIndex + 1} of {course.chapters.length}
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
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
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
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
                Chapter Navigation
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
                          <span className="bg-green-500/80 text-green-900 p-1 rounded-lg">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          </span>
                        )}
                        {chapter.id === progress.currentChapter && (
                          <span className="bg-cyan-500/80 text-cyan-900 p-1 rounded-lg animate-pulse">
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M8 5v14l11-7z" />
                            </svg>
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
              {/* ...other sidebar content... */}
            </div>
          </div>
          {/* Main Content Area */}
          <div className="lg:col-span-3">
            {/* Answer Feedback Overlay */}
            {showGamificationFeedback && isAnswerCorrect !== undefined && (
              <AnswerFeedback
                isCorrect={isAnswerCorrect}
                points={earnedPoints}
                onClose={() => setShowGamificationFeedback(false)}
              />
            )}
            
            {/* Main Content: Quiz or Quiz Result */}
            {!showQuizResult ? (
            <div className="space-y-6">
              {/* Gamification Component */}
              {currentQuiz && (
                <SimpleGamification
                  currentQuestion={currentQuestionIndex}
                  totalQuestions={currentQuiz.options.length}
                  score={gamificationScore}
                  streak={streak}
                  timeRemaining={timeRemaining}
                  powerUps={powerUps}
                  onUsePowerUp={handleUsePowerUp}
                />
              )}
              
              {currentQuiz && (
                <div className="bg-gradient-to-br from-gray-800/60 to-gray-900/80 backdrop-blur-md rounded-2xl shadow-2xl border border-cyan-500/30 p-8">
                  <h3 className="text-2xl font-bold text-white mb-6 leading-relaxed">
                    {currentQuiz.question}
                  </h3>
                  <div className="space-y-4">
                    {currentQuiz.options && currentQuiz.options.map((option, index) => (
                      <button
                        key={option.id}
                        onClick={() => handleAnswerWithGamification(0, index)}
                        disabled={quizAnswers[0] !== undefined}
                        className={`w-full text-left p-6 rounded-xl transition-all duration-300 border ${
                          quizAnswers[0] === index
                            ? 'bg-gradient-to-r from-cyan-500/30 to-blue-500/30 border-cyan-400 shadow-lg'
                            : 'bg-gradient-to-r from-gray-700/30 to-gray-800/30 border-gray-600 hover:border-cyan-500/50 hover:shadow-cyan-500/20 hover:shadow-lg'
                        } ${quizAnswers[0] !== undefined ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                            quizAnswers[0] === index
                              ? 'bg-cyan-500 text-white'
                              : 'bg-gray-700 text-gray-300'
                          }`}>
                            {String.fromCharCode(65 + index)}
                          </div>
                          <span className="text-white text-lg">{option.text}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex justify-between">
                <button
                  onClick={() => {
                    setShowQuiz(false);
                    setQuizAnswers({});
                    setCurrentQuestionIndex(0);
                    setGamificationScore(0);
                    setStreak(0);
                  }}
                  className="px-6 py-3 bg-gradient-to-r from-gray-600/30 to-gray-700/30 text-gray-300 rounded-xl hover:from-gray-500/40 hover:to-gray-600/40 transition-all duration-300 border border-gray-500/40 font-bold"
                >
                  Kembali ke Materi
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
                        {index === currentQuiz.answer && (
                          <span className="text-green-600 flex items-center gap-1">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Benar
                          </span>
                        )}
                        {quizAnswers[0] === index && index !== currentQuiz.answer && (
                          <span className="text-red-600 flex items-center gap-1">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Salah
                          </span>
                        )}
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
);
}
