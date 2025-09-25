import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Header from '../../../components/MainHeader';
import { useAuth } from '../../../contexts/AuthContext';
import { getValidToken } from '../../../utils/tokenUtils';
import { getLevelLabel } from '../../../utils/courseUtils';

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
}

interface Quiz {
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

export default function CourseOverview() {
  const router = useRouter();
  const { courseId } = router.query;
  const { user, isAuthenticated } = useAuth();
  
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [enrolling, setEnrolling] = useState(false);

  // Function to check if user can access chapter content
  const canAccessChapter = (chapterIndex: number) => {
    if (!isAuthenticated) return chapterIndex === 0; // Non-authenticated users can only see chapter 1
    if (!isEnrolled) return chapterIndex === 0; // Non-enrolled users can only see chapter 1
    return true; // Enrolled users can access all chapters
  };

  const fetchCourse = useCallback(async () => {
    try {
      const response = await fetch(`/api/courses/${courseId}`);
      if (response.ok) {
        const data = await response.json();
        setCourse(data);
      }
    } catch (error) {
      console.error('Error fetching course:', error);
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  const checkEnrollment = useCallback(async () => {
    try {
      const token = getValidToken();
      if (!token) {
        console.error('No valid token for enrollment check');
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
        const enrolled = enrollments.some((e: any) => e.courseId === parseInt(courseId as string));
        setIsEnrolled(enrolled);
      }
    } catch (error) {
      console.error('Error checking enrollment:', error);
    }
  }, [courseId]);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    if (courseId) {
      fetchCourse();
      checkEnrollment();
    }
  }, [courseId, isAuthenticated, fetchCourse, checkEnrollment, router]);

  const handleEnroll = async () => {
    if (!course || enrolling) return;
    
    setEnrolling(true);
    try {
      const token = getValidToken();
      if (!token) {
        console.error('No valid token for enrollment');
        alert('Token tidak valid');
        setEnrolling(false);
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
        alert('Berhasil mendaftar ke kursus!');
      } else {
        throw new Error('Failed to enroll');
      }
    } catch (error) {
      console.error('Error enrolling:', error);
      alert('Gagal mendaftar ke kursus. Silakan coba lagi.');
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 relative overflow-hidden">
        <div className="absolute inset-0 opacity-30 -z-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
          <div className="absolute top-40 right-20 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-2000"></div>
        </div>
        <Header />
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center bg-gradient-to-br from-gray-800/60 to-gray-900/80 backdrop-blur-md rounded-2xl border border-cyan-500/30 p-12 shadow-2xl">
            <div className="w-20 h-20 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
            <p className="text-2xl text-cyan-300 font-bold animate-pulse">Loading Course Overview...</p>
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
            <Link href="/courses">
              <button className="inline-flex items-center gap-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-8 py-4 rounded-2xl font-bold hover:from-cyan-600 hover:to-blue-700 transform hover:scale-105 transition-all duration-300 shadow-xl">
                <span className="text-xl">⬅️</span>
                <span>Back to Courses</span>
              </button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 relative overflow-hidden">
      {/* Futuristic Background Effects */}
      <div className="absolute inset-0 opacity-30 -z-10">
        <div className="absolute top-20 left-10 w-72 h-72 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
        <div className="absolute top-40 right-20 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-2000"></div>
        <div className="absolute -bottom-32 left-40 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-4000"></div>
      </div>
      
      <Header />
      
      {/* Futuristic Course Header */}
      <section className="relative z-10 py-20">
        <div className="container mx-auto px-6">
          <div className="max-w-5xl mx-auto">
            <div className="bg-gradient-to-br from-gray-800/60 to-gray-900/80 backdrop-blur-md rounded-3xl shadow-2xl border border-cyan-500/30 p-12">
              <div className="text-center mb-10">
                <h1 className="text-5xl md:text-6xl font-extrabold mb-6 bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent animate-pulse">
                  {course.title}
                </h1>
                <p className="text-2xl text-cyan-300 font-light leading-relaxed max-w-3xl mx-auto">
                  {course.description}
                </p>
              </div>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 backdrop-blur-sm rounded-2xl p-6 border border-yellow-500/40 text-center">
                  <div className="text-4xl mb-3">📊</div>
                  <div className="text-yellow-200 font-bold mb-1">Difficulty</div>
                  <div className="text-cyan-300 text-xl font-semibold">{getLevelLabel(course.level)}</div>
                </div>
                <div className="bg-gradient-to-r from-blue-500/20 to-cyan-500/20 backdrop-blur-sm rounded-2xl p-6 border border-blue-500/40 text-center">
                  <div className="text-4xl mb-3">⏰</div>
                  <div className="text-blue-200 font-bold mb-1">Duration</div>
                  <div className="text-cyan-300 text-xl font-semibold">{course.duration}</div>
                </div>
                <div className="bg-gradient-to-r from-purple-500/20 to-indigo-500/20 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/40 text-center">
                  <div className="text-4xl mb-3">📚</div>
                  <div className="text-purple-200 font-bold mb-1">Chapters</div>
                  <div className="text-cyan-300 text-xl font-semibold">{course.chapters?.length || 0}</div>
                </div>
                <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 backdrop-blur-sm rounded-2xl p-6 border border-green-500/40 text-center">
                  <div className="text-4xl mb-3">📝</div>
                  <div className="text-green-200 font-bold mb-1">Assessments</div>
                  <div className="text-cyan-300 text-xl font-semibold">{course.quizzes?.length || 0}</div>
                </div>
              </div>

            {/* Action Buttons */}
            <div className="flex justify-center space-x-4">
              {!isEnrolled ? (
                <button
                  onClick={handleEnroll}
                  disabled={enrolling}
                  className="px-8 py-4 bg-yellow-500 text-blue-900 rounded-lg font-bold text-lg hover:bg-yellow-400 transform hover:scale-105 transition-all duration-300 disabled:opacity-50"
                >
                  {enrolling ? '⏳ Mendaftar...' : '🚀 Daftar Kursus'}
                </button>
              ) : (
                <div className="flex space-x-4">
                  <div className="flex items-center text-green-300 font-semibold text-lg">
                    ✅ Anda sudah terdaftar
                  </div>
                  <Link href={`/courses/${course.id}/learn`}>
                    <button className="px-8 py-4 bg-green-600 text-white rounded-lg font-bold text-lg hover:bg-green-700 transform hover:scale-105 transition-all duration-300">
                      📚 Mulai Belajar
                    </button>
                  </Link>
                </div>
              )}
              
              <Link href="/courses">
                <button className="px-6 py-4 bg-transparent border-2 border-white text-white rounded-lg font-semibold hover:bg-white hover:text-blue-900 transition-all duration-300">
                  ← Kembali ke Daftar Kursus
                </button>
              </Link>
            </div>
            </div>
          </div>
        </div>
      </section>      {/* Course Content Overview */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12">
              
              {/* Course Syllabus */}
              <div className="bg-white rounded-xl shadow-lg p-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">📚 Silabus Kursus</h2>
                
                {course.chapters && course.chapters.length > 0 ? (
                  <div className="space-y-4">
                    {course.chapters.map((chapter, index) => {
                      const canAccess = canAccessChapter(index);
                      return (
                        <div 
                          key={chapter.id} 
                          className={`border rounded-lg p-4 ${
                            canAccess ? 'border-gray-200' : 'border-gray-100 bg-gray-50'
                          }`}
                        >
                          <div className="flex items-start space-x-3">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm ${
                              canAccess 
                                ? 'bg-blue-100 text-blue-600' 
                                : 'bg-gray-100 text-gray-400'
                            }`}>
                              {canAccess ? (index + 1) : '🔒'}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between mb-2">
                                <h3 className={`font-semibold ${
                                  canAccess ? 'text-gray-800' : 'text-gray-400'
                                }`}>
                                  {chapter.title}
                                </h3>
                                {!canAccess && (
                                  <span className="text-xs bg-yellow-100 text-yellow-600 px-2 py-1 rounded-full">
                                    Daftar untuk akses
                                  </span>
                                )}
                              </div>
                              <p className={`text-sm line-clamp-2 ${
                                canAccess ? 'text-gray-600' : 'text-gray-400'
                              }`}>
                                {canAccess 
                                  ? chapter.content.substring(0, 100) + '...'
                                  : 'Konten tersedia setelah mendaftar kursus...'
                                }
                              </p>
                              {chapter.videoUrl && canAccess && (
                                <div className="mt-2 text-blue-600 text-sm">
                                  🎥 Termasuk video pembelajaran
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    Belum ada materi yang tersedia
                  </div>
                )}
              </div>

              {/* Course Info */}
              <div className="space-y-8">
                {/* Prerequisites */}
                <div className="bg-white rounded-xl shadow-lg p-8">
                  <h2 className="text-2xl font-bold text-gray-800 mb-6">📋 Persyaratan</h2>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <span className="text-green-600">✅</span>
                      <span>Akses internet yang stabil</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="text-green-600">✅</span>
                      <span>Motivasi untuk belajar</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="text-green-600">✅</span>
                      <span>Pengetahuan dasar komputer</span>
                    </div>
                  </div>
                </div>

                {/* What You'll Learn */}
                <div className="bg-white rounded-xl shadow-lg p-8">
                  <h2 className="text-2xl font-bold text-gray-800 mb-6">🎯 Yang Akan Anda Pelajari</h2>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <span className="text-blue-600">🔹</span>
                      <span>Konsep dasar keamanan siber</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="text-blue-600">🔹</span>
                      <span>Teknik-teknik proteksi data</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="text-blue-600">🔹</span>
                      <span>Identifikasi ancaman cyber</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="text-blue-600">🔹</span>
                      <span>Best practices keamanan</span>
                    </div>
                  </div>
                </div>

                {/* Certificate */}
                <div className="bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-xl p-8 text-center">
                  <div className="text-6xl mb-4">🏆</div>
                  <h3 className="text-xl font-bold text-yellow-900 mb-2">Sertifikat Digital</h3>
                  <p className="text-yellow-800">
                    Dapatkan sertifikat resmi dari TNI AU setelah menyelesaikan semua materi dan quiz
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}