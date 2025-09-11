import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Header from '../../../components/MainHeader';
import { useAuth } from '../../../contexts/AuthContext';
import { getValidToken } from '../../../utils/tokenUtils';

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

      const response = await fetch('/api/enrollments/me', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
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

  return (
    <>
      <Header />
      
      {/* Course Header */}
      <section className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl font-bold mb-4">{course.title}</h1>
            <p className="text-xl text-blue-200 mb-6">{course.description}</p>
            
            <div className="flex justify-center items-center space-x-6 mb-8">
              <div className="flex items-center space-x-2">
                <span className="text-yellow-400">📊</span>
                <span>Level: {course.level}</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-yellow-400">⏰</span>
                <span>Durasi: {course.duration}</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-yellow-400">📚</span>
                <span>{course.chapters?.length || 0} Bab</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-yellow-400">📝</span>
                <span>{course.quizzes?.length || 0} Quiz</span>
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
      </section>

      {/* Course Content Overview */}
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
    </>
  );
}
