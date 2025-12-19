// src/pages/admin/courses/edit/[id].tsx
import { useState, useEffect, useCallback, useRef } from 'react';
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
    level: 'beginner',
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

  // Rich text editor ref
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const addChapterTextareaRef = useRef<HTMLTextAreaElement>(null);

  // Rich text editor functions
  const insertFormatting = (before: string, after: string, placeholder: string) => {
    const textarea = textareaRef.current;
    if (!textarea || !editingChapter) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = textarea.value.substring(start, end);
    const textToInsert = selectedText || placeholder;
    const newText = before + textToInsert + after;
    
    const newContent = 
      textarea.value.substring(0, start) + 
      newText + 
      textarea.value.substring(end);
    
    setEditingChapter({...editingChapter, content: newContent});
    
    // Set cursor position
    setTimeout(() => {
      textarea.focus();
      if (!selectedText) {
        textarea.setSelectionRange(start + before.length, start + before.length + placeholder.length);
      } else {
        textarea.setSelectionRange(start + newText.length, start + newText.length);
      }
    }, 10);
  };

  const insertNumberedList = () => {
    const textarea = textareaRef.current;
    if (!textarea || !editingChapter) return;

    const start = textarea.selectionStart;
    const lines = textarea.value.substring(0, start).split('\n');
    const currentLine = lines[lines.length - 1];
    
    let newText = '';
    if (currentLine.trim() === '') {
      newText = '1. ';
    } else {
      newText = '\n1. ';
    }
    
    const newContent = 
      textarea.value.substring(0, start) + 
      newText + 
      textarea.value.substring(start);
    
    setEditingChapter({...editingChapter, content: newContent});
    
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + newText.length, start + newText.length);
    }, 10);
  };

  const insertBulletList = () => {
    const textarea = textareaRef.current;
    if (!textarea || !editingChapter) return;

    const start = textarea.selectionStart;
    const lines = textarea.value.substring(0, start).split('\n');
    const currentLine = lines[lines.length - 1];
    
    let newText = '';
    if (currentLine.trim() === '') {
      newText = '• ';
    } else {
      newText = '\n• ';
    }
    
    const newContent = 
      textarea.value.substring(0, start) + 
      newText + 
      textarea.value.substring(start);
    
    setEditingChapter({...editingChapter, content: newContent});
    
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + newText.length, start + newText.length);
    }, 10);
  };

  const insertHeading = (prefix: string) => {
    const textarea = textareaRef.current;
    if (!textarea || !editingChapter) return;

    const start = textarea.selectionStart;
    const lines = textarea.value.substring(0, start).split('\n');
    const currentLine = lines[lines.length - 1];
    
    let newText = '';
    if (currentLine.trim() === '') {
      newText = prefix;
    } else {
      newText = '\n\n' + prefix;
    }
    
    const newContent = 
      textarea.value.substring(0, start) + 
      newText + 
      textarea.value.substring(start);
    
    setEditingChapter({...editingChapter, content: newContent});
    
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + newText.length, start + newText.length);
    }, 10);
  };

  const insertEmoji = (emoji: string) => {
    const textarea = textareaRef.current;
    if (!textarea || !editingChapter) return;

    const start = textarea.selectionStart;
    const newContent = 
      textarea.value.substring(0, start) + 
      emoji + 
      textarea.value.substring(start);
    
    setEditingChapter({...editingChapter, content: newContent});
    
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + emoji.length, start + emoji.length);
    }, 10);
  };

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (!editingChapter) return;
    setEditingChapter({...editingChapter, content: e.target.value});
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const textarea = e.target as HTMLTextAreaElement;
    const start = textarea.selectionStart;
    const value = textarea.value;
    
    // Handle double Enter for paragraph spacing
    if (e.key === 'Enter') {
      const beforeCursor = value.substring(0, start);
      const afterCursor = value.substring(start);
      const lines = beforeCursor.split('\n');
      const currentLine = lines[lines.length - 1];
      
      // Auto-continue numbered lists
      const numberedMatch = currentLine.match(/^(\s*)(\d+)\.\s(.*)$/);
      if (numberedMatch && numberedMatch[3].trim() !== '') {
        e.preventDefault();
        const indent = numberedMatch[1];
        const nextNumber = parseInt(numberedMatch[2]) + 1;
        const newContent = beforeCursor + '\n' + indent + nextNumber + '. ' + afterCursor;
        
        if (editingChapter) {
          setEditingChapter({...editingChapter, content: newContent});
          setTimeout(() => {
            const newPos = start + indent.length + nextNumber.toString().length + 3;
            textarea.setSelectionRange(newPos, newPos);
          }, 10);
        }
        return;
      }
      
      // Auto-continue bullet lists
      const bulletMatch = currentLine.match(/^(\s*)([-•])\s(.*)$/);
      if (bulletMatch && bulletMatch[3].trim() !== '') {
        e.preventDefault();
        const indent = bulletMatch[1];
        const bullet = bulletMatch[2];
        const newContent = beforeCursor + '\n' + indent + bullet + ' ' + afterCursor;
        
        if (editingChapter) {
          setEditingChapter({...editingChapter, content: newContent});
          setTimeout(() => {
            const newPos = start + indent.length + 3;
            textarea.setSelectionRange(newPos, newPos);
          }, 10);
        }
        return;
      }
      
      // Double enter for paragraph spacing
      if (beforeCursor.endsWith('\n') || currentLine.trim() === '') {
        e.preventDefault();
        const newContent = beforeCursor + '\n\n' + afterCursor;
        if (editingChapter) {
          setEditingChapter({...editingChapter, content: newContent});
          setTimeout(() => {
            textarea.setSelectionRange(start + 2, start + 2);
          }, 10);
        }
      }
    }
    
    // Handle Tab for indentation
    if (e.key === 'Tab') {
      e.preventDefault();
      const beforeCursor = value.substring(0, start);
      const afterCursor = value.substring(start);
      const newContent = beforeCursor + '    ' + afterCursor;
      
      if (editingChapter) {
        setEditingChapter({...editingChapter, content: newContent});
        setTimeout(() => {
          textarea.setSelectionRange(start + 4, start + 4);
        }, 10);
      }
    }
  };

  // Functions for Add Chapter form
  const insertFormattingAdd = (before: string, after: string, placeholder: string) => {
    const textarea = addChapterTextareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = textarea.value.substring(start, end);
    const textToInsert = selectedText || placeholder;
    const newText = before + textToInsert + after;
    
    const newContent = 
      textarea.value.substring(0, start) + 
      newText + 
      textarea.value.substring(end);
    
    setNewChapter({...newChapter, content: newContent});
    
    setTimeout(() => {
      textarea.focus();
      if (!selectedText) {
        textarea.setSelectionRange(start + before.length, start + before.length + placeholder.length);
      } else {
        textarea.setSelectionRange(start + newText.length, start + newText.length);
      }
    }, 10);
  };

  const handleContentChangeAdd = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setNewChapter({...newChapter, content: e.target.value});
  };

  const insertNumberedListAdd = () => {
    const textarea = addChapterTextareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const lines = textarea.value.substring(0, start).split('\n');
    const currentLine = lines[lines.length - 1];
    
    let newText = '';
    if (currentLine.trim() === '') {
      newText = '1. ';
    } else {
      newText = '\n1. ';
    }
    
    const newContent = 
      textarea.value.substring(0, start) + 
      newText + 
      textarea.value.substring(start);
    
    setNewChapter({...newChapter, content: newContent});
    
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + newText.length, start + newText.length);
    }, 10);
  };

  const insertBulletListAdd = () => {
    const textarea = addChapterTextareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const lines = textarea.value.substring(0, start).split('\n');
    const currentLine = lines[lines.length - 1];
    
    let newText = '';
    if (currentLine.trim() === '') {
      newText = '• ';
    } else {
      newText = '\n• ';
    }
    
    const newContent = 
      textarea.value.substring(0, start) + 
      newText + 
      textarea.value.substring(start);
    
    setNewChapter({...newChapter, content: newContent});
    
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + newText.length, start + newText.length);
    }, 10);
  };

  const insertHeadingAdd = (prefix: string) => {
    const textarea = addChapterTextareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const lines = textarea.value.substring(0, start).split('\n');
    const currentLine = lines[lines.length - 1];
    
    let newText = '';
    if (currentLine.trim() === '') {
      newText = prefix;
    } else {
      newText = '\n\n' + prefix;
    }
    
    const newContent = 
      textarea.value.substring(0, start) + 
      newText + 
      textarea.value.substring(start);
    
    setNewChapter({...newChapter, content: newContent});
    
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + newText.length, start + newText.length);
    }, 10);
  };

  const insertEmojiAdd = (emoji: string) => {
    const textarea = addChapterTextareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const newContent = 
      textarea.value.substring(0, start) + 
      emoji + 
      textarea.value.substring(start);
    
    setNewChapter({...newChapter, content: newContent});
    
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + emoji.length, start + emoji.length);
    }, 10);
  };

  const handleKeyDownAdd = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const textarea = e.target as HTMLTextAreaElement;
    const start = textarea.selectionStart;
    const value = textarea.value;
    
    // Handle double Enter for paragraph spacing
    if (e.key === 'Enter') {
      const beforeCursor = value.substring(0, start);
      const afterCursor = value.substring(start);
      const lines = beforeCursor.split('\n');
      const currentLine = lines[lines.length - 1];
      
      // Auto-continue numbered lists
      const numberedMatch = currentLine.match(/^(\s*)(\d+)\.\s(.*)$/);
      if (numberedMatch && numberedMatch[3].trim() !== '') {
        e.preventDefault();
        const indent = numberedMatch[1];
        const nextNumber = parseInt(numberedMatch[2]) + 1;
        const newContent = beforeCursor + '\n' + indent + nextNumber + '. ' + afterCursor;
        
        setNewChapter({...newChapter, content: newContent});
        setTimeout(() => {
          const newPos = start + indent.length + nextNumber.toString().length + 3;
          textarea.setSelectionRange(newPos, newPos);
        }, 10);
        return;
      }
      
      // Auto-continue bullet lists
      const bulletMatch = currentLine.match(/^(\s*)([-•])\s(.*)$/);
      if (bulletMatch && bulletMatch[3].trim() !== '') {
        e.preventDefault();
        const indent = bulletMatch[1];
        const bullet = bulletMatch[2];
        const newContent = beforeCursor + '\n' + indent + bullet + ' ' + afterCursor;
        
        setNewChapter({...newChapter, content: newContent});
        setTimeout(() => {
          const newPos = start + indent.length + 3;
          textarea.setSelectionRange(newPos, newPos);
        }, 10);
        return;
      }
      
      // Double enter for paragraph spacing
      if (beforeCursor.endsWith('\n') || currentLine.trim() === '') {
        e.preventDefault();
        const newContent = beforeCursor + '\n\n' + afterCursor;
        setNewChapter({...newChapter, content: newContent});
        setTimeout(() => {
          textarea.setSelectionRange(start + 2, start + 2);
        }, 10);
      }
    }
    
    // Handle Tab for indentation
    if (e.key === 'Tab') {
      e.preventDefault();
      const beforeCursor = value.substring(0, start);
      const afterCursor = value.substring(start);
      const newContent = beforeCursor + '    ' + afterCursor;
      
      setNewChapter({...newChapter, content: newContent});
      setTimeout(() => {
        textarea.setSelectionRange(start + 4, start + 4);
      }, 10);
    }
  };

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
      
      console.log('Saving course with data:', courseForm);
      
      const token = localStorage.getItem('cyber_token');
      const response = await fetch(`/api/admin/courses/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(courseForm)
      });

      console.log('Response status:', response.status);
      
      if (response.ok) {
        const result = await response.json();
        console.log('Update successful:', result);
        setSuccessMessage('Kursus berhasil diperbarui!');
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        const errorData = await response.json();
        console.error('Update failed:', errorData);
        setError(errorData.error || errorData.message || 'Gagal memperbarui kursus');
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
            <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3">
              <svg className="w-10 h-10 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Edit Kursus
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
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
              <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              Informasi Kursus
            </h2>
            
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
                    <option value="beginner">🌱 Beginner</option>
                    <option value="intermediate">📈 Intermediate</option>
                    <option value="expert">🚀 Expert</option>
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
                className="w-full px-6 py-4 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-xl font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-green-500/30 disabled:opacity-50 inline-flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                </svg>
                {isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>
          </div>

          {/* Chapters Management */}
          <div className="bg-gray-900/50 backdrop-blur-md rounded-2xl p-8 border border-purple-500/30">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
                Chapters
              </h2>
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
                          <span className="px-3 py-1 bg-gradient-to-r from-red-500/20 to-pink-500/20 text-red-300 text-xs rounded-full border border-red-500/30 flex items-center gap-1">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            </svg>
                            Video
                          </span>
                        )}
                        {!chapter.videoUrl && (
                          <span className="px-3 py-1 bg-gray-600/20 text-gray-400 text-xs rounded-full border border-gray-600/30 flex items-center gap-1">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            Teks Only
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
                        className="px-3 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 rounded-lg transition-colors inline-flex items-center justify-center"
                        title="Edit Chapter"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDeleteChapter(chapter.id!)}
                        className="px-3 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-lg transition-colors inline-flex items-center justify-center"
                        title="Hapus Chapter"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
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
                  
                  {/* Rich Text Editor for Add Chapter */}
                  <div>
                    <label className="block text-blue-300 text-sm font-semibold mb-2">
                      Konten Chapter
                    </label>
                    
                    {/* Rich Text Editor Controls */}
                    <div className="mb-3 p-3 bg-gray-800/50 border border-blue-500/20 rounded-t-xl">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => insertFormattingAdd('**', '**', 'Teks Tebal')}
                          className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded transition-colors"
                          title="Bold"
                        >
                          <strong>B</strong>
                        </button>
                        <button
                          type="button"
                          onClick={() => insertFormattingAdd('*', '*', 'Teks Miring')}
                          className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded transition-colors"
                          title="Italic"
                        >
                          <em>I</em>
                        </button>
                        <button
                          type="button"
                          onClick={() => insertFormattingAdd('`', '`', 'code')}
                          className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded transition-colors font-mono"
                          title="Code"
                        >
                          &lt;/&gt;
                        </button>
                        <span className="border-l border-gray-600 mx-1"></span>
                        <button
                          type="button"
                          onClick={() => insertNumberedListAdd()}
                          className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-sm rounded transition-colors"
                          title="Numbered List"
                        >
                          1. 2. 3.
                        </button>
                        <button
                          type="button"
                          onClick={() => insertBulletListAdd()}
                          className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-sm rounded transition-colors"
                          title="Bullet List"
                        >
                          • • •
                        </button>
                        <span className="border-l border-gray-600 mx-1"></span>
                        <button
                          type="button"
                          onClick={() => insertHeadingAdd('## ')}
                          className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white text-sm rounded transition-colors"
                          title="Heading 2"
                        >
                          H2
                        </button>
                        <button
                          type="button"
                          onClick={() => insertHeadingAdd('### ')}
                          className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white text-sm rounded transition-colors"
                          title="Heading 3"
                        >
                          H3
                        </button>
                        <span className="border-l border-gray-600 mx-1"></span>
                        <button
                          type="button"
                          onClick={() => insertEmojiAdd('📝')}
                          className="px-3 py-1 bg-yellow-600 hover:bg-yellow-700 text-white text-sm rounded transition-colors"
                          title="Insert Emoji"
                        >
                          😀
                        </button>
                      </div>
                    </div>
                    
                    <textarea
                      ref={addChapterTextareaRef}
                      value={newChapter.content}
                      onChange={handleContentChangeAdd}
                      onKeyDown={handleKeyDownAdd}
                      className="w-full px-4 py-3 bg-gray-800 border border-blue-500/30 rounded-b-xl text-white focus:outline-none focus:border-blue-500 transition-colors resize-none"
                      style={{ 
                        height: '200px',
                        lineHeight: '1.6',
                        fontFamily: 'ui-monospace, SFMono-Regular, Consolas, monospace'
                      }}
                      placeholder="Mulai menulis konten chapter di sini...

Tips: Enter 2x untuk paragraf baru, gunakan toolbar untuk formatting"
                    />
                    
                    <div className="mt-2 text-xs text-gray-400">
                      💡 <strong>Tips:</strong> Double Enter untuk jarak paragraf, ketik '1. ' untuk penomoran otomatis, '• ' untuk bullet point
                    </div>
                  </div>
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
                      placeholder="https://youtube.com/watch?v=abc123 atau https://youtu.be/abc123"
                    />
                    <div className="mt-2 text-xs text-gray-400">
                      💡 <strong>Format yang didukung:</strong> YouTube, Vimeo, atau link video langsung (.mp4, .webm)
                    </div>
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
                <h3 className="text-2xl font-bold text-white flex items-center gap-2">
                  <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                  Edit Chapter
                </h3>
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
                  
                  {/* Rich Text Editor Controls */}
                  <div className="mb-3 p-3 bg-gray-800/50 border border-blue-500/20 rounded-t-xl">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => insertFormatting('**', '**', 'Teks Tebal')}
                        className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded transition-colors"
                        title="Bold"
                      >
                        <strong>B</strong>
                      </button>
                      <button
                        type="button"
                        onClick={() => insertFormatting('*', '*', 'Teks Miring')}
                        className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded transition-colors"
                        title="Italic"
                      >
                        <em>I</em>
                      </button>
                      <button
                        type="button"
                        onClick={() => insertFormatting('`', '`', 'code')}
                        className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded transition-colors font-mono"
                        title="Code"
                      >
                        &lt;/&gt;
                      </button>
                      <span className="border-l border-gray-600 mx-1"></span>
                      <button
                        type="button"
                        onClick={() => insertNumberedList()}
                        className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-sm rounded transition-colors"
                        title="Numbered List"
                      >
                        1. 2. 3.
                      </button>
                      <button
                        type="button"
                        onClick={() => insertBulletList()}
                        className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-sm rounded transition-colors"
                        title="Bullet List"
                      >
                        • • •
                      </button>
                      <span className="border-l border-gray-600 mx-1"></span>
                      <button
                        type="button"
                        onClick={() => insertHeading('## ')}
                        className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white text-sm rounded transition-colors"
                        title="Heading 2"
                      >
                        H2
                      </button>
                      <button
                        type="button"
                        onClick={() => insertHeading('### ')}
                        className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white text-sm rounded transition-colors"
                        title="Heading 3"
                      >
                        H3
                      </button>
                      <span className="border-l border-gray-600 mx-1"></span>
                      <button
                        type="button"
                        onClick={() => insertEmoji('📝')}
                        className="px-3 py-1 bg-yellow-600 hover:bg-yellow-700 text-white text-sm rounded transition-colors"
                        title="Insert Emoji"
                      >
                        😀
                      </button>
                    </div>
                  </div>
                  
                  <textarea
                    ref={textareaRef}
                    value={editingChapter.content}
                    onChange={handleContentChange}
                    onKeyDown={handleKeyDown}
                    className="w-full px-4 py-3 bg-gray-800 border border-blue-500/30 rounded-b-xl text-white focus:outline-none focus:border-blue-500 transition-colors resize-none"
                    style={{ 
                      height: '400px',
                      lineHeight: '1.6',
                      fontFamily: 'ui-monospace, SFMono-Regular, Consolas, monospace'
                    }}
                    placeholder="Mulai menulis konten chapter di sini...

Tips penulisan:
- Enter 2x untuk paragraf baru dengan jarak
- Gunakan toolbar di atas untuk formatting
- Nomor otomatis: ketik '1. ' di awal baris
- Bullet point: ketik '- ' atau '• ' di awal baris"
                  />
                  
                  <div className="mt-2 text-xs text-gray-400 space-y-1">
                    <p>💡 <strong>Tips Formatting:</strong></p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                      <div>
                        <p>• Double Enter untuk jarak paragraf</p>
                        <p>• <code>**bold**</code> untuk <strong>teks tebal</strong></p>
                        <p>• <code>*italic*</code> untuk <em>teks miring</em></p>
                      </div>
                      <div>
                        <p>• <code>1. 2. 3.</code> untuk penomoran</p>
                        <p>• <code>- atau •</code> untuk bullet point</p>
                        <p>• <code>## Judul</code> untuk heading</p>
                      </div>
                    </div>
                  </div>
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
                      placeholder="https://youtube.com/watch?v=abc123 atau https://youtu.be/abc123"
                    />
                    <div className="mt-2 text-xs text-gray-400">
                      💡 <strong>Format yang didukung:</strong> YouTube, Vimeo, atau link video langsung (.mp4, .webm)
                    </div>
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
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-xl font-semibold transition-all duration-300 hover:scale-105 inline-flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                  Update Chapter
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Course Stats */}
        <div className="mt-8 bg-gray-900/50 backdrop-blur-md rounded-2xl p-8 border border-purple-500/30">
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <svg className="w-6 h-6 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            Statistik Kursus
          </h2>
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
