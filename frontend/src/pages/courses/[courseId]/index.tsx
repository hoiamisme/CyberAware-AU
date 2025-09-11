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
      <Header />
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-6xl mx-auto px-4">
          {/* Course Header */}
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">      
            <div className="flex justify-between items-start mb-4">     
              <div>
                <h1 className="text-3xl font-bold mb-2">{course.title}</h1>
                <p className="text-gray-600 mb-4">{course.description}</p>
                <div className="flex gap-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    course.level === 'Pemula' ? 'bg-green-100 text-green-600' :
                    course.level === 'Menengah' ? 'bg-yellow-100 text-yellow-600' :
                    'bg-red-100 text-red-600'
                  }`}>
                    Level: {course.level}
                  </span>
                  <span className="bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-sm">
                    ⏱️ {course.duration}
                  </span>
                  <span className="bg-purple-100 text-purple-600 px-3 py-1 rounded-full text-sm">
                    📚 {course.chapters?.length || 0} Bab
                  </span>
                  <span className="bg-orange-100 text-orange-600 px-3 py-1 rounded-full text-sm">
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

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">       
            {/* Sidebar Chapter Navigation */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-lg p-4 sticky top-4">
                <h3 className="font-bold mb-4">📚 Daftar Materi</h3>       
                
                {/* Course Stats */}
                <div className="mb-4 p-3 bg-gray-50 rounded-lg text-sm">
                  <div className="flex justify-between mb-1">
                    <span>Total Bab:</span>
                    <span className="font-bold">{course.chapters?.length || 0}</span>
                  </div>
                  <div className="flex justify-between mb-1">
                    <span>Quiz:</span>
                    <span className="font-bold">{course.quizzes?.length || 0} soal</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Durasi:</span>
                    <span className="font-bold">{course.duration}</span>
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
                          className={`w-full text-left p-3 mb-2 rounded-lg transition relative ${
                            activeChapter === chapter.id
                              ? 'bg-blue-600 text-white'
                              : canAccess 
                                ? 'bg-gray-100 hover:bg-gray-200'
                                : 'bg-gray-50 text-gray-400 cursor-not-allowed'
                          }`}
                          onClick={() => canAccess ? handleChapterChange(chapter.id) : null}
                          disabled={!canAccess}
                        >
                          <div className="font-medium">
                            Bab {index + 1}
                            {!canAccess && (
                              <span className="ml-2 text-xs bg-yellow-500 text-white px-2 py-1 rounded-full">
                                🔒 Daftar untuk akses
                              </span>
                            )}
                          </div>
                          <div className="text-sm opacity-90">{chapter.title}</div>
                        </button>
                      );
                    })
                ) : (
                  <div className="text-center text-gray-500 py-4">
                    <div className="text-4xl mb-2">📭</div>
                    <p>Materi belum tersedia</p>
                  </div>
                )}

                {/* Progress Display for Enrolled Users */}
                {isAuthenticated && isEnrolled && (
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                    <div className="text-sm font-medium text-blue-800 mb-2">Progress Anda:</div>
                    <div className="w-full bg-blue-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${enrollmentProgress}%` }}
                      ></div>
                    </div>
                    <div className="text-xs text-blue-600 mt-1 text-center">
                      {enrollmentProgress}% selesai
                    </div>
                  </div>
                )}

                {/* Quiz Button */}
                {course.quizzes && course.quizzes.length > 0 && (
                  <button
                    className={`w-full p-3 rounded-lg mt-4 font-bold transition ${
                      canAccessQuiz()
                        ? 'bg-orange-600 text-white hover:bg-orange-700'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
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
                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 mb-6">
                  <div className="flex items-center mb-3">
                    <span className="text-2xl mr-3">🔒</span>
                    <h3 className="text-lg font-bold text-yellow-800">
                      {!isAuthenticated ? 'Login diperlukan' : 'Akses Terbatas - Belum Terdaftar'}
                    </h3>
                  </div>
                  <p className="text-yellow-700 mb-4">
                    {!isAuthenticated 
                      ? 'Anda hanya dapat melihat pratinjau Bab 1. Silakan login dan daftar kursus untuk akses penuh.'
                      : 'Anda hanya dapat melihat pratinjau Bab 1. Daftar kursus ini untuk mengakses semua materi dan quiz.'
                    }
                  </p>
                  {isAuthenticated && !isEnrolled && (
                    <button
                      onClick={handleEnroll}
                      className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                    >
                      🎯 Daftar Kursus Sekarang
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

              {!showQuiz && !showResult && activeChapterData && (       
                <div className="bg-white rounded-xl shadow-lg p-6">     
                  <div className="flex items-center mb-4">
                    <span className="bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-sm font-medium mr-3">
                      Bab {course.chapters?.findIndex(ch => ch.id === activeChapter) + 1 || 1}
                    </span>
                    <h2 className="text-2xl font-bold">{activeChapterData.title}</h2>
                  </div>
                  
                  {/* Video YouTube */}
                  {activeChapterData.videoUrl && (
                    <div className="mb-6">
                      <h3 className="font-bold mb-3 flex items-center">
                        <span className="mr-2">🎥</span>
                        Video Pembelajaran
                      </h3>
                      <div className="relative" style={{ paddingBottom: '56.25%', height: 0 }}>
                        <iframe
                          className="absolute top-0 left-0 w-full h-full rounded-lg shadow-lg"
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
                    <h3 className="font-bold mb-3 flex items-center">
                      <span className="mr-2">📖</span>
                      Materi Pembelajaran
                    </h3>
                    <div className="prose max-w-none">
                      <div 
                        className="text-gray-700 leading-relaxed whitespace-pre-line"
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
                        <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                          <div className="flex items-center">
                            <span className="text-2xl mr-3">🎉</span>
                            <div>
                              <h4 className="font-semibold text-green-800">Selamat! Anda telah menyelesaikan semua materi</h4>
                              <p className="text-green-700 text-sm">Saatnya mengukur pemahaman Anda dengan mengerjakan kuis</p>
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
                      className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 disabled:opacity-50"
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
                    
                    <span className="text-gray-600">
                      {course.chapters?.findIndex(ch => ch.id === activeChapter) + 1 || 1} dari {course.chapters?.length || 0}
                    </span>
                    
                    {(() => {
                      const currentIndex = course.chapters?.findIndex(ch => ch.id === activeChapter) || 0;
                      const isLastChapter = currentIndex === (course.chapters?.length || 0) - 1;
                      
                      if (isLastChapter && course.quizzes && course.quizzes.length > 0) {
                        return (
                          <button
                            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 font-semibold"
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
                            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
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
                    <label className="block font-bold mb-2 flex items-center">
                      <span className="mr-2">📝</span>
                      Catatan Anda:
                    </label>
                    <textarea
                      className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
    </>
  );
}