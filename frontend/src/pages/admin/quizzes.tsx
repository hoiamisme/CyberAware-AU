import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import { MainHeader } from '@/components';
import { useAuth } from '@/contexts/AuthContext';
import { getToken } from '@/utils/tokenUtils';

interface Course {
  id: number;
  title: string;
}

interface QuizOption {
  id?: number;
  text: string;
  isCorrect: boolean;
}

interface Quiz {
  id: number;
  question: string;
  courseId: number;
  course: Course;
  options: QuizOption[];
}

interface NewQuiz {
  question: string;
  courseId: number;
  options: Array<{
    text: string;
    isCorrect: boolean;
  }>;
}

export default function QuizzesPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [quizzesByCourse, setQuizzesByCourse] = useState<Record<string, Quiz[]>>({});
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState<number>(0);
  const [showAddQuiz, setShowAddQuiz] = useState(false);
  const [showEditQuiz, setShowEditQuiz] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState<Quiz | null>(null);
  const [newQuiz, setNewQuiz] = useState<NewQuiz>({
    question: '',
    courseId: 0,
    options: [
      { text: '', isCorrect: false },
      { text: '', isCorrect: false },
      { text: '', isCorrect: false },
      { text: '', isCorrect: false }
    ]
  });

  const fetchData = useCallback(async () => {
    try {
      console.log('Fetching quizzes and courses...');
      const token = getToken();
      if (!token) {
        router.push('/auth/login');
        return;
      }

      // Fetch courses
      const coursesResponse = await fetch('/api/admin/courses', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!coursesResponse.ok) {
        throw new Error('Failed to fetch courses');
      }

      const coursesData = await coursesResponse.json();
      console.log('Courses loaded:', coursesData.length);
      setCourses(coursesData);

      // Fetch quizzes
      const quizzesResponse = await fetch('/api/admin/quizzes', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!quizzesResponse.ok) {
        throw new Error('Failed to fetch quizzes');
      }

      const quizzesData = await quizzesResponse.json();
      console.log('Quizzes loaded:', quizzesData.length);

      // Group quizzes by course
      const groupedQuizzes: Record<string, Quiz[]> = {};
      quizzesData.forEach((quiz: Quiz) => {
        const courseId = quiz.courseId?.toString() || 'unassigned';
        if (!groupedQuizzes[courseId]) {
          groupedQuizzes[courseId] = [];
        }
        groupedQuizzes[courseId].push(quiz);
      });

      setQuizzesByCourse(groupedQuizzes);
      console.log('Quizzes grouped by course:', Object.keys(groupedQuizzes));
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }, [router]);

  // Check authentication
  useEffect(() => {
    if (!authLoading && (!isAuthenticated || !user?.role?.includes('admin'))) {
      router.push('/auth/login');
      return;
    }
    if (isAuthenticated && user?.role?.includes('admin')) {
      fetchData();
    }
  }, [isAuthenticated, user, router, fetchData, authLoading]);

  const handleAddQuiz = async () => {
    try {
      // Validate
      if (!newQuiz.question.trim() || newQuiz.courseId === 0) {
        alert('Pertanyaan dan course harus diisi!');
        return;
      }

      const validOptions = newQuiz.options.filter(opt => opt.text.trim());
      if (validOptions.length < 2) {
        alert('Minimal harus ada 2 pilihan jawaban!');
        return;
      }

      const correctOptions = validOptions.filter(opt => opt.isCorrect);
      if (correctOptions.length === 0) {
        alert('Harus ada minimal 1 jawaban yang benar!');
        return;
      }

      const token = getToken();
      const response = await fetch('/api/admin/quizzes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...newQuiz,
          options: validOptions
        })
      });

      if (response.ok) {
        alert('Quiz berhasil ditambahkan!');
        setShowAddQuiz(false);
        setNewQuiz({
          question: '',
          courseId: selectedCourse || 0,
          options: [
            { text: '', isCorrect: false },
            { text: '', isCorrect: false },
            { text: '', isCorrect: false },
            { text: '', isCorrect: false }
          ]
        });
        fetchData();
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Gagal menambahkan quiz');
      }
    } catch (error) {
      console.error('Error adding quiz:', error);
      alert('Terjadi kesalahan saat menambahkan quiz');
    }
  };

  const handleUpdateQuiz = async () => {
    if (!editingQuiz) return;

    try {
      const validOptions = editingQuiz.options.filter(opt => opt.text.trim());
      if (validOptions.length < 2) {
        alert('Minimal harus ada 2 pilihan jawaban!');
        return;
      }

      const correctOptions = validOptions.filter(opt => opt.isCorrect);
      if (correctOptions.length === 0) {
        alert('Harus ada minimal 1 jawaban yang benar!');
        return;
      }

      const token = getToken();
      const response = await fetch(`/api/admin/quizzes/${editingQuiz.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          question: editingQuiz.question,
          courseId: editingQuiz.courseId,
          options: validOptions
        })
      });

      if (response.ok) {
        alert('Quiz berhasil diperbarui!');
        setShowEditQuiz(false);
        setEditingQuiz(null);
        fetchData();
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Gagal memperbarui quiz');
      }
    } catch (error) {
      console.error('Error updating quiz:', error);
      alert('Terjadi kesalahan saat memperbarui quiz');
    }
  };

  const handleDeleteQuiz = async (quizId: number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus quiz ini?')) return;

    try {
      const token = getToken();
      const response = await fetch(`/api/admin/quizzes/${quizId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        alert('Quiz berhasil dihapus!');
        fetchData();
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Gagal menghapus quiz');
      }
    } catch (error) {
      console.error('Error deleting quiz:', error);
      alert('Terjadi kesalahan saat menghapus quiz');
    }
  };

  const openEditQuiz = (quiz: Quiz) => {
    setEditingQuiz({...quiz});
    setShowEditQuiz(true);
  };

  const updateNewQuizOption = (index: number, field: 'text' | 'isCorrect', value: string | boolean) => {
    const updatedOptions = [...newQuiz.options];
    updatedOptions[index] = { ...updatedOptions[index], [field]: value };
    setNewQuiz({ ...newQuiz, options: updatedOptions });
  };

  const updateEditQuizOption = (index: number, field: 'text' | 'isCorrect', value: string | boolean) => {
    if (!editingQuiz) return;
    const updatedOptions = [...editingQuiz.options];
    updatedOptions[index] = { ...updatedOptions[index], [field]: value };
    setEditingQuiz({ ...editingQuiz, options: updatedOptions });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900">
        <MainHeader />
        <main className="p-8">
          <div className="flex justify-center items-center min-h-[400px]">
            <div className="text-white">Loading...</div>
          </div>
        </main>
      </div>
    );
  }

  // Show loading spinner while auth is loading
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-400 mx-auto mb-4"></div>
          <p className="text-blue-300 text-lg">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <MainHeader />
      <main className="p-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-white">Kelola Quiz</h1>
            <button
              onClick={() => {
                setNewQuiz({
                  question: '',
                  courseId: selectedCourse || 0,
                  options: [
                    { text: '', isCorrect: false },
                    { text: '', isCorrect: false },
                    { text: '', isCorrect: false },
                    { text: '', isCorrect: false }
                  ]
                });
                setShowAddQuiz(true);
              }}
              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg"
            >
              Tambah Quiz
            </button>
          </div>

          {/* Course Filter */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Filter berdasarkan Course:
            </label>
            <select
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(parseInt(e.target.value))}
              className="bg-gray-800 border border-gray-600 text-white rounded-lg px-3 py-2 w-64"
            >
              <option value={0}>Semua Course</option>
              {courses.map(course => (
                <option key={course.id} value={course.id}>
                  {course.title}
                </option>
              ))}
            </select>
          </div>

          {/* Quiz Display by Course */}
          {courses.map(course => {
            if (selectedCourse !== 0 && course.id !== selectedCourse) return null;
            
            const courseQuizzes = quizzesByCourse[course.id.toString()] || [];
            
            return (
              <div key={course.id} className="mb-8">
                <div className="bg-gray-800 rounded-lg p-6">
                  <h2 className="text-xl font-semibold text-white mb-4">
                    {course.title} ({courseQuizzes.length} quiz)
                  </h2>
                  
                  {courseQuizzes.length === 0 ? (
                    <p className="text-gray-400">Belum ada quiz untuk course ini.</p>
                  ) : (
                    <div className="space-y-4">
                      {courseQuizzes.map(quiz => (
                        <div key={quiz.id} className="bg-gray-700 rounded-lg p-4">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h3 className="text-lg font-medium text-white mb-2">
                                {quiz.question}
                              </h3>
                              <div className="space-y-1">
                                {quiz.options.map((option, index) => (
                                  <div key={index} className={`text-sm ${option.isCorrect ? 'text-green-400' : 'text-gray-300'}`}>
                                    {String.fromCharCode(65 + index)}. {option.text}
                                    {option.isCorrect && ' ✓'}
                                  </div>
                                ))}
                              </div>
                            </div>
                            <div className="ml-4 flex space-x-2">
                              <button
                                onClick={() => openEditQuiz(quiz)}
                                className="text-blue-400 hover:text-blue-300"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDeleteQuiz(quiz.id)}
                                className="text-red-400 hover:text-red-300"
                              >
                                Hapus
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Show message if no courses exist */}
          {courses.length === 0 && (
            <div className="text-center text-gray-400 py-8">
              Belum ada course yang tersedia.
            </div>
          )}

          {/* Show message if selected course has no quizzes */}
          {selectedCourse !== 0 && quizzesByCourse[selectedCourse.toString()]?.length === 0 && (
            <div className="text-center text-gray-400 py-8">
              Belum ada quiz untuk course yang dipilih.
            </div>
          )}

          {/* Add Quiz Modal */}
          {showAddQuiz && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
              <div className="bg-gray-900 rounded-2xl p-8 max-w-4xl w-full border border-blue-500/30 shadow-2xl max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-2xl font-bold text-white">Tambah Quiz Baru</h3>
                  <button
                    onClick={() => setShowAddQuiz(false)}
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Course Selection */}
                  <div>
                    <label className="block text-blue-300 text-sm font-semibold mb-2">
                      Pilih Kursus
                    </label>
                    <select
                      value={newQuiz.courseId}
                      onChange={(e) => setNewQuiz({...newQuiz, courseId: parseInt(e.target.value)})}
                      className="w-full px-4 py-3 bg-gray-800 border border-blue-500/30 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors"
                    >
                      <option value={0}>Pilih kursus...</option>
                      {courses.map(course => (
                        <option key={course.id} value={course.id}>
                          {course.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Question */}
                  <div>
                    <label className="block text-blue-300 text-sm font-semibold mb-2">
                      Pertanyaan Quiz
                    </label>
                    <textarea
                      value={newQuiz.question}
                      onChange={(e) => setNewQuiz({...newQuiz, question: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-800 border border-blue-500/30 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors h-24 resize-none"
                      placeholder="Tulis pertanyaan quiz..."
                    />
                  </div>

                  {/* Options */}
                  <div>
                    <label className="block text-blue-300 text-sm font-semibold mb-4">
                      Pilihan Jawaban
                    </label>
                    <div className="space-y-3">
                      {newQuiz.options.map((option, index) => (
                        <div key={index} className="flex gap-3 items-center">
                          <span className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                            {String.fromCharCode(65 + index)}
                          </span>
                          <input
                            type="text"
                            value={option.text}
                            onChange={(e) => updateNewQuizOption(index, 'text', e.target.value)}
                            className="flex-1 px-4 py-3 bg-gray-800 border border-blue-500/30 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors"
                            placeholder={`Pilihan ${String.fromCharCode(65 + index)}`}
                          />
                          <label className="flex items-center gap-2 text-green-400">
                            <input
                              type="checkbox"
                              checked={option.isCorrect}
                              onChange={(e) => updateNewQuizOption(index, 'isCorrect', e.target.checked)}
                              className="w-5 h-5 rounded border-2 border-green-500 bg-gray-800 checked:bg-green-500"
                            />
                            Benar
                          </label>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-gray-400 mt-2">
                      💡 Centang &quot;Benar&quot; untuk jawaban yang benar. Bisa lebih dari 1 jawaban benar.
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 mt-8">
                  <button
                    onClick={() => setShowAddQuiz(false)}
                    className="flex-1 px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-xl font-semibold transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleAddQuiz}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-xl font-semibold transition-all duration-300 hover:scale-105"
                  >
                    Tambah Quiz
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Edit Quiz Modal */}
          {showEditQuiz && editingQuiz && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
              <div className="bg-gray-900 rounded-2xl p-8 max-w-4xl w-full border border-blue-500/30 shadow-2xl max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-2xl font-bold text-white">Edit Quiz</h3>
                  <button
                    onClick={() => {
                      setShowEditQuiz(false);
                      setEditingQuiz(null);
                    }}
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Course Selection */}
                  <div>
                    <label className="block text-blue-300 text-sm font-semibold mb-2">
                      Pilih Kursus
                    </label>
                    <select
                      value={editingQuiz.courseId}
                      onChange={(e) => setEditingQuiz({...editingQuiz, courseId: parseInt(e.target.value)})}
                      className="w-full px-4 py-3 bg-gray-800 border border-blue-500/30 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors"
                    >
                      <option value={0}>Pilih kursus...</option>
                      {courses.map(course => (
                        <option key={course.id} value={course.id}>
                          {course.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Question */}
                  <div>
                    <label className="block text-blue-300 text-sm font-semibold mb-2">
                      Pertanyaan Quiz
                    </label>
                    <textarea
                      value={editingQuiz.question}
                      onChange={(e) => setEditingQuiz({...editingQuiz, question: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-800 border border-blue-500/30 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors h-24 resize-none"
                      placeholder="Tulis pertanyaan quiz..."
                    />
                  </div>

                  {/* Options */}
                  <div>
                    <label className="block text-blue-300 text-sm font-semibold mb-4">
                      Pilihan Jawaban
                    </label>
                    <div className="space-y-3">
                      {editingQuiz.options.map((option, index) => (
                        <div key={index} className="flex gap-3 items-center">
                          <span className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                            {String.fromCharCode(65 + index)}
                          </span>
                          <input
                            type="text"
                            value={option.text}
                            onChange={(e) => updateEditQuizOption(index, 'text', e.target.value)}
                            className="flex-1 px-4 py-3 bg-gray-800 border border-blue-500/30 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors"
                            placeholder={`Pilihan ${String.fromCharCode(65 + index)}`}
                          />
                          <label className="flex items-center gap-2 text-green-400">
                            <input
                              type="checkbox"
                              checked={option.isCorrect}
                              onChange={(e) => updateEditQuizOption(index, 'isCorrect', e.target.checked)}
                              className="w-5 h-5 rounded border-2 border-green-500 bg-gray-800 checked:bg-green-500"
                            />
                            Benar
                          </label>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-gray-400 mt-2">
                      💡 Centang &quot;Benar&quot; untuk jawaban yang benar. Bisa lebih dari 1 jawaban benar.
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 mt-8">
                  <button
                    onClick={() => {
                      setShowEditQuiz(false);
                      setEditingQuiz(null);
                    }}
                    className="flex-1 px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-xl font-semibold transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleUpdateQuiz}
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white rounded-xl font-semibold transition-all duration-300 hover:scale-105"
                  >
                    Update Quiz
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
