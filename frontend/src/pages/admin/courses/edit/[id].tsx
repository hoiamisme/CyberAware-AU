// src/pages/admin/courses/edit/[id].tsx
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../../../../contexts/AuthContext';
import Header from '../../../../components/MainHeader';

interface Course {
  id: number;
  title: string;
  description: string;
  level: string;
  duration: string;
  createdAt: string;
  updatedAt: string;
  chapters: Array<{
    id: number;
    title: string;
    content: string;
    order: number;
    videoUrl?: string;
  }>;
  quizzes: Array<{
    id: number;
    question: string;
    options: Array<{
      id: number;
      optionText: string;
      isCorrect: boolean;
    }>;
  }>;
  _count: {
    chapters: number;
    quizzes: number;
    enrollments: number;
  };
}

interface Chapter {
  id?: number;
  title: string;
  content: string;
  order: number;
  videoUrl?: string;
}

export default function EditCourse() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  const { id } = router.query;
  
  const [course, setCourse] = useState<Course | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  // Form state
  const [courseForm, setCourseForm] = useState({
    title: '',
    description: '',
    level: 'Beginner',
    duration: ''
  });
  
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [newChapter, setNewChapter] = useState<Chapter>({
    title: '',
    content: '',
    order: 1,
    videoUrl: ''
  });
  const [showAddChapter, setShowAddChapter] = useState(false);
  const [editingChapter, setEditingChapter] = useState<Chapter | null>(null);
  const [showEditChapter, setShowEditChapter] = useState(false);

  const fetchCourseData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError('');
      
      const token = localStorage.getItem('cyber_token');
      const response = await fetch(`/api/admin/courses/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const courseData = await response.json();
        setCourse(courseData);
        setCourseForm({
          title: courseData.title,
          description: courseData.description,
          level: courseData.level,
          duration: courseData.duration
        });
        setChapters(courseData.chapters || []);
      } else {
        setError('Gagal memuat data kursus');
      }
    } catch (error) {
      console.error('Error fetching course:', error);
      setError('Terjadi kesalahan saat memuat kursus');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  // Redirect if not admin
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      router.push('/dashboard');
      return;
    }
    if (id) {
      fetchCourseData();
    }
  }, [isAuthenticated, user, router, id, fetchCourseData]);

  const handleSaveCourse = async () => {
    try {
      setIsSaving(true);
      setError('');
      setSuccessMessage('');
      
      const token = localStorage.getItem('cyber_token');
      const response = await fetch(`/api/admin/courses/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(courseForm)
      });

      if (response.ok) {
        setSuccessMessage('Kursus berhasil diperbarui!');
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Gagal memperbarui kursus');
      }
    } catch (error) {
      console.error('Error saving course:', error);
      setError('Terjadi kesalahan saat menyimpan kursus');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddChapter = async () => {
    try {
      if (!newChapter.title || !newChapter.content) {
        alert('Judul dan konten chapter harus diisi');
        return;
      }

      const token = localStorage.getItem('cyber_token');
      const response = await fetch('/api/admin/chapters', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...newChapter,
          courseId: parseInt(id as string)
        })
      });

      if (response.ok) {
        const addedChapter = await response.json();
        setChapters([...chapters, addedChapter]);
        setNewChapter({
          title: '',
          content: '',
          order: chapters.length + 1,
          videoUrl: ''
        });
        setShowAddChapter(false);
        setSuccessMessage('Chapter berhasil ditambahkan!');
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError('Gagal menambahkan chapter');
      }
    } catch (error) {
      console.error('Error adding chapter:', error);
      setError('Terjadi kesalahan saat menambahkan chapter');
    }
  };

  const handleEditChapter = (chapter: Chapter) => {
    setEditingChapter({ ...chapter });
    setShowEditChapter(true);
  };

  const handleUpdateChapter = async () => {
    try {
      if (!editingChapter || !editingChapter.title || !editingChapter.content) {
        alert('Judul dan konten chapter harus diisi');
        return;
      }

      const token = localStorage.getItem('cyber_token');
      const response = await fetch(`/api/admin/chapters/${editingChapter.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: editingChapter.title,
          content: editingChapter.content,
          order: editingChapter.order,
          videoUrl: editingChapter.videoUrl
        })
      });

      if (response.ok) {
        const updatedChapter = await response.json();
        setChapters(chapters.map(ch => ch.id === updatedChapter.id ? updatedChapter : ch));
        setShowEditChapter(false);
        setEditingChapter(null);
        setSuccessMessage('Chapter berhasil diperbarui!');
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError('Gagal memperbarui chapter');
      }
    } catch (error) {
      console.error('Error updating chapter:', error);
      setError('Terjadi kesalahan saat memperbarui chapter');
    }
  };

  const handleDeleteChapter = async (chapterId: number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus chapter ini?')) return;

    try {
      const token = localStorage.getItem('cyber_token');
      const response = await fetch(`/api/admin/chapters/${chapterId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        setChapters(chapters.filter(ch => ch.id !== chapterId));
        setSuccessMessage('Chapter berhasil dihapus!');
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setError('Gagal menghapus chapter');
      }
    } catch (error) {
      console.error('Error deleting chapter:', error);
      setError('Terjadi kesalahan saat menghapus chapter');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-violet-800">
        <Header />
        <div className="flex justify-center items-center h-96">
          <div className="text-white text-xl">Loading...</div>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-violet-800">
        <Header />
        <div className="flex justify-center items-center h-96">
          <div className="text-white text-xl">Kursus tidak ditemukan</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-violet-800">
      <Header />
      
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">
              ⚡ Edit Kursus
            </h1>
            <p className="text-purple-300">
              Perbarui informasi dan konten kursus
            </p>
          </div>
          <button
            onClick={() => router.back()}
            className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-xl font-semibold transition-colors"
          >
            ← Kembali
          </button>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-500/30 rounded-xl text-red-300">
            {error}
          </div>
        )}
        {successMessage && (
          <div className="mb-6 p-4 bg-green-500/20 border border-green-500/30 rounded-xl text-green-300">
            {successMessage}
          </div>
        )}

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Course Information */}
          <div className="bg-gray-900/50 backdrop-blur-md rounded-2xl p-8 border border-purple-500/30">
            <h2 className="text-2xl font-bold text-white mb-6">📚 Informasi Kursus</h2>
            
            <div className="space-y-6">
              <div>
                <label className="block text-purple-300 text-sm font-semibold mb-2">
                  Judul Kursus
                </label>
                <input
                  type="text"
                  value={courseForm.title}
                  onChange={(e) => setCourseForm({...courseForm, title: e.target.value})}
                  className="w-full px-4 py-3 bg-gray-800 border border-purple-500/30 rounded-xl text-white focus:outline-none focus:border-purple-500 transition-colors"
                  placeholder="Masukkan judul kursus"
                />
              </div>

              <div>
                <label className="block text-purple-300 text-sm font-semibold mb-2">
                  Deskripsi
                </label>
                <textarea
                  value={courseForm.description}
                  onChange={(e) => setCourseForm({...courseForm, description: e.target.value})}
                  className="w-full px-4 py-3 bg-gray-800 border border-purple-500/30 rounded-xl text-white focus:outline-none focus:border-purple-500 transition-colors h-32 resize-none"
                  placeholder="Deskripsi kursus"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-purple-300 text-sm font-semibold mb-2">
                    Level
                  </label>
                  <select
                    value={courseForm.level}
                    onChange={(e) => setCourseForm({...courseForm, level: e.target.value})}
                    className="w-full px-4 py-3 bg-gray-800 border border-purple-500/30 rounded-xl text-white focus:outline-none focus:border-purple-500 transition-colors"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>

                <div>
                  <label className="block text-purple-300 text-sm font-semibold mb-2">
                    Durasi
                  </label>
                  <input
                    type="text"
                    value={courseForm.duration}
                    onChange={(e) => setCourseForm({...courseForm, duration: e.target.value})}
                    className="w-full px-4 py-3 bg-gray-800 border border-purple-500/30 rounded-xl text-white focus:outline-none focus:border-purple-500 transition-colors"
                    placeholder="e.g. 4 minggu"
                  />
                </div>
              </div>

              <button
                onClick={handleSaveCourse}
                disabled={isSaving}
                className="w-full px-6 py-4 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-xl font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-green-500/30 disabled:opacity-50"
              >
                {isSaving ? '💾 Menyimpan...' : '💾 Simpan Perubahan'}
              </button>
            </div>
          </div>

          {/* Chapters Management */}
          <div className="bg-gray-900/50 backdrop-blur-md rounded-2xl p-8 border border-purple-500/30">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white">📖 Chapters</h2>
              <button
                onClick={() => setShowAddChapter(true)}
                className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-xl font-semibold transition-all duration-300 hover:scale-105"
              >
                + Tambah Chapter
              </button>
            </div>

            {/* Existing Chapters */}
            <div className="space-y-4 mb-6">
              {chapters.map((chapter, index) => (
                <div key={chapter.id} className="bg-gray-800/50 rounded-xl p-4 border border-gray-700/50">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-purple-400 font-semibold">#{chapter.order}</span>
                        <h4 className="text-white font-semibold">{chapter.title}</h4>
                        {chapter.videoUrl && (
                          <span className="px-2 py-1 bg-red-500/20 text-red-300 text-xs rounded-full">
                            Video
                          </span>
                        )}
                      </div>
                      <p className="text-gray-400 text-sm mb-2">
                        {chapter.content.substring(0, 100)}...
                      </p>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <button
                        onClick={() => handleEditChapter(chapter)}
                        className="px-3 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 rounded-lg transition-colors"
                        title="Edit Chapter"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleDeleteChapter(chapter.id!)}
                        className="px-3 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-lg transition-colors"
                        title="Hapus Chapter"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Add Chapter Form */}
            {showAddChapter && (
              <div className="bg-gray-800/30 rounded-xl p-6 border border-blue-500/30">
                <h3 className="text-white font-semibold mb-4">+ Tambah Chapter Baru</h3>
                <div className="space-y-4">
                  <input
                    type="text"
                    value={newChapter.title}
                    onChange={(e) => setNewChapter({...newChapter, title: e.target.value})}
                    className="w-full px-4 py-3 bg-gray-800 border border-blue-500/30 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors"
                    placeholder="Judul chapter"
                  />
                  <textarea
                    value={newChapter.content}
                    onChange={(e) => setNewChapter({...newChapter, content: e.target.value})}
                    className="w-full px-4 py-3 bg-gray-800 border border-blue-500/30 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors h-32 resize-none"
                    placeholder="Konten chapter"
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="number"
                      value={newChapter.order}
                      onChange={(e) => setNewChapter({...newChapter, order: parseInt(e.target.value)})}
                      className="w-full px-4 py-3 bg-gray-800 border border-blue-500/30 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors"
                      placeholder="Urutan"
                    />
                    <input
                      type="text"
                      value={newChapter.videoUrl}
                      onChange={(e) => setNewChapter({...newChapter, videoUrl: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-800 border border-blue-500/30 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors"
                      placeholder="Video URL (opsional)"
                    />
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setShowAddChapter(false)}
                      className="flex-1 px-4 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-xl font-semibold transition-colors"
                    >
                      Batal
                    </button>
                    <button
                      onClick={handleAddChapter}
                      className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-xl font-semibold transition-all duration-300"
                    >
                      Tambah
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Edit Chapter Modal */}
        {showEditChapter && editingChapter && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-gray-900 rounded-2xl p-8 max-w-2xl w-full border border-blue-500/30 shadow-2xl max-h-[80vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-white">✏️ Edit Chapter</h3>
                <button
                  onClick={() => {
                    setShowEditChapter(false);
                    setEditingChapter(null);
                  }}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                {/* Title */}
                <div>
                  <label className="block text-blue-300 text-sm font-semibold mb-2">
                    Judul Chapter
                  </label>
                  <input
                    type="text"
                    value={editingChapter.title}
                    onChange={(e) => setEditingChapter({...editingChapter, title: e.target.value})}
                    className="w-full px-4 py-3 bg-gray-800 border border-blue-500/30 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors"
                    placeholder="Judul chapter"
                  />
                </div>

                {/* Content */}
                <div>
                  <label className="block text-blue-300 text-sm font-semibold mb-2">
                    Konten Chapter
                  </label>
                  <textarea
                    value={editingChapter.content}
                    onChange={(e) => setEditingChapter({...editingChapter, content: e.target.value})}
                    className="w-full px-4 py-3 bg-gray-800 border border-blue-500/30 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors h-48 resize-none"
                    placeholder="Konten chapter (bisa berisi teks, simbol, emoji, formatting, dll)"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    💡 Tip: Anda bisa menggunakan emoji, simbol, formatting teks, dan konten apapun
                  </p>
                </div>

                {/* Order and Video URL */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-blue-300 text-sm font-semibold mb-2">
                      Urutan
                    </label>
                    <input
                      type="number"
                      value={editingChapter.order}
                      onChange={(e) => setEditingChapter({...editingChapter, order: parseInt(e.target.value)})}
                      className="w-full px-4 py-3 bg-gray-800 border border-blue-500/30 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors"
                      placeholder="Urutan"
                    />
                  </div>
                  <div>
                    <label className="block text-blue-300 text-sm font-semibold mb-2">
                      Video URL
                    </label>
                    <input
                      type="text"
                      value={editingChapter.videoUrl || ''}
                      onChange={(e) => setEditingChapter({...editingChapter, videoUrl: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-800 border border-blue-500/30 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors"
                      placeholder="Video URL (opsional)"
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 mt-8">
                <button
                  onClick={() => {
                    setShowEditChapter(false);
                    setEditingChapter(null);
                  }}
                  className="flex-1 px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-xl font-semibold transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={handleUpdateChapter}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-xl font-semibold transition-all duration-300 hover:scale-105"
                >
                  ✏️ Update Chapter
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Course Stats */}
        <div className="mt-8 bg-gray-900/50 backdrop-blur-md rounded-2xl p-8 border border-purple-500/30">
          <h2 className="text-2xl font-bold text-white mb-6">📊 Statistik Kursus</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-400">{course._count.chapters}</div>
              <div className="text-purple-300 text-sm">Chapters</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-400">{course._count.quizzes}</div>
              <div className="text-blue-300 text-sm">Quizzes</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-400">{course._count.enrollments}</div>
              <div className="text-green-300 text-sm">Enrollments</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-yellow-400">
                {new Date(course.createdAt).toLocaleDateString('id-ID')}
              </div>
              <div className="text-yellow-300 text-sm">Dibuat</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
