// src/pages/admin/courses.tsx
import { useState, useEffect } from 'react';
import Header from '../../components/Header';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/router';
import Link from 'next/link';

interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  level: 'Dasar' | 'Menengah' | 'Lanjutan';
  status: 'draft' | 'published' | 'archived';
  enrolledStudents: number;
  completionRate: number;
  createdDate: string;
  instructor: string;
  duration: string;
}

export default function AdminCourses() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  
  const [courses, setCourses] = useState<Course[]>([
    {
      id: '1',
      title: 'Keamanan Siber Dasar',
      description: 'Pengenalan konsep-konsep dasar keamanan siber untuk personel TNI AU',
      category: 'Cyber Security',
      level: 'Dasar',
      status: 'published',
      enrolledStudents: 89,
      completionRate: 78,
      createdDate: '2025-01-15',
      instructor: 'Mayor Dr. Cyber Expert',
      duration: '4 minggu'
    },
    {
      id: '2',
      title: 'Forensik Digital Lanjutan',
      description: 'Teknik investigasi dan analisis bukti digital tingkat lanjut',
      category: 'Digital Forensics',
      level: 'Lanjutan',
      status: 'published',
      enrolledStudents: 45,
      completionRate: 65,
      createdDate: '2025-02-01',
      instructor: 'Kolonel Forensik Specialist',
      duration: '6 minggu'
    },
    {
      id: '3',
      title: 'Keamanan Jaringan Militer',
      description: 'Proteksi infrastruktur jaringan dan sistem komunikasi militer',
      category: 'Network Security',
      level: 'Menengah',
      status: 'draft',
      enrolledStudents: 0,
      completionRate: 0,
      createdDate: '2025-08-15',
      instructor: 'Mayor Network Admin',
      duration: '5 minggu'
    }
  ]);

  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  // Redirect if not admin
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      router.push('/dashboard');
    }
  }, [isAuthenticated, user, router]);

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.instructor.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'all' || course.status === filter;
    return matchesSearch && matchesFilter;
  });

  const handleStatusChange = (courseId: string, newStatus: 'draft' | 'published' | 'archived') => {
    setCourses(courses.map(c => c.id === courseId ? { ...c, status: newStatus } : c));
  };

  const handleDeleteCourse = (courseId: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus kursus ini?')) {
      setCourses(courses.filter(c => c.id !== courseId));
    }
  };

  if (!isAuthenticated || user?.role !== 'admin') {
    return null;
  }

  return (
    <>
      <Header />
      
      {/* Page Header */}
      <section className="bg-gradient-to-r from-green-600 via-green-700 to-green-800 text-white py-8">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Manajemen Kursus</h1>
              <p className="text-green-200">Kelola semua kursus dan materi pembelajaran</p>
            </div>
            <Link
              href="/admin/courses/create"
              className="bg-white text-green-700 px-6 py-2 rounded-lg font-semibold hover:bg-green-50 transition-colors"
            >
              ➕ Buat Kursus Baru
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="py-6 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-6 mb-6">
            <div className="bg-white p-4 rounded-lg shadow">
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">{courses.length}</p>
                <p className="text-gray-600 text-sm">Total Kursus</p>
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow">
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">{courses.filter(c => c.status === 'published').length}</p>
                <p className="text-gray-600 text-sm">Dipublikasi</p>
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow">
              <div className="text-center">
                <p className="text-2xl font-bold text-yellow-600">{courses.filter(c => c.status === 'draft').length}</p>
                <p className="text-gray-600 text-sm">Draft</p>
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow">
              <div className="text-center">
                <p className="text-2xl font-bold text-purple-600">{courses.reduce((sum, c) => sum + c.enrolledStudents, 0)}</p>
                <p className="text-gray-600 text-sm">Total Peserta</p>
              </div>
            </div>
          </div>

          {/* Filters and Search */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div className="flex-1 max-w-md">
              <input
                type="text"
                placeholder="Cari kursus, kategori, atau instruktur..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
              />
            </div>
            <div className="flex space-x-4">
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
              >
                <option value="all">Semua Status</option>
                <option value="published">Dipublikasi</option>
                <option value="draft">Draft</option>
                <option value="archived">Diarsipkan</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Courses Grid */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredCourses.map((course) => (
              <div key={course.id} className="bg-white rounded-lg shadow-lg overflow-hidden">
                <div className={`h-2 ${
                  course.status === 'published' ? 'bg-green-500' :
                  course.status === 'draft' ? 'bg-yellow-500' :
                  'bg-gray-500'
                }`}></div>
                
                <div className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      course.level === 'Dasar' ? 'bg-green-100 text-green-800' :
                      course.level === 'Menengah' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {course.level}
                    </span>
                    <select
                      value={course.status}
                      onChange={(e) => handleStatusChange(course.id, e.target.value as any)}
                      className={`px-2 py-1 text-xs rounded border-0 ${
                        course.status === 'published' ? 'bg-green-100 text-green-800' :
                        course.status === 'draft' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                  
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">{course.title}</h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{course.description}</p>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Kategori:</span>
                      <span className="font-medium">{course.category}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Instruktur:</span>
                      <span className="font-medium">{course.instructor}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Durasi:</span>
                      <span className="font-medium">{course.duration}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Peserta:</span>
                      <span className="font-medium">{course.enrolledStudents} orang</span>
                    </div>
                  </div>
                  
                  {course.status === 'published' && (
                    <div className="mb-4">
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-gray-500">Completion Rate:</span>
                        <span className="font-medium">{course.completionRate}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-green-600 h-2 rounded-full" 
                          style={{width: `${course.completionRate}%`}}
                        ></div>
                      </div>
                    </div>
                  )}
                  
                  <div className="flex space-x-2">
                    <Link
                      href={`/admin/courses/edit/${course.id}`}
                      className="flex-1 bg-blue-600 text-white text-center py-2 rounded-lg text-sm hover:bg-blue-700 transition-colors"
                    >
                      ✏️ Edit
                    </Link>
                    <Link
                      href={`/admin/courses/view/${course.id}`}
                      className="flex-1 bg-green-600 text-white text-center py-2 rounded-lg text-sm hover:bg-green-700 transition-colors"
                    >
                      👁️ View
                    </Link>
                    <button
                      onClick={() => handleDeleteCourse(course.id)}
                      className="bg-red-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-red-700 transition-colors"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredCourses.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-400 text-6xl mb-4">📚</div>
              <h3 className="text-xl font-semibold text-gray-600 mb-2">Tidak ada kursus ditemukan</h3>
              <p className="text-gray-500">Coba ubah filter atau kata kunci pencarian</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
