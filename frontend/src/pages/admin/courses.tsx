// src/pages/admin/courses.tsx
import { useState, useEffect } from 'react';
import Header from '../../components/MainHeader';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/router';
import Link from 'next/link';

interface Course {
  id: number;
  title: string;
  description: string;
  level: string;
  duration: string;
  createdAt: string;
  updatedAt: string;
  chapters: { id: number; title: string; order: number }[];
  quizzes: { id: number; question: string }[];
  _count: {
    chapters: number;
    quizzes: number;
    enrollments: number;
    certificates: number;
  };
}

export default function AdminCourses() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();
  
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  // Fetch courses data
  const fetchCoursesData = async () => {
    try {
      setIsLoading(true);
      setError('');
      
      const token = localStorage.getItem('cyber_token');
      if (!token) {
        setError('No authentication token found');
        return;
      }

      const response = await fetch('/api/admin/courses', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch courses: ${response.status}`);
      }

      const coursesData = await response.json();
      setCourses(coursesData);
    } catch (error) {
      console.error('Error fetching courses:', error);
      setError('Failed to load courses data');
      setCourses([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Redirect if not admin
  useEffect(() => {
    // Don't redirect while still loading authentication
    if (authLoading) return;
    
    if (!isAuthenticated || user?.role !== 'admin') {
      router.push('/dashboard');
      return;
    }
    fetchCoursesData();
  }, [isAuthenticated, user, router, authLoading]);

  // Show loading spinner while checking auth
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== 'admin') {
    return null;
  }

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.level.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const handleDeleteCourse = async (courseId: number) => {
    if (confirm('Apakah Anda yakin ingin menghapus kursus ini?')) {
      try {
        const token = localStorage.getItem('cyber_token');
        const response = await fetch(`/api/admin/courses?id=${courseId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (response.ok) {
          setCourses(courses.filter(c => c.id !== courseId));
          alert('Kursus berhasil dihapus');
        } else {
          alert('Gagal menghapus kursus');
        }
      } catch (error) {
        console.error('Error deleting course:', error);
        alert('Gagal menghapus kursus');
      }
    }
  };

  if (!isAuthenticated || user?.role !== 'admin') {
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-cyan-400 mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading courses data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">❌</div>
          <h2 className="text-2xl font-bold text-white mb-2">Error Loading Data</h2>
          <p className="text-red-400 mb-4">{error}</p>
          <button 
            onClick={fetchCoursesData}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 opacity-30 -z-10">
        <div className="absolute top-20 left-10 w-72 h-72 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
        <div className="absolute top-40 right-20 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-2000"></div>
        <div className="absolute -bottom-32 left-40 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-4000"></div>
      </div>
      
      <Header />
      
      {/* Futuristic Page Header */}
      <section className="relative pt-24 pb-12">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 mb-6 shadow-2xl shadow-cyan-500/50 animate-pulse">
              <span className="text-3xl">🚀</span>
            </div>
            <h1 className="text-6xl font-extrabold mb-4 bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent animate-pulse">
              MANAJEMEN KURSUS
            </h1>
            <p className="text-xl text-cyan-300 font-light tracking-wide">
              Advanced Learning Management System • TNI AU Cyber Division
            </p>
            <div className="w-32 h-1 bg-gradient-to-r from-cyan-500 to-purple-500 mx-auto mt-4 rounded-full"></div>
          </div>
          
          <div className="flex justify-center">
            <Link
              href="/admin/courses/create"
              className="group relative px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl font-bold text-white transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-cyan-500/50 border border-cyan-400/30"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-600 to-blue-700 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <span className="relative z-10 flex items-center">
                <span className="mr-2 text-xl">⚡</span>
                CREATE NEW COURSE
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Futuristic Stats Grid */}
      <section className="py-8 relative z-10">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <div className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md p-6 rounded-2xl border border-cyan-500/30 hover:border-cyan-400 transition-all duration-300 hover:shadow-2xl hover:shadow-cyan-500/20">
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10 text-center">
                <div className="text-4xl mb-2">📊</div>
                <p className="text-4xl font-bold text-cyan-400 mb-1 animate-pulse">{courses.length}</p>
                <p className="text-cyan-300 text-sm uppercase tracking-wider">Total Courses</p>
              </div>
            </div>
            
            <div className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md p-6 rounded-2xl border border-blue-500/30 hover:border-blue-400 transition-all duration-300 hover:shadow-2xl hover:shadow-blue-500/20">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10 text-center">
                <div className="text-4xl mb-2">�</div>
                <p className="text-4xl font-bold text-blue-400 mb-1 animate-pulse">{courses.reduce((sum, c) => sum + c._count.chapters, 0)}</p>
                <p className="text-blue-300 text-sm uppercase tracking-wider">Total Chapters</p>
              </div>
            </div>
            
            <div className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md p-6 rounded-2xl border border-yellow-500/30 hover:border-yellow-400 transition-all duration-300 hover:shadow-2xl hover:shadow-yellow-500/20">
              <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10 text-center">
                <div className="text-4xl mb-2">❓</div>
                <p className="text-4xl font-bold text-yellow-400 mb-1 animate-pulse">{courses.reduce((sum, c) => sum + c._count.quizzes, 0)}</p>
                <p className="text-yellow-300 text-sm uppercase tracking-wider">Total Quizzes</p>
              </div>
            </div>
            
            <div className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md p-6 rounded-2xl border border-purple-500/30 hover:border-purple-400 transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/20">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10 text-center">
                <div className="text-4xl mb-2">👥</div>
                <p className="text-4xl font-bold text-purple-400 mb-1 animate-pulse">{courses.reduce((sum, c) => sum + c._count.enrollments, 0)}</p>
                <p className="text-purple-300 text-sm uppercase tracking-wider">Total Enrollments</p>
              </div>
            </div>
          </div>

          {/* Futuristic Search */}
          <div className="flex justify-center">
            <div className="w-full max-w-4xl">
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-2xl blur opacity-30 group-hover:opacity-50 transition-opacity duration-300"></div>
                <input
                  type="text"
                  placeholder="🔍 Search courses, descriptions, levels..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="relative w-full px-8 py-5 bg-gray-800/50 backdrop-blur-md border border-cyan-500/30 rounded-2xl text-white placeholder-cyan-300 focus:outline-none focus:border-cyan-400 focus:shadow-2xl focus:shadow-cyan-500/20 transition-all duration-300 text-lg"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Futuristic Courses Grid */}
      <section className="py-8 relative z-10">
        <div className="container mx-auto px-4">
          {filteredCourses.length === 0 ? (
            <div className="text-center py-20">
              <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md rounded-3xl shadow-2xl p-12 max-w-2xl mx-auto border border-gray-600/30">
                <div className="text-8xl mb-6">📚</div>
                <h3 className="text-3xl font-bold mb-4 text-white">Belum Ada Kursus</h3>
                <p className="text-gray-300 mb-8 text-lg leading-relaxed">
                  {searchTerm ? 
                    `Tidak ditemukan kursus yang sesuai dengan pencarian "${searchTerm}"` :
                    'Belum ada kursus yang dibuat. Mulai dengan membuat kursus pertama!'
                  }
                </p>
                {!searchTerm && (
                  <Link href="/admin/courses/create">
                    <button className="bg-gradient-to-r from-green-500 to-cyan-500 text-white px-8 py-4 text-lg font-bold rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg">
                      ➕ Buat Kursus Pertama
                    </button>
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-8">
              {filteredCourses.map((course, index) => (
              <div 
                key={course.id} 
                className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md rounded-2xl border border-gray-600/30 hover:border-cyan-400/50 transition-all duration-300 overflow-hidden hover:shadow-2xl hover:shadow-cyan-500/20"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                {/* Hover Glow Effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-purple-500/10 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                
                <div className="relative z-10 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${
                      course.level === 'Pemula' ? 'bg-green-500/20 text-green-400 border-green-500/30' :
                      course.level === 'Menengah' ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' :
                      'bg-red-500/20 text-red-400 border-red-500/30'
                    }`}>
                      {course.level === 'Pemula' ? '🟢 PEMULA' : 
                       course.level === 'Menengah' ? '🟡 MENENGAH' : '🔴 LANJUTAN'}
                    </span>
                    <span className="px-3 py-1 text-xs font-semibold rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30">
                      📅 {new Date(course.createdAt).toLocaleDateString('id-ID')}
                    </span>
                  </div>
                  
                  <h3 className="text-xl font-bold text-white mb-3 group-hover:text-cyan-300 transition-colors duration-300">
                    {course.title}
                  </h3>
                  <p className="text-gray-300 text-sm mb-4 leading-relaxed line-clamp-2">
                    {course.description}
                  </p>
                  
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-cyan-400">� Chapters:</span>
                      <span className="font-medium text-white">{course._count.chapters} chapter{course._count.chapters !== 1 ? 's' : ''}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-cyan-400">❓ Quizzes:</span>
                      <span className="font-medium text-white">{course._count.quizzes} quiz{course._count.quizzes !== 1 ? 'zes' : ''}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-cyan-400">⏱️ Duration:</span>
                      <span className="font-medium text-white">{course.duration}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-cyan-400">👥 Enrollments:</span>
                      <span className="font-medium text-white">{course._count.enrollments} student{course._count.enrollments !== 1 ? 's' : ''}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-cyan-400">🏆 Certificates:</span>
                      <span className="font-medium text-white">{course._count.certificates} issued</span>
                    </div>
                  </div>
                  
                  <div className="flex space-x-3">
                    <Link
                      href={`/admin/courses/edit/${course.id}`}
                      className="flex-1 group relative bg-gradient-to-r from-blue-500 to-blue-600 text-white text-center py-3 rounded-xl text-sm font-semibold transition-all duration-300 hover:from-blue-600 hover:to-blue-700 hover:scale-105 hover:shadow-lg hover:shadow-blue-500/30"
                    >
                      <span className="relative z-10">⚡ Edit</span>
                    </Link>
                    <Link
                      href={`/admin/courses/view/${course.id}`}
                      className="flex-1 group relative bg-gradient-to-r from-green-500 to-green-600 text-white text-center py-3 rounded-xl text-sm font-semibold transition-all duration-300 hover:from-green-600 hover:to-green-700 hover:scale-105 hover:shadow-lg hover:shadow-green-500/30"
                    >
                      <span className="relative z-10">👁️ View</span>
                    </Link>
                    <button
                      onClick={() => handleDeleteCourse(course.id)}
                      className="group relative bg-gradient-to-r from-red-500 to-red-600 text-white px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-300 hover:from-red-600 hover:to-red-700 hover:scale-105 hover:shadow-lg hover:shadow-red-500/30"
                    >
                      <span className="relative z-10">🗑️</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
