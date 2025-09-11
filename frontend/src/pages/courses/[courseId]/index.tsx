import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Header from '../../../components/MainHeader';
import Certificate from '../../../components/Certificate';
import { useAuth } from '../../../contexts/AuthContext';
import { getValidToken } from '../../../utils/tokenUtils';
import { cleanMarkdownForDisplay } from '../../../utils/markdownCleaner';

interface Course {
  id: number;
  title: string;
  description: string;
  level: string;
  duration: string;
  chapters: Chapter[];
  quizzes: QuizQuestion[];
}

interface Chapter {
  id: number;
  title: string;
  content: string;
  videoUrl?: string;
  order: number;
}

interface QuizQuestion {
  id: number;
  question: string;
  options: QuizOption[];
  answer: number;
}

interface QuizOption {
  id: number;
  text: string;
  order: number;
}

export default function CourseDetail() {
  const router = useRouter();
  const { courseId } = router.query;
  const [course, setCourse] = useState<Course | null>(null);
  const [activeChapter, setActiveChapter] = useState<number>(0);
  const [showQuiz, setShowQuiz] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [quizStep, setQuizStep] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [timer, setTimer] = useState(90);
  const [userNotes, setUserNotes] = useState<{[key: number]: string}>({});
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [enrollmentProgress, setEnrollmentProgress] = useState(0);
  const [enrollmentId, setEnrollmentId] = useState<number | null>(null);
  const [showCertificate, setShowCertificate] = useState(false);
  const [certificate, setCertificate] = useState<any>(null);
  const { isAuthenticated, user } = useAuth();

  // Function to check if user can access a chapter
  const canAccessChapter = (chapterIndex: number) => {
    if (!isAuthenticated) return chapterIndex === 0; // Non-authenticated users can only see chapter 1
    if (!isEnrolled) return chapterIndex === 0; // Non-enrolled users can only see chapter 1
    return true; // Enrolled users can access all chapters
  };

  // Function to check if user can access quiz
  const canAccessQuiz = () => {
    if (!isAuthenticated || !isEnrolled) return false;
    return true;
  };

  const fetchCourse = useCallback(async (id: number) => {
    try {
      const response = await fetch(`/api/courses/${id}`);
      if (response.ok) {
        const data = await response.json();
        
        // Convert lessons to chapters for compatibility
        if (data.lessons) {
          data.chapters = data.lessons;
        }
        if (data.quiz) {
          data.quizzes = data.quiz;
        }
        
        setCourse(data);
        
        // Set active chapter to first chapter
        if (data.chapters && data.chapters.length > 0) {
          setActiveChapter(data.chapters[0].id);
        }
        
        // Initialize quiz answers
        setAnswers(Array(data.quizzes?.length || 0).fill(null));
        
        // Set timer based on level
        const timeByLevel = data.level === 'Pemula' ? 90 : data.level === 'Menengah' ? 60 : 45;
        setTimer(timeByLevel);
      }
    } catch (error) {
      console.error('Error fetching course:', error);
    }
  }, []);

  const checkEnrollment = useCallback(async (courseId: number) => {
    if (!isAuthenticated) return;
    
    try {
      const token = getValidToken();
      if (!token) {
        console.log('No valid token found for enrollment check');
        return;
      }
      
      const response = await fetch('/api/enrollments/me', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const enrollments = await response.json();
        const enrollment = enrollments.find((e: any) => e.courseId === courseId);
        console.log('Enrollment check:', { enrollments, courseId, enrollment });
        
        if (enrollment) {
          setIsEnrolled(true);
          setEnrollmentProgress(enrollment.progressPct || 0);
          setEnrollmentId(enrollment.id);
          console.log('Enrollment found:', {
            id: enrollment.id,
            progress: enrollment.progressPct,
            status: enrollment.status
          });
        }
      }
    } catch (error) {
      console.error('Error checking enrollment:', error);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (courseId) {
      fetchCourse(parseInt(courseId as string));
      checkEnrollment(parseInt(courseId as string));
    }
  }, [courseId, fetchCourse, checkEnrollment]);

  const handleEnroll = async () => {
    if (!isAuthenticated || !course) return;
    
    try {
      const token = getValidToken();
      if (!token) {
        console.log('No valid token found for enrollment');
        return;
      }
      
      const response = await fetch('/api/enrollments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          courseId: course.id
        })
      });
      
      if (response.ok) {
        setIsEnrolled(true);
        setEnrollmentProgress(0);
        // Get the new enrollment to get its ID
        await checkEnrollment(course.id);
        alert('Berhasil mendaftar ke kursus!');
      } else {
        const error = await response.json();
        alert(error.message || 'Gagal mendaftar ke kursus');
      }
    } catch (error) {
      console.error('Error enrolling:', error);
      alert('Terjadi kesalahan saat mendaftar');
    }
  };

  const handleChapterChange = (chapterId: number) => {
    setActiveChapter(chapterId);
    
    // Update progress if enrolled
    if (isEnrolled && course) {
      const chapterIndex = course.chapters?.findIndex(ch => ch.id === chapterId) || 0;
      const totalChapters = course.chapters?.length || 1;
      const newProgress = Math.round(((chapterIndex + 1) / totalChapters) * 80); // 80% for completing all chapters
      
      console.log('Chapter change:', {
        chapterId,
        chapterIndex,
        totalChapters,
        newProgress,
        currentProgress: enrollmentProgress,
        enrollmentId
      });
      
      if (newProgress > enrollmentProgress) {
        setEnrollmentProgress(newProgress);
        updateProgress(newProgress);
      }
    }
  };

  const updateProgress = async (progress: number) => {
    if (!course) {
      console.error('No course available for progress update');
      return;
    }

    try {
      const token = getValidToken();
      if (!token) {
        console.error('No valid token for progress update');
        return;
      }

      const response = await fetch('/api/progress/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          courseId: course.id,
          chapterId: activeChapter,
          progress: progress,
          token: token
        })
      });

      if (response.ok) {
        const result = await response.json();
        console.log('Progress updated successfully:', result);
      } else {
        console.error('Failed to update progress');
      }
    } catch (error) {
      console.error('Error updating progress:', error);
    }
  };

  const generateCertificate = async (score: number, totalQuestions: number) => {
    if (!course) {
      console.error('No course available for certificate generation');
      return;
    }

    try {
      const token = getValidToken();
      if (!token) {
        console.error('No valid token for certificate generation');
        return;
      }

      const response = await fetch('/api/certificates/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          courseId: course.id,
          score: score,
          totalQuestions: totalQuestions,
          token: token
        })
      });

      if (response.ok) {
        const result = await response.json();
        console.log('Certificate generated successfully:', result);
        setCertificate(result.certificate);
        
        // Show certificate after a short delay to let user see the perfect score first
        setTimeout(() => {
          setShowCertificate(true);
        }, 2000);
      } else {
        const error = await response.json();
        console.error('Failed to generate certificate:', error);
      }
    } catch (error) {
      console.error('Error generating certificate:', error);
    }
  };

  // Timer countdown untuk quiz
  useEffect(() => {
    if (showQuiz && timer > 0 && !showResult) {
      const interval = setInterval(() => setTimer(t => t - 1), 1000);
      return () => clearInterval(interval);
    }
    if (timer === 0 && showQuiz && !showResult) {
      setShowResult(true);
    }
  }, [showQuiz, timer, showResult]);

  const handleAnswer = (idx: number) => {
    const newAnswers = [...answers];
    newAnswers[quizStep] = idx;
    setAnswers(newAnswers);
  };

  const nextQuestion = () => {
    if (quizStep < (course?.quizzes?.length || 0) - 1) {
      setQuizStep(quizStep + 1);
    } else {
      setShowResult(true);
      // Handle quiz completion
      if (course && isEnrolled) {
        const quizScore = answers.filter((ans, i) => ans === course.quizzes[i]?.answer).length;
        const totalQuestions = course.quizzes.length;
        const passed = (quizScore / totalQuestions) >= 0.7;
        const perfectScore = quizScore === totalQuestions;
        const finalProgress = passed ? 100 : Math.max(enrollmentProgress, 90);
        
        console.log('Quiz completion:', {
          quizScore,
          totalQuestions,
          passed,
          perfectScore,
          finalProgress,
          currentProgress: enrollmentProgress,
          enrollmentId
        });
        
        setEnrollmentProgress(finalProgress);
        updateProgress(finalProgress);
        
        // Generate certificate for perfect score
        if (perfectScore) {
          generateCertificate(quizScore, totalQuestions);
        }
      }
    }
  };

  const score = course?.quizzes ? answers.filter((ans, i) => ans === course.quizzes[i]?.answer).length : 0;

  if (!course) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 relative overflow-hidden">
          {/* Loading Background */}
          <div className="absolute inset-0 opacity-30">
            <div className="absolute top-20 left-10 w-72 h-72 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
            <div className="absolute top-40 right-20 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-2000"></div>
          </div>
          <div className="flex items-center justify-center min-h-screen relative z-10">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 mb-6 shadow-2xl shadow-cyan-500/50">
                <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
              </div>
              <h2 className="text-2xl font-bold mb-4 text-white">Loading Course...</h2>
            </div>
          </div>
        </div>
      </>
    );
  }

  const activeChapterData = course.chapters?.find(ch => ch.id === activeChapter);

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 relative overflow-hidden">
        {/* Futuristic Animated Background */}
        <div className="absolute inset-0 opacity-30 -z-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
          <div className="absolute top-40 right-20 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-2000"></div>
          <div className="absolute -bottom-32 left-40 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-4000"></div>
        </div>
        
        <div className="max-w-6xl mx-auto px-4 py-8 relative z-10">
          {/* Course Header */}
          <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md rounded-2xl border border-gray-600/30 shadow-2xl p-6 mb-6">      
            <div className="flex justify-between items-start mb-4">     
              <div>
                <h1 className="text-3xl font-bold mb-2 text-white">{course.title}</h1>
                <p className="text-gray-300 mb-4">{course.description}</p>
                <div className="flex gap-4 flex-wrap">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium border ${
                    course.level === 'Pemula' ? 'bg-green-500/20 text-green-300 border-green-500/30' :
                    course.level === 'Menengah' ? 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30' :
                    'bg-red-500/20 text-red-300 border-red-500/30'
                  }`}>
                    {course.level === 'Pemula' ? '🟢 PEMULA' : 
                     course.level === 'Menengah' ? '🟡 MENENGAH' : '🔴 LANJUTAN'}
                  </span>
                  <span className="bg-cyan-500/20 text-cyan-300 px-3 py-1 rounded-full text-sm border border-cyan-500/30">
                    ⏱️ {course.duration}
                  </span>
                  <span className="bg-purple-500/20 text-purple-300 px-3 py-1 rounded-full text-sm border border-purple-500/30">
                    📚 {course.chapters?.length || 0} Chapters
                  </span>
                  <span className="bg-orange-500/20 text-orange-300 px-3 py-1 rounded-full text-sm border border-orange-500/30">
                    📝 {course.quizzes?.length || 0} Quizzes
                  </span>
                </div>
              </div>
              <Link href="/courses">
                <button className="bg-gradient-to-r from-gray-600 to-gray-700 text-white px-4 py-2 rounded-xl hover:from-gray-700 hover:to-gray-800 transform hover:scale-105 transition-all duration-300 shadow-lg">
                  ← Kembali
                </button>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">       
            {/* Sidebar Chapter Navigation */}
            <div className="lg:col-span-1">
              <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md rounded-2xl border border-gray-600/30 shadow-2xl p-4 sticky top-4">
                <h3 className="font-bold mb-4 text-white flex items-center">
                  <span className="mr-2">📚</span>
                  Daftar Materi
                </h3>       
                
                {/* Course Stats */}
                <div className="mb-4 p-3 bg-gradient-to-br from-gray-700/50 to-gray-800/50 backdrop-blur-sm rounded-lg text-sm border border-gray-600/30">
                  <div className="flex justify-between mb-1">
                    <span className="text-gray-300">Total Bab:</span>
                    <span className="font-bold text-cyan-400">{course.chapters?.length || 0}</span>
                  </div>
                  <div className="flex justify-between mb-1">
                    <span className="text-gray-300">Quiz:</span>
                    <span className="font-bold text-cyan-400">{course.quizzes?.length || 0} soal</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-300">Durasi:</span>
                    <span className="font-bold text-cyan-400">{course.duration}</span>
                  </div>
                </div>

                {/* Chapter List */}
                {course.chapters && course.chapters.length > 0 ? (
                  course.chapters
                    .sort((a, b) => a.order - b.order)
                    .map((chapter, index) => {
                      const canAccess = canAccessChapter(index);
                      return (
                        <button
                          key={chapter.id}
                          className={`w-full text-left p-3 mb-2 rounded-xl transition-all duration-300 relative border ${
                            activeChapter === chapter.id
                              ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white border-cyan-400 shadow-lg shadow-cyan-500/30'
                              : canAccess 
                                ? 'bg-gradient-to-br from-gray-700/50 to-gray-800/50 text-gray-300 hover:from-gray-600/50 hover:to-gray-700/50 hover:text-white border-gray-600/30 hover:border-gray-500/50'
                                : 'bg-gray-800/30 text-gray-500 cursor-not-allowed border-gray-700/30'
                          }`}
                          onClick={() => canAccess ? handleChapterChange(chapter.id) : null}
                          disabled={!canAccess}
                        >
                          <div className="font-medium">
                            Bab {index + 1}
                            {!canAccess && (
                              <span className="ml-2 text-xs bg-yellow-500/20 text-yellow-300 px-2 py-1 rounded-full border border-yellow-500/30">
                                🔒 Daftar untuk akses
                              </span>
                            )}
                          </div>
                          <div className="text-sm opacity-90">{chapter.title}</div>
                        </button>
                      );
                    })
                ) : (
                  <div className="text-center text-gray-400 py-4">
                    <div className="text-4xl mb-2">📭</div>
                    <p>Materi belum tersedia</p>
                  </div>
                )}

                {/* Progress Display for Enrolled Users */}
                {isAuthenticated && isEnrolled && (
                  <div className="mt-4 p-3 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 backdrop-blur-sm rounded-lg border border-blue-500/30">
                    <div className="text-sm font-medium text-cyan-300 mb-2">Progress Anda:</div>
                    <div className="w-full bg-gray-700/50 rounded-full h-2 border border-gray-600/30">
                      <div 
                        className="bg-gradient-to-r from-cyan-500 to-blue-500 h-2 rounded-full transition-all duration-300 shadow-sm shadow-cyan-500/50"
                        style={{ width: `${enrollmentProgress}%` }}
                      ></div>
                    </div>
                    <div className="text-xs text-cyan-400 mt-1 text-center">
                      {enrollmentProgress}% selesai
                    </div>
                  </div>
                )}

                {/* Quiz Button */}
                {course.quizzes && course.quizzes.length > 0 && (
                  <button
                    className={`w-full p-3 rounded-xl mt-4 font-bold transition-all duration-300 border ${
                      canAccessQuiz()
                        ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white hover:from-orange-600 hover:to-red-700 border-orange-500/30 shadow-lg shadow-orange-500/30 transform hover:scale-105'
                        : 'bg-gray-700/50 text-gray-400 cursor-not-allowed border-gray-600/30'
                    }`}
                    onClick={() => {
                      if (canAccessQuiz()) {
                        setShowQuiz(true); 
                        setShowResult(false); 
                        setQuizStep(0);
                      }
                    }}
                    disabled={!canAccessQuiz()}
                  >
                    {canAccessQuiz() ? (
                      <>📝 Mulai Quiz Final</>
                    ) : (
                      <>🔒 Daftar untuk akses quiz</>
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3">
              {/* Access Notice for Non-Enrolled Users */}
              {(!isAuthenticated || !isEnrolled) && (
                <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 backdrop-blur-md border border-yellow-500/30 rounded-2xl p-6 mb-6">
                  <div className="flex items-center mb-3">
                    <span className="text-2xl mr-3">🔒</span>
                    <h3 className="text-lg font-bold text-yellow-300">
                      {!isAuthenticated ? 'Login diperlukan' : 'Akses Terbatas - Belum Terdaftar'}
                    </h3>
                  </div>
                  <p className="text-yellow-200 mb-4">
                    {!isAuthenticated 
                      ? 'Anda hanya dapat melihat pratinjau Bab 1. Silakan login dan daftar kursus untuk akses penuh.'
                      : 'Anda hanya dapat melihat pratinjau Bab 1. Daftar kursus ini untuk mengakses semua materi dan quiz.'
                    }
                  </p>
                  {isAuthenticated && !isEnrolled && (
                    <button
                      onClick={handleEnroll}
                      className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-blue-600 hover:to-cyan-700 transition-all duration-300 transform hover:scale-105 shadow-lg shadow-blue-500/30"
                    >
                      🎯 Daftar Kursus Sekarang
                    </button>
                  )}
                  {!isAuthenticated && (
                    <Link href="/login">
                      <button className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-blue-600 hover:to-cyan-700 transition-all duration-300 transform hover:scale-105 shadow-lg shadow-blue-500/30">
                        🔑 Login Sekarang
                      </button>
                    </Link>
                  )}
                </div>
              )}

              {!showQuiz && !showResult && activeChapterData && (       
                <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md rounded-2xl border border-gray-600/30 shadow-2xl p-6">     
                  <div className="flex items-center mb-4">
                    <span className="bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-cyan-300 px-3 py-1 rounded-full text-sm font-medium mr-3 border border-cyan-500/30">
                      Bab {course.chapters?.findIndex(ch => ch.id === activeChapter) + 1 || 1}
                    </span>
                    <h2 className="text-2xl font-bold text-white">{activeChapterData.title}</h2>
                  </div>
                  
                  {/* Video YouTube */}
                  {activeChapterData.videoUrl && (
                    <div className="mb-6">
                      <h3 className="font-bold mb-3 flex items-center text-white">
                        <span className="mr-2">🎥</span>
                        Video Pembelajaran
                      </h3>
                      <div className="relative rounded-xl overflow-hidden border border-gray-600/30" style={{ paddingBottom: '56.25%', height: 0 }}>
                        <iframe
                          className="absolute top-0 left-0 w-full h-full"
                          src={activeChapterData.videoUrl}
                          title="Video Pembelajaran"
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        ></iframe>
                      </div>
                    </div>
                  )}

                  {/* Chapter Content */}
                  <div className="mb-6">
                    <h3 className="font-bold mb-3 flex items-center text-white">
                      <span className="mr-2">📖</span>
                      Materi Pembelajaran
                    </h3>
                    <div className="bg-gradient-to-br from-gray-700/30 to-gray-800/30 backdrop-blur-sm rounded-xl p-4 border border-gray-600/30">
                      <div 
                        className="text-gray-300 leading-relaxed whitespace-pre-line prose prose-invert max-w-none"
                      >
                        {cleanMarkdownForDisplay(activeChapterData.content)}
                      </div>
                    </div>
                  </div>

                  {/* Last Chapter Completion Message */}
                  {(() => {
                    const currentIndex = course.chapters?.findIndex(ch => ch.id === activeChapter) || 0;
                    const isLastChapter = currentIndex === (course.chapters?.length || 0) - 1;
                    
                    if (isLastChapter && course.quizzes && course.quizzes.length > 0) {
                      return (
                        <div className="mb-4 p-4 bg-gradient-to-r from-green-500/20 to-emerald-500/20 backdrop-blur-sm border border-green-500/30 rounded-xl">
                          <div className="flex items-center">
                            <span className="text-2xl mr-3">🎉</span>
                            <div>
                              <h4 className="font-semibold text-green-300">Selamat! Anda telah menyelesaikan semua materi</h4>
                              <p className="text-green-200 text-sm">Saatnya mengukur pemahaman Anda dengan mengerjakan kuis</p>
                            </div>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  })()}

                  {/* Navigation Buttons */}
                  <div className="flex justify-between items-center mb-6">
                    <button
                      className="bg-gradient-to-r from-gray-600 to-gray-700 text-white px-4 py-2 rounded-xl hover:from-gray-700 hover:to-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 shadow-lg"
                      disabled={course.chapters?.findIndex(ch => ch.id === activeChapter) === 0}
                      onClick={() => {
                        const currentIndex = course.chapters?.findIndex(ch => ch.id === activeChapter) || 0;
                        if (currentIndex > 0 && course.chapters) {
                          setActiveChapter(course.chapters[currentIndex - 1].id);
                        }
                      }}
                    >
                      ← Bab Sebelumnya
                    </button>
                    
                    <span className="text-gray-300 px-4 py-2 bg-gray-800/30 rounded-xl border border-gray-600/30">
                      {course.chapters?.findIndex(ch => ch.id === activeChapter) + 1 || 1} dari {course.chapters?.length || 0}
                    </span>
                    
                    {(() => {
                      const currentIndex = course.chapters?.findIndex(ch => ch.id === activeChapter) || 0;
                      const isLastChapter = currentIndex === (course.chapters?.length || 0) - 1;
                      
                      if (isLastChapter && course.quizzes && course.quizzes.length > 0) {
                        return (
                          <button
                            className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-4 py-2 rounded-xl hover:from-green-600 hover:to-emerald-700 font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg shadow-green-500/30"
                            onClick={() => {
                              setShowQuiz(true);
                              setShowResult(false);
                              setQuizStep(0);
                              setAnswers(Array(course.quizzes.length).fill(null));
                              const timeByLevel = course.level === 'Pemula' ? 90 : course.level === 'Menengah' ? 60 : 45;
                              setTimer(timeByLevel);
                            }}
                          >
                            📝 Latihan Kuis →
                          </button>
                        );
                      } else {
                        return (
                          <button
                            className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-4 py-2 rounded-xl hover:from-cyan-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 shadow-lg shadow-cyan-500/30"
                            disabled={isLastChapter}
                            onClick={() => {
                              if (currentIndex < (course.chapters?.length || 0) - 1 && course.chapters) {
                                const nextChapter = course.chapters[currentIndex + 1];
                                handleChapterChange(nextChapter.id);
                              }
                            }}
                          >
                            Bab Selanjutnya →
                          </button>
                        );
                      }
                    })()}
                  </div>

                  {/* User Notes */}
                  <div className="mt-6">
                    <label className="block font-bold mb-2 flex items-center text-white">
                      <span className="mr-2">📝</span>
                      Catatan Anda:
                    </label>
                    <textarea
                      className="w-full bg-gradient-to-br from-gray-700/50 to-gray-800/50 backdrop-blur-sm border border-gray-600/30 rounded-xl p-3 text-gray-300 placeholder-gray-400 focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all duration-300"
                      rows={4}
                      value={userNotes[activeChapterData.id] || ''}     
                      onChange={e => setUserNotes({ ...userNotes, [activeChapterData.id]: e.target.value })}
                      placeholder="Tulis catatan Anda untuk bab ini..." 
                    />
                  </div>
                </div>
              )}

              {/* Quiz Section */}
              {showQuiz && !showResult && course.quizzes && course.quizzes.length > 0 && (
                <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md rounded-2xl border border-gray-600/30 shadow-2xl p-6">     
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <h2 className="text-2xl font-bold text-white">📝 Quiz Final - {course.title}</h2>
                      <div className={`text-lg font-bold px-4 py-2 rounded-xl border ${timer <= 10 ? 'text-red-300 bg-red-500/20 border-red-500/30' : 'text-cyan-300 bg-cyan-500/20 border-cyan-500/30'}`}>
                        ⏰ {timer}s
                      </div>
                    </div>
                    <div className="text-sm text-gray-400">
                      Soal {quizStep + 1} dari {course.quizzes.length}     
                    </div>
                  </div>

                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-4 text-white">{course.quizzes[quizStep]?.question}</h3>
                    <div className="space-y-3">
                      {course.quizzes[quizStep]?.options?.map((option, idx) => (
                        <button
                          key={idx}
                          className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-300 ${
                            answers[quizStep] === idx
                              ? 'border-cyan-500 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-white'
                              : 'border-gray-600/50 bg-gradient-to-br from-gray-700/30 to-gray-800/30 text-gray-300 hover:border-cyan-500/50 hover:from-gray-600/30 hover:to-gray-700/30' 
                          }`}
                          onClick={() => handleAnswer(idx)}
                        >
                          {option.text}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:from-purple-600 hover:to-indigo-700 transition-all duration-300 transform hover:scale-105 shadow-lg shadow-purple-500/30"
                    onClick={nextQuestion}
                  >
                    {quizStep < course.quizzes.length - 1 ? 'Soal Berikutnya →' : 'Selesai & Lihat Hasil'}
                  </button>
                </div>
              )}

              {/* Quiz Results */}
              {showResult && course.quizzes && (
                <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md rounded-2xl border border-gray-600/30 shadow-2xl p-6">     
                  <h2 className="text-2xl font-bold mb-4 text-white">🎉 Hasil Quiz</h2>
                  <div className="mb-6 text-center">
                    <div className="text-4xl font-bold mb-2 text-cyan-400">
                      {score} / {course.quizzes.length}
                    </div>
                    <div className="text-lg text-white">
                      Skor: {Math.round((score / course.quizzes.length) * 100)}%
                    </div>
                    <div className={`text-sm mt-2 px-4 py-2 rounded-xl border ${
                      (score / course.quizzes.length) >= 0.7 ? 'text-green-300 bg-green-500/20 border-green-500/30' : 'text-red-300 bg-red-500/20 border-red-500/30'
                    }`}>
                      {(score / course.quizzes.length) >= 0.7 ? '✅ Lulus!' : '❌ Belum Lulus (minimal 70%)'}
                    </div>
                    
                    {/* Perfect Score Certificate Message */}
                    {score === course.quizzes.length && (
                      <div className="mt-4 p-4 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 backdrop-blur-sm border-2 border-yellow-500/30 rounded-xl">
                        <div className="text-2xl mb-2">🏆</div>
                        <div className="text-lg font-bold text-yellow-300 mb-1">
                          Selamat! Nilai Sempurna!
                        </div>
                        <div className="text-sm text-yellow-200">
                          Anda akan mendapatkan sertifikat untuk kursus ini!
                        </div>
                        <div className="text-xs text-yellow-300/70 mt-1">
                          Sertifikat akan muncul dalam beberapa detik...
                        </div>
                      </div>
                    )}
                  </div>

                  <h3 className="font-bold mb-4 text-white">📋 Pembahasan:</h3>    
                  {course.quizzes.map((q, i) => (
                    <div key={i} className="mb-4 p-4 bg-gradient-to-br from-gray-700/30 to-gray-800/30 backdrop-blur-sm border border-gray-600/30 rounded-xl">
                      <div className="font-semibold mb-2 text-white">{i + 1}. {q.question}</div>
                      <div className="flex justify-between">
                        <div>
                          <div className={answers[i] === q.answer ? 'text-green-300' : 'text-red-300'}>
                            Jawaban Anda: {answers[i] !== null ? q.options[answers[i]!]?.text : '(Tidak dijawab)'}
                          </div>
                          {answers[i] !== q.answer && (
                            <div className="text-green-300">
                              Jawaban Benar: {q.options[q.answer]?.text}      
                            </div>
                          )}
                        </div>
                        <div className="text-2xl">
                          {answers[i] === q.answer ? '✅' : '❌'}       
                        </div>
                      </div>
                    </div>
                  ))}

                  <div className="mt-6 flex gap-4">
                    <button
                      className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-6 py-3 rounded-xl hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 shadow-lg shadow-cyan-500/30"
                      onClick={() => {setShowQuiz(false); setShowResult(false); setQuizStep(0);}}
                    >
                      Kembali ke Materi
                    </button>
                    <button
                      className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-3 rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all duration-300 transform hover:scale-105 shadow-lg shadow-green-500/30"
                      onClick={() => {
                        setShowQuiz(true);
                        setShowResult(false);
                        setQuizStep(0);
                        setAnswers(Array(course.quizzes.length).fill(null));
                        const timeByLevel = course.level === 'Pemula' ? 90 : course.level === 'Menengah' ? 60 : 45;
                        setTimer(timeByLevel);
                      }}
                    >
                      Ulangi Quiz
                    </button>
                  </div>
                </div>
              )}

              {/* Empty State */}
              {!showQuiz && !showResult && !activeChapterData && (
                <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md rounded-2xl border border-gray-600/30 shadow-2xl p-6 text-center">
                  <div className="text-6xl mb-4 animate-bounce">📚</div>
                  <h3 className="text-xl font-bold mb-2 text-white">Pilih Bab untuk Mulai Belajar</h3>
                  <p className="text-gray-300">Silakan pilih salah satu bab dari menu di sebelah kiri untuk memulai pembelajaran.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Certificate Modal */}
      {showCertificate && certificate && course && (
        <Certificate
          courseTitle={course.title}
          completedDate={new Date().toISOString()}
          courseId={course.id}
          onClose={() => setShowCertificate(false)}
        />
      )}
    </>
  );
}