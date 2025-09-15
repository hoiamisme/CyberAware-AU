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
  const [showEnrollmentPopup, setShowEnrollmentPopup] = useState(false);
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
      
      const response = await fetch(`/api/enrollments/me`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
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

  const handleNextChapter = () => {
    // Check if user is enrolled
    if (!isAuthenticated || !isEnrolled) {
      setShowEnrollmentPopup(true);
      return;
    }

    // If enrolled, proceed with normal navigation
    const currentIndex = course?.chapters?.findIndex(ch => ch.id === activeChapter) || 0;
    if (currentIndex < (course?.chapters?.length || 0) - 1 && course?.chapters) {
      const nextChapter = course.chapters[currentIndex + 1];
      handleChapterChange(nextChapter.id);
    }
  };

  const handleEnrollNow = () => {
    setShowEnrollmentPopup(false);
    // Redirect to enrollment or registration page
    if (!isAuthenticated) {
      router.push('/login');
    } else {
      // If authenticated but not enrolled, show enrollment option
      // You can implement enrollment logic here
      alert('Fitur pendaftaran akan segera tersedia!');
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
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="text-6xl mb-4">📚</div>
            <h2 className="text-2xl font-bold mb-4">Loading...</h2>
          </div>
        </div>
      </>
    );
  }

  const activeChapterData = course.chapters?.find(ch => ch.id === activeChapter);

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 relative overflow-hidden">
        {/* Animated Futuristic Background */}
        <div className="absolute inset-0 opacity-30 -z-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
          <div className="absolute top-40 right-20 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-2000"></div>
          <div className="absolute -bottom-32 left-40 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-4000"></div>
        </div>
        
        <Header />
        
        <div className="max-w-7xl mx-auto px-6 py-12 relative z-10">
          {/* Course Header */}
          <div className="bg-gradient-to-br from-gray-800/60 to-gray-900/80 backdrop-blur-md rounded-3xl shadow-2xl border border-cyan-500/30 p-8 mb-8">
            <div className="flex justify-between items-start mb-6">
              <div className="flex-1">
                <h1 className="text-4xl md:text-5xl font-extrabold mb-4 bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent animate-pulse">
                  {course.title}
                </h1>
                <p className="text-lg text-cyan-300 font-light mb-6 leading-relaxed">{course.description}</p>
                <div className="flex flex-wrap gap-4">
                  <span className={`px-6 py-3 rounded-2xl font-bold text-sm shadow-lg transform hover:scale-105 transition-all duration-300 ${
                    course.level === 'Pemula' ? 'bg-gradient-to-r from-green-500/30 to-emerald-500/30 text-green-200 border border-green-500/50' :
                    course.level === 'Menengah' ? 'bg-gradient-to-r from-yellow-500/30 to-orange-500/30 text-yellow-200 border border-yellow-500/50' :
                    'bg-gradient-to-r from-red-500/30 to-pink-500/30 text-red-200 border border-red-500/50'
                  }`}>
                    📈 Level: {course.level}
                  </span>
                  <span className="bg-gradient-to-r from-blue-500/30 to-cyan-500/30 text-blue-200 px-6 py-3 rounded-2xl font-bold text-sm border border-blue-500/50 shadow-lg transform hover:scale-105 transition-all duration-300">
                    ⏱️ {course.duration}
                  </span>
                  <span className="bg-gradient-to-r from-purple-500/30 to-indigo-500/30 text-purple-200 px-6 py-3 rounded-2xl font-bold text-sm border border-purple-500/50 shadow-lg transform hover:scale-105 transition-all duration-300">
                    📚 {course.chapters?.length || 0} Bab
                  </span>
                  <span className="bg-gradient-to-r from-orange-500/30 to-red-500/30 text-orange-200 px-6 py-3 rounded-2xl font-bold text-sm border border-orange-500/50 shadow-lg transform hover:scale-105 transition-all duration-300">
                    📝 {course.quizzes?.length || 0} Quiz
                  </span>
                </div>
              </div>
              <Link href="/courses">
                <button className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600">
                  ← Kembali
                </button>
              </Link>
            </div>
          </div>

          {/* Main Layout Grid */}
          <div className="grid lg:grid-cols-4 gap-8">       
            {/* Futuristic Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-gradient-to-br from-gray-800/60 to-gray-900/80 backdrop-blur-md rounded-2xl border border-cyan-500/20 p-6 sticky top-4 shadow-xl">
                <h3 className="text-2xl font-bold text-cyan-300 mb-6 flex items-center gap-3">
                  📚 Daftar Materi
                </h3>       
                
                {/* Futuristic Course Stats */}
                <div className="mb-6 p-4 bg-gradient-to-r from-purple-800/30 to-indigo-800/30 rounded-xl border border-purple-500/40">
                  <div className="flex justify-between mb-3 text-purple-200">
                    <span className="flex items-center gap-2">🎯 Total Bab:</span>
                    <span className="font-bold text-cyan-300">{course.chapters?.length || 0}</span>
                  </div>
                  <div className="flex justify-between mb-3 text-purple-200">
                    <span className="flex items-center gap-2">🧠 Quiz:</span>
                    <span className="font-bold text-cyan-300">{course.quizzes?.length || 0} soal</span>
                  </div>
                  <div className="flex justify-between text-purple-200">
                    <span className="flex items-center gap-2">⏰ Durasi:</span>
                    <span className="font-bold text-cyan-300">{course.duration}</span>
                  </div>
                </div>

                {/* Futuristic Chapter List */}
                <div className="space-y-3 mb-6">
                  {course.chapters && course.chapters.length > 0 ? (
                    course.chapters
                      .sort((a, b) => a.order - b.order)
                      .map((chapter, index) => {
                        const canAccess = canAccessChapter(index);
                        return (
                          <button
                            key={chapter.id}
                            className={`group w-full text-left p-4 rounded-xl transition-all duration-300 relative overflow-hidden ${
                              activeChapter === chapter.id
                                ? 'bg-gradient-to-r from-cyan-500/40 to-blue-500/40 border-cyan-400 shadow-lg'
                                : canAccess 
                                  ? 'bg-gradient-to-r from-gray-700/30 to-gray-800/30 border-gray-600 hover:border-cyan-500/50 hover:shadow-cyan-500/20 hover:shadow-lg'
                                  : 'bg-gradient-to-r from-gray-600/20 to-gray-700/20 border-gray-500/30 cursor-not-allowed opacity-60'
                            } border`}
                            onClick={() => canAccess ? handleChapterChange(chapter.id) : null}
                            disabled={!canAccess}
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 to-purple-500/10 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                            <div className="relative z-10">
                              <div className="flex items-center justify-between mb-2">
                                <span className={`font-bold text-sm ${
                                  activeChapter === chapter.id ? 'text-cyan-200' : 'text-white'
                                }`}>
                                  Bab {index + 1}
                                </span>
                                <div className="flex items-center gap-2">
                                  {!canAccess && (
                                    <span className="bg-yellow-500/80 text-yellow-900 px-2 py-1 rounded-lg text-xs font-bold">
                                      🔒 Terkunci
                                    </span>
                                  )}
                                  {canAccess && activeChapter === chapter.id && (
                                    <span className="bg-cyan-500/80 text-cyan-900 px-2 py-1 rounded-lg text-xs font-bold">
                                      ✨ Aktif
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className={`text-sm leading-relaxed ${
                                activeChapter === chapter.id ? 'text-cyan-100' : 'text-gray-300'
                              }`}>
                                {chapter.title}
                              </div>
                            </div>
                          </button>
                        );
                      })
                  ) : (
                    <div className="text-center text-gray-400 py-8">
                      <div className="text-6xl mb-4 opacity-50">📭</div>
                      <p className="text-lg font-semibold">Materi belum tersedia</p>
                    </div>
                  )}
                </div>

                {/* Futuristic Progress Display */}
                {isAuthenticated && isEnrolled && (
                  <div className="mb-6 p-4 bg-gradient-to-r from-green-800/30 to-emerald-800/30 rounded-xl border border-green-500/40">
                    <div className="text-sm font-bold text-green-200 mb-3 flex items-center gap-2">
                      🎯 Progress Pembelajaran
                    </div>
                    <div className="w-full bg-gray-700/50 rounded-full h-3 mb-2 shadow-inner">
                      <div 
                        className="bg-gradient-to-r from-green-400 to-emerald-500 h-3 rounded-full transition-all duration-500 shadow-lg"
                        style={{ width: `${enrollmentProgress}%` }}
                      ></div>
                    </div>
                    <div className="text-xs text-green-300 font-bold text-center">
                      {enrollmentProgress}% Complete
                    </div>
                  </div>
                )}

                {/* Futuristic Quiz Button */}
                {course.quizzes && course.quizzes.length > 0 && (
                  <button
                    className={`w-full p-4 rounded-xl font-bold transition-all duration-300 transform hover:scale-105 ${
                      canAccessQuiz()
                        ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white hover:from-orange-600 hover:to-red-700 shadow-xl border border-orange-400/50'
                        : 'bg-gradient-to-r from-gray-600/30 to-gray-700/30 text-gray-400 cursor-not-allowed border border-gray-500/30'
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
                      <div className="flex items-center justify-center gap-3">
                        <span className="text-2xl">🎯</span>
                        <span>Mulai Quiz Final</span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center gap-3">
                        <span className="text-2xl">🔒</span>
                        <span>Quiz Terkunci</span>
                      </div>
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Main Content Area */}
            <div className="lg:col-span-3">
              {/* Futuristic Access Notice */}
              {(!isAuthenticated || !isEnrolled) && (
                <div className="bg-gradient-to-br from-yellow-800/40 to-orange-800/40 backdrop-blur-md border border-yellow-500/50 rounded-2xl p-8 mb-8 shadow-xl">
                  <div className="flex items-center mb-4">
                    <span className="text-4xl mr-4 animate-pulse">🔒</span>
                    <h3 className="text-2xl font-bold text-yellow-200">
                      {!isAuthenticated ? '⚡ Login Diperlukan' : '🚀 Akses Premium Terbatas'}
                    </h3>
                  </div>
                  <p className="text-yellow-100 mb-6 text-lg leading-relaxed">
                    {!isAuthenticated 
                      ? 'Rasakan kekuatan pembelajaran cyber security! Login dan daftar untuk mengakses seluruh materi eksklusif.'
                      : 'Unlock semua chapter dan quiz premium! Daftar sekarang untuk pengalaman belajar yang tak terbatas.'
                    }
                  </p>
                  {isAuthenticated && !isEnrolled && (
                    <button
                      onClick={handleEnroll}
                      className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white px-8 py-4 rounded-2xl font-bold hover:from-blue-600 hover:to-cyan-700 transform hover:scale-105 transition-all duration-300 shadow-xl border border-blue-400/50"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">🎯</span>
                        <span>Daftar Kursus Premium</span>
                      </div>
                    </button>
                  )}
                  {!isAuthenticated && (
                    <Link href="/login">
                      <button className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
                        🔑 Login Sekarang
                      </button>
                    </Link>
                  )}
                </div>
              )}

              {/* Futuristic Chapter Content Display */}
              {!showQuiz && !showResult && activeChapterData && (       
                <div className="bg-gradient-to-br from-gray-800/60 to-gray-900/80 backdrop-blur-md rounded-2xl border border-cyan-500/20 p-8 shadow-xl">     
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-4">
                      <span className="bg-gradient-to-r from-cyan-500/30 to-blue-500/30 text-cyan-200 px-6 py-3 rounded-2xl text-sm font-bold border border-cyan-500/50">
                        Bab {course.chapters?.findIndex(ch => ch.id === activeChapter) + 1 || 1}
                      </span>
                      <h2 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                        {activeChapterData.title}
                      </h2>
                    </div>
                  </div>
                  
                  {/* Futuristic Video Section */}
                  {activeChapterData.videoUrl && (
                    <div className="mb-8">
                      <h3 className="text-xl font-bold text-cyan-300 mb-4 flex items-center gap-3">
                        <span className="text-2xl">🎥</span>
                        Video Pembelajaran
                      </h3>
                      <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-cyan-500/30">
                        <div className="relative" style={{ paddingBottom: '56.25%', height: 0 }}>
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
                    </div>
                  )}

                  {/* Futuristic Chapter Content */}
                  <div className="mb-8">
                    <h3 className="text-xl font-bold text-cyan-300 mb-6 flex items-center gap-3">
                      <span className="text-2xl">📖</span>
                      Materi Pembelajaran
                    </h3>
                    <div className="bg-gradient-to-br from-gray-700/40 to-gray-800/40 rounded-xl p-6 border border-gray-600/50">
                      <div className="text-gray-300 leading-relaxed text-base whitespace-pre-line">
                        {cleanMarkdownForDisplay(activeChapterData.content)}
                      </div>
                    </div>
                  </div>

                  {/* Futuristic Completion Message */}
                  {(() => {
                    const currentIndex = course.chapters?.findIndex(ch => ch.id === activeChapter) || 0;
                    const isLastChapter = currentIndex === (course.chapters?.length || 0) - 1;
                    
                    if (isLastChapter && course.quizzes && course.quizzes.length > 0) {
                      return (
                        <div className="mb-8 p-6 bg-gradient-to-r from-green-800/40 to-emerald-800/40 border border-green-500/50 rounded-2xl backdrop-blur-sm">
                          <div className="flex items-center gap-4">
                            <span className="text-4xl animate-bounce">🎉</span>
                            <div>
                              <h4 className="text-xl font-bold text-green-200 mb-2">Selamat! Mission Complete!</h4>
                              <p className="text-green-300 text-lg">Saatnya test your skills dengan quiz premium</p>
                            </div>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  })()}

                  {/* Futuristic Navigation Buttons */}
                  <div className="flex justify-between items-center mb-6">
                    <button
                      className="flex items-center gap-3 bg-gradient-to-r from-gray-600/30 to-gray-700/30 text-gray-300 px-6 py-4 rounded-xl hover:from-gray-500/40 hover:to-gray-600/40 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 border border-gray-500/40"
                      disabled={course.chapters?.findIndex(ch => ch.id === activeChapter) === 0}
                      onClick={() => {
                        const currentIndex = course.chapters?.findIndex(ch => ch.id === activeChapter) || 0;
                        if (currentIndex > 0 && course.chapters) {
                          setActiveChapter(course.chapters[currentIndex - 1].id);
                        }
                      }}
                    >
                      <span className="text-xl">⬅️</span>
                      <span className="font-bold">Bab Sebelumnya</span>
                    </button>
                    
                    <span className="px-4 py-2 bg-gradient-to-r from-purple-500/30 to-indigo-500/30 text-purple-200 rounded-xl font-bold text-sm border border-purple-500/40">
                      {course.chapters?.findIndex(ch => ch.id === activeChapter) + 1 || 1} dari {course.chapters?.length || 0}
                    </span>
                    
                    {(() => {
                      const currentIndex = course.chapters?.findIndex(ch => ch.id === activeChapter) || 0;
                      const isLastChapter = currentIndex === (course.chapters?.length || 0) - 1;
                      
                      if (isLastChapter && course.quizzes && course.quizzes.length > 0) {
                        return (
                          <button
                            className="flex items-center gap-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-4 rounded-xl hover:from-green-600 hover:to-emerald-700 font-bold transform hover:scale-105 transition-all duration-300 shadow-xl"
                            onClick={() => {
                              setShowQuiz(true);
                              setShowResult(false);
                              setQuizStep(0);
                              setAnswers(Array(course.quizzes.length).fill(null));
                              const timeByLevel = course.level === 'Pemula' ? 90 : course.level === 'Menengah' ? 60 : 45;
                              setTimer(timeByLevel);
                            }}
                          >
                            <span className="text-xl">🎯</span>
                            <span>Start Quiz Challenge</span>
                          </button>
                        );
                      } else {
                        const isBlocked = !isAuthenticated || !isEnrolled;
                        return (
                          <button
                            className={`flex items-center gap-3 px-6 py-4 rounded-xl font-bold transform transition-all duration-300 shadow-xl ${
                              isBlocked 
                                ? 'bg-gradient-to-r from-gray-500 to-gray-600 text-gray-300 hover:from-gray-600 hover:to-gray-700 cursor-pointer' 
                                : isLastChapter
                                  ? 'bg-gradient-to-r from-blue-500 to-cyan-600 text-white hover:from-blue-600 hover:to-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed'
                                  : 'bg-gradient-to-r from-blue-500 to-cyan-600 text-white hover:from-blue-600 hover:to-cyan-700 hover:scale-105'
                            }`}
                            disabled={!isBlocked && isLastChapter}
                            onClick={handleNextChapter}
                          >
                            {isBlocked && (
                              <span className="text-xl">🔒</span>
                            )}
                            <span>{isBlocked ? 'Daftar Kursus' : 'Next Chapter'}</span>
                            <span className="text-xl">{isBlocked ? '📚' : '➡️'}</span>
                          </button>
                        );
                      }
                    })()}
                  </div>

                  {/* Futuristic User Notes */}
                  <div className="mt-8 bg-gradient-to-br from-purple-800/20 to-indigo-800/20 rounded-xl p-6 border border-purple-500/30">
                    <h3 className="text-xl font-bold text-purple-300 mb-4 flex items-center gap-2">
                      <span className="text-2xl">📝</span>
                      Personal Notes
                    </h3>
                    <textarea
                      className="w-full bg-gray-800/50 text-gray-200 rounded-xl p-4 border border-purple-500/40 focus:border-purple-400 focus:outline-none resize-none transition-all duration-300 placeholder-gray-400"
                      rows={4}
                      value={userNotes[activeChapterData.id] || ''}     
                      onChange={e => setUserNotes({ ...userNotes, [activeChapterData.id]: e.target.value })}
                      placeholder="Write your thoughts and notes for this chapter..." 
                    />
                  </div>
                </div>
              )}

              {/* Quiz Section */}
              {showQuiz && !showResult && course.quizzes && course.quizzes.length > 0 && (
                <div className="bg-white rounded-xl shadow-lg p-6">     
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <h2 className="text-2xl font-bold">📝 Quiz Final - {course.title}</h2>
                      <div className={`text-lg font-bold ${timer <= 10 ? 'text-red-600' : 'text-blue-600'}`}>
                        ⏰ {timer}s
                      </div>
                    </div>
                    <div className="text-sm text-gray-600">
                      Soal {quizStep + 1} dari {course.quizzes.length}     
                    </div>
                  </div>

                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-4">{course.quizzes[quizStep]?.question}</h3>
                    <div className="space-y-3">
                      {course.quizzes[quizStep]?.options?.map((option, idx) => (
                        <button
                          key={idx}
                          className={`w-full text-left p-4 rounded-lg border-2 transition ${
                            answers[quizStep] === idx
                              ? 'border-blue-600 bg-blue-50'
                              : 'border-gray-200 hover:border-blue-300' 
                          }`}
                          onClick={() => handleAnswer(idx)}
                        >
                          {option.text}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700"
                    onClick={nextQuestion}
                  >
                    {quizStep < course.quizzes.length - 1 ? 'Soal Berikutnya →' : 'Selesai & Lihat Hasil'}
                  </button>
                </div>
              )}

              {/* Quiz Results */}
              {showResult && course.quizzes && (
                <div className="bg-white rounded-xl shadow-lg p-6">     
                  <h2 className="text-2xl font-bold mb-4">🎉 Hasil Quiz</h2>
                  <div className="mb-6 text-center">
                    <div className="text-4xl font-bold mb-2 text-blue-600">
                      {score} / {course.quizzes.length}
                    </div>
                    <div className="text-lg">
                      Skor: {Math.round((score / course.quizzes.length) * 100)}%
                    </div>
                    <div className={`text-sm mt-2 ${
                      (score / course.quizzes.length) >= 0.7 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {(score / course.quizzes.length) >= 0.7 ? '✅ Lulus!' : '❌ Belum Lulus (minimal 70%)'}
                    </div>
                    
                    {/* Perfect Score Certificate Message */}
                    {score === course.quizzes.length && (
                      <div className="mt-4 p-4 bg-gradient-to-r from-yellow-100 to-orange-100 border-2 border-yellow-300 rounded-lg">
                        <div className="text-2xl mb-2">🏆</div>
                        <div className="text-lg font-bold text-yellow-700 mb-1">
                          Selamat! Nilai Sempurna!
                        </div>
                        <div className="text-sm text-yellow-600">
                          Anda akan mendapatkan sertifikat untuk kursus ini!
                        </div>
                        <div className="text-xs text-yellow-500 mt-1">
                          Sertifikat akan muncul dalam beberapa detik...
                        </div>
                      </div>
                    )}
                  </div>

                  <h3 className="font-bold mb-4">📋 Pembahasan:</h3>    
                  {course.quizzes.map((q, i) => (
                    <div key={i} className="mb-4 p-4 border rounded-lg">
                      <div className="font-semibold mb-2">{i + 1}. {q.question}</div>
                      <div className="flex justify-between">
                        <div>
                          <div className={answers[i] === q.answer ? 'text-green-600' : 'text-red-600'}>
                            Jawaban Anda: {answers[i] !== null ? q.options[answers[i]!]?.text : '(Tidak dijawab)'}
                          </div>
                          {answers[i] !== q.answer && (
                            <div className="text-green-600">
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
                      className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
                      onClick={() => {setShowQuiz(false); setShowResult(false); setQuizStep(0);}}
                    >
                      Kembali ke Materi
                    </button>
                    <button
                      className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700"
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
                <div className="bg-white rounded-xl shadow-lg p-6 text-center">
                  <div className="text-6xl mb-4">📚</div>
                  <h3 className="text-xl font-bold mb-2">Pilih Bab untuk Mulai Belajar</h3>
                  <p className="text-gray-600">Silakan pilih salah satu bab dari menu di sebelah kiri untuk memulai pembelajaran.</p>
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

      {/* Enrollment Popup Modal */}
      {showEnrollmentPopup && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-8 max-w-md w-full border border-cyan-500/30 shadow-2xl animate-in zoom-in duration-300">
            <div className="text-center">
              <div className="text-6xl mb-4">🔒</div>
              <h3 className="text-2xl font-bold text-white mb-3">Kursus Terkunci</h3>
              <p className="text-gray-300 mb-6 leading-relaxed">
                Untuk mengakses bab selanjutnya, Anda perlu mendaftar kursus ini terlebih dahulu.
              </p>
              
              <div className="flex flex-col gap-3">
                <button
                  onClick={handleEnrollNow}
                  className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white py-3 px-6 rounded-xl font-bold hover:from-cyan-600 hover:to-blue-700 transform hover:scale-105 transition-all duration-300 shadow-lg"
                >
                  {!isAuthenticated ? 'Login & Daftar Kursus' : 'Daftar Kursus Sekarang'}
                </button>
                
                <button
                  onClick={() => setShowEnrollmentPopup(false)}
                  className="w-full bg-gradient-to-r from-gray-600 to-gray-700 text-gray-200 py-3 px-6 rounded-xl font-bold hover:from-gray-500 hover:to-gray-600 transition-all duration-300"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}