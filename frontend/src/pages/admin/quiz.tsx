// src/pages/admin/quiz.tsx
import { useState, useEffect } from 'react';
import Header from '../../components/Header';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/router';
import Link from 'next/link';

interface Quiz {
  id: string;
  title: string;
  course: string;
  category: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  status: 'draft' | 'active' | 'archived';
  questionCount: number;
  timeLimit: number; // in minutes
  attempts: number;
  passScore: number; // percentage
  createdDate: string;
  responses: number;
  averageScore: number;
}

export default function AdminQuiz() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  
  const [quizzes, setQuizzes] = useState<Quiz[]>([
    {
      id: '1',
      title: 'Quiz Dasar Keamanan Siber',
      course: 'Keamanan Siber Dasar',
      category: 'Cyber Security',
      difficulty: 'Easy',
      status: 'active',
      questionCount: 15,
      timeLimit: 30,
      attempts: 89,
      passScore: 70,
      createdDate: '2025-01-20',
      responses: 89,
      averageScore: 78
    },
    {
      id: '2',
      title: 'Evaluasi Forensik Digital',
      course: 'Forensik Digital Lanjutan',
      category: 'Digital Forensics',
      difficulty: 'Hard',
      status: 'active',
      questionCount: 25,
      timeLimit: 60,
      attempts: 45,
      passScore: 75,
      createdDate: '2025-02-05',
      responses: 42,
      averageScore: 72
    },
    {
      id: '3',
      title: 'Network Security Assessment',
      course: 'Keamanan Jaringan Militer',
      category: 'Network Security',
      difficulty: 'Medium',
      status: 'draft',
      questionCount: 20,
      timeLimit: 45,
      attempts: 0,
      passScore: 70,
      createdDate: '2025-08-15',
      responses: 0,
      averageScore: 0
    }
  ]);

  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Redirect if not admin
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      router.push('/dashboard');
    }
  }, [isAuthenticated, user, router]);

  const filteredQuizzes = quizzes.filter(quiz => {
    const matchesSearch = quiz.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         quiz.course.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         quiz.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'all' || quiz.status === filter;
    return matchesSearch && matchesFilter;
  });

  const handleStatusChange = (quizId: string, newStatus: 'draft' | 'active' | 'archived') => {
    setQuizzes(quizzes.map(q => q.id === quizId ? { ...q, status: newStatus } : q));
  };

  const handleDeleteQuiz = (quizId: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus quiz ini?')) {
      setQuizzes(quizzes.filter(q => q.id !== quizId));
    }
  };

  if (!isAuthenticated || user?.role !== 'admin') {
    return null;
  }

  return (
    <>
      <Header />
      
      {/* Page Header */}
      <section className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-indigo-800 text-white py-8">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Manajemen Quiz</h1>
              <p className="text-indigo-200">Kelola semua quiz dan evaluasi pembelajaran</p>
            </div>
            <Link
              href="/admin/quiz/create"
              className="bg-white text-indigo-700 px-6 py-2 rounded-lg font-semibold hover:bg-indigo-50 transition-colors"
            >
              ➕ Buat Quiz Baru
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="py-6 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-5 gap-4 mb-6">
            <div className="bg-white p-4 rounded-lg shadow">
              <div className="text-center">
                <p className="text-2xl font-bold text-indigo-600">{quizzes.length}</p>
                <p className="text-gray-600 text-sm">Total Quiz</p>
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow">
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">{quizzes.filter(q => q.status === 'active').length}</p>
                <p className="text-gray-600 text-sm">Aktif</p>
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow">
              <div className="text-center">
                <p className="text-2xl font-bold text-yellow-600">{quizzes.filter(q => q.status === 'draft').length}</p>
                <p className="text-gray-600 text-sm">Draft</p>
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow">
              <div className="text-center">
                <p className="text-2xl font-bold text-purple-600">{quizzes.reduce((sum, q) => sum + q.responses, 0)}</p>
                <p className="text-gray-600 text-sm">Total Respon</p>
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow">
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">
                  {Math.round(quizzes.reduce((sum, q) => sum + q.averageScore, 0) / quizzes.filter(q => q.responses > 0).length) || 0}%
                </p>
                <p className="text-gray-600 text-sm">Rata-rata Skor</p>
              </div>
            </div>
          </div>

          {/* Filters and Search */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div className="flex-1 max-w-md">
              <input
                type="text"
                placeholder="Cari quiz, kursus, atau kategori..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div className="flex space-x-4">
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="all">Semua Status</option>
                <option value="active">Aktif</option>
                <option value="draft">Draft</option>
                <option value="archived">Diarsipkan</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Quiz List */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Quiz
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Kursus
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tingkat Kesulitan
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Statistik
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredQuizzes.map((quiz) => (
                    <tr key={quiz.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{quiz.title}</div>
                          <div className="text-sm text-gray-500">
                            {quiz.questionCount} soal • {quiz.timeLimit} menit • Min. {quiz.passScore}%
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{quiz.course}</div>
                          <div className="text-sm text-gray-500">{quiz.category}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          quiz.difficulty === 'Easy' ? 'bg-green-100 text-green-800' :
                          quiz.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {quiz.difficulty}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <select
                          value={quiz.status}
                          onChange={(e) => handleStatusChange(quiz.id, e.target.value as any)}
                          className={`px-3 py-1 text-sm rounded-full border-0 ${
                            quiz.status === 'active' ? 'bg-green-100 text-green-800' :
                            quiz.status === 'draft' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                          }`}
                        >
                          <option value="active">Aktif</option>
                          <option value="draft">Draft</option>
                          <option value="archived">Arsip</option>
                        </select>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm">
                          <div className="font-medium text-gray-900">{quiz.responses} responden</div>
                          <div className="text-gray-500">Rata-rata: {quiz.averageScore}%</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm font-medium space-x-2">
                        <Link
                          href={`/admin/quiz/edit/${quiz.id}`}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          ✏️ Edit
                        </Link>
                        <Link
                          href={`/admin/quiz/results/${quiz.id}`}
                          className="text-green-600 hover:text-green-900"
                        >
                          📊 Hasil
                        </Link>
                        <button
                          onClick={() => handleDeleteQuiz(quiz.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          🗑️ Hapus
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {filteredQuizzes.length === 0 && (
            <div className="text-center py-12">
              <div className="text-gray-400 text-6xl mb-4">📝</div>
              <h3 className="text-xl font-semibold text-gray-600 mb-2">Tidak ada quiz ditemukan</h3>
              <p className="text-gray-500">Coba ubah filter atau kata kunci pencarian</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
