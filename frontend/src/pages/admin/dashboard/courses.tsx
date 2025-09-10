// src/pages/admin/dashboard/courses.tsx
import { useState, useEffect } from 'react';
import MainHeader from '../../../components/MainHeader';
import { useAuth } from '../../../contexts/AuthContext';
import { useRouter } from 'next/router';
import Link from 'next/link';

interface Course {
  id: number;
  title: string;
  category: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  status: 'published' | 'draft' | 'archived';
  enrollments: number;
  completions: number;
  createdDate: string;
  lastUpdated: string;
  instructor: string;
}

export default function AdminCoursesDetail() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  
  const [courses, setCourses] = useState<Course[]>([
    {
      id: 1,
      title: "Dasar-dasar Cyber Security",
      category: "Fundamental",
      level: "Beginner",
      duration: "2 hours",
      status: "published",
      enrollments: 45,
      completions: 32,
      createdDate: "2024-11-01",
      lastUpdated: "2024-12-15",
      instructor: "Dr. Andi Surya"
    },
    {
      id: 2,
      title: "Network Security Essentials",
      category: "Network",
      level: "Intermediate",
      duration: "3 hours",
      status: "published",
      enrollments: 38,
      completions: 25,
      createdDate: "2024-11-15",
      lastUpdated: "2025-01-10",
      instructor: "Prof. Budi Rahman"
    },
    {
      id: 3,
      title: "Digital Forensics Analysis",
      category: "Forensics",
      level: "Advanced",
      duration: "4 hours",
      status: "published",
      enrollments: 22,
      completions: 15,
      createdDate: "2024-12-01",
      lastUpdated: "2025-02-01",
      instructor: "Dr. Sari Dewi"
    },
    {
      id: 4,
      title: "Incident Response Planning",
      category: "Response",
      level: "Intermediate",
      duration: "2.5 hours",
      status: "published",
      enrollments: 31,
      completions: 20,
      createdDate: "2024-12-10",
      lastUpdated: "2025-01-20",
      instructor: "Mayor Hendra K."
    },
    {
      id: 5,
      title: "Advanced Malware Analysis",
      category: "Analysis",
      level: "Advanced",
      duration: "5 hours",
      status: "draft",
      enrollments: 0,
      completions: 0,
      createdDate: "2025-01-15",
      lastUpdated: "2025-02-20",
      instructor: "Dr. Ahmad Wijaya"
    }
  ]);

  const [stats, setStats] = useState({
    totalCourses: 12,
    publishedCourses: 9,
    draftCourses: 2,
    archivedCourses: 1,
    totalEnrollments: 456,
    avgCompletionRate: 68
  });

  // Redirect if not admin
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      router.push('/dashboard');
    }
  }, [isAuthenticated, user, router]);

  if (!isAuthenticated || user?.role !== 'admin') {
    return null;
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'draft': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'archived': return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'Beginner': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'Intermediate': return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
      case 'Advanced': return 'bg-red-500/20 text-red-400 border-red-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  return (
    <>
      <MainHeader />
      
      <section className="relative min-h-screen bg-gradient-to-br from-slate-900 via-emerald-900 to-slate-800 text-white overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-4 h-4 bg-emerald-400 rounded-full animate-ping opacity-70"></div>
          <div className="absolute top-40 right-32 w-6 h-6 bg-green-400 rounded-full animate-pulse opacity-50"></div>
          <div className="absolute bottom-40 left-16 w-3 h-3 bg-teal-400 rounded-full animate-bounce opacity-60"></div>
        </div>
        
        <div className="container mx-auto px-6 pt-32 pb-16 relative z-10">
          {/* Header */}
          <div className="mb-12">
            <div className="flex items-center justify-between mb-8">
              <div>
                <Link href="/admin/dashboard" className="inline-flex items-center text-emerald-400 hover:text-emerald-300 transition-colors mb-4">
                  <span className="mr-2">←</span>
                  Back to Dashboard
                </Link>
                <h1 className="text-5xl font-black bg-gradient-to-r from-emerald-400 via-green-400 to-teal-400 bg-clip-text text-transparent">
                  Course Management
                </h1>
                <p className="text-xl text-emerald-300 mt-2">Training Module Database & Analytics</p>
              </div>
              <div className="text-right">
                <div className="text-6xl font-black text-emerald-400">{stats.totalCourses}</div>
                <div className="text-emerald-300">Course Modules</div>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid md:grid-cols-4 gap-6 mb-8">
              <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/30 backdrop-blur-xl rounded-2xl p-6 border border-green-500/30">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-green-300">Published</h3>
                    <p className="text-3xl font-black text-white">{stats.publishedCourses}</p>
                  </div>
                  <div className="w-12 h-12 bg-green-500/30 rounded-xl flex items-center justify-center">
                    <span className="text-2xl">📚</span>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-yellow-500/20 to-amber-600/30 backdrop-blur-xl rounded-2xl p-6 border border-yellow-500/30">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-yellow-300">Draft</h3>
                    <p className="text-3xl font-black text-white">{stats.draftCourses}</p>
                  </div>
                  <div className="w-12 h-12 bg-yellow-500/30 rounded-xl flex items-center justify-center">
                    <span className="text-2xl">📝</span>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-blue-500/20 to-cyan-600/30 backdrop-blur-xl rounded-2xl p-6 border border-blue-500/30">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-blue-300">Total Enrollments</h3>
                    <p className="text-3xl font-black text-white">{stats.totalEnrollments}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-500/30 rounded-xl flex items-center justify-center">
                    <span className="text-2xl">👥</span>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-purple-500/20 to-violet-600/30 backdrop-blur-xl rounded-2xl p-6 border border-purple-500/30">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-purple-300">Avg Completion</h3>
                    <p className="text-3xl font-black text-white">{stats.avgCompletionRate}%</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-500/30 rounded-xl flex items-center justify-center">
                    <span className="text-2xl">📊</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Courses Table */}
          <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-600/30 overflow-hidden">
            <div className="p-6 border-b border-gray-600/30">
              <h2 className="text-2xl font-bold text-white flex items-center">
                <span className="mr-3 text-3xl">📚</span>
                Course Database
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-700/50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-300 uppercase tracking-wider">Course</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-300 uppercase tracking-wider">Category</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-300 uppercase tracking-wider">Level</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-300 uppercase tracking-wider">Enrollments</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-300 uppercase tracking-wider">Completion Rate</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-300 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-gray-300 uppercase tracking-wider">Instructor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-600/30">
                  {courses.map((course, index) => (
                    <tr key={course.id} className="hover:bg-gray-700/30 transition-colors" style={{ animationDelay: `${index * 0.1}s` }}>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-green-500 rounded-xl flex items-center justify-center mr-4">
                            <span className="text-white font-bold text-lg">{course.id}</span>
                          </div>
                          <div>
                            <div className="text-white font-semibold">{course.title}</div>
                            <div className="text-gray-400 text-sm">{course.duration}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-emerald-400 font-medium">{course.category}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${getLevelColor(course.level)}`}>
                          {course.level}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-white font-semibold">{course.enrollments}</div>
                        <div className="text-gray-400 text-sm">students</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="w-24 bg-gray-600/50 rounded-full h-2 mr-3">
                            <div 
                              className="bg-gradient-to-r from-emerald-400 to-green-500 h-2 rounded-full transition-all duration-500"
                              style={{ width: course.enrollments > 0 ? `${(course.completions / course.enrollments) * 100}%` : '0%' }}
                            ></div>
                          </div>
                          <span className="text-white text-sm">
                            {course.enrollments > 0 ? Math.round((course.completions / course.enrollments) * 100) : 0}%
                          </span>
                        </div>
                        <div className="text-gray-400 text-xs">{course.completions}/{course.enrollments}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${getStatusColor(course.status)}`}>
                          {course.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-gray-300 text-sm">{course.instructor}</div>
                        <div className="text-gray-400 text-xs">Updated: {new Date(course.lastUpdated).toLocaleDateString('id-ID')}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-6 border-t border-gray-600/30 bg-gray-700/30">
              <div className="flex items-center justify-between">
                <div className="text-gray-400 text-sm">
                  Showing {courses.length} of {stats.totalCourses} courses
                </div>
                <div className="flex space-x-2">
                  <Link href="/admin/courses/create" className="px-4 py-2 bg-emerald-500/20 text-emerald-400 rounded-lg border border-emerald-500/30 hover:bg-emerald-500/30 transition-colors">
                    Create New Course
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
