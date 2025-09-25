import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { MainHeader } from '@/components';
import { useAuth } from '@/contexts/AuthContext';
import { getToken } from '@/utils/tokenUtils';

interface Chapter {
  title: string;
  content: string;
  order: number;
}

interface Resource {
  type: string;
  title: string;
  url: string;
}

interface NewCourse {
  title: string;
  description: string;
  level: string;
  duration: string;
  chapters: Chapter[];
  resources: Resource[];
}

export default function CreateCourse() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [mounted, setMounted] = useState(false);
  
  const [courseData, setCourseData] = useState<NewCourse>({
    title: '',
    description: '',
    level: 'beginner',
    duration: '',
    chapters: [
      { title: '', content: '', order: 1 }
    ],
    resources: [
      { type: 'video', title: '', url: '' }
    ]
  });

  // Check authentication on mount
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !authLoading && (!isAuthenticated || !user?.role?.includes('admin'))) {
      router.push('/auth/login');
    }
  }, [mounted, isAuthenticated, user, router, authLoading]);

  const handleInputChange = (field: keyof NewCourse, value: string) => {
    setCourseData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleChapterChange = (index: number, field: keyof Chapter, value: string | number) => {
    setCourseData(prev => ({
      ...prev,
      chapters: prev.chapters.map((chapter, i) => 
        i === index ? { ...chapter, [field]: value } : chapter
      )
    }));
  };

  const addChapter = () => {
    setCourseData(prev => ({
      ...prev,
      chapters: [...prev.chapters, { 
        title: '', 
        content: '', 
        order: prev.chapters.length + 1 
      }]
    }));
  };

  const removeChapter = (index: number) => {
    setCourseData(prev => ({
      ...prev,
      chapters: prev.chapters.filter((_, i) => i !== index).map((chapter, i) => ({
        ...chapter,
        order: i + 1
      }))
    }));
  };

  const addResource = () => {
    setCourseData(prev => ({
      ...prev,
      resources: [...prev.resources, { type: 'video', title: '', url: '' }]
    }));
  };

  const handleSubmit = async (e: React.FormEvent, status: 'draft' | 'published') => {
    e.preventDefault();
    
    // Validation
    if (!courseData.title.trim() || !courseData.description.trim() || !courseData.duration.trim()) {
      alert('Judul, deskripsi, dan durasi harus diisi!');
      return;
    }

    if (courseData.chapters.length === 0 || courseData.chapters.every(chapter => !chapter.title.trim() || !chapter.content.trim())) {
      alert('Minimal harus ada 1 chapter dengan judul dan konten!');
      return;
    }

    try {
      const token = getToken();
      if (!token) {
        router.push('/auth/login');
        return;
      }

      // Prepare data untuk dikirim ke API
      const submissionData = {
        ...courseData,
        instructor: 'Admin', // Default instructor
        category: 'Cyber Security', // Default category
        status,
        chapters: courseData.chapters.filter(chapter => chapter.title.trim() && chapter.content.trim()),
        resources: courseData.resources.filter(resource => resource.title.trim() && resource.url.trim())
      };

      const response = await fetch('/api/admin/courses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(submissionData)
      });

      if (response.ok) {
        alert(`Kursus berhasil disimpan sebagai ${status}!`);
        router.push('/admin/courses');
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Gagal menyimpan kursus');
      }
    } catch (error) {
      console.error('Error saving course:', error);
      alert('Terjadi kesalahan saat menyimpan kursus');
    }
  };

  // Show loading while checking authentication
  if (!mounted) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Show loading spinner while auth is loading
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-400 mx-auto mb-4"></div>
          <p className="text-blue-300 text-lg">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <MainHeader />
      
      {/* Futuristic Background */}
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 relative overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/30 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-cyan-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        </div>
        
        {/* Grid Pattern Overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(59,130,246,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(59,130,246,0.1)_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>
        
        <div className="relative z-10">
          {/* Futuristic Header */}
          <section className="py-16 text-center">
            <div className="container mx-auto px-4">
              <div className="max-w-4xl mx-auto">
                <div className="inline-flex items-center px-6 py-3 bg-blue-500/20 backdrop-blur-sm rounded-full border border-blue-500/30 mb-6">
                  <span className="w-2 h-2 bg-blue-400 rounded-full mr-3 animate-pulse"></span>
                  <span className="text-blue-300 text-sm font-medium">Course Creation Module</span>
                </div>
                <h1 className="text-5xl font-bold bg-gradient-to-r from-white via-blue-100 to-cyan-200 bg-clip-text text-transparent mb-4">
                  🚀 Buat Kursus Baru
                </h1>
                <p className="text-xl text-blue-200/80 leading-relaxed">
                  Tambahkan kursus cybersecurity baru ke platform pembelajaran TNI AU
                </p>
              </div>
            </div>
          </section>

          <section className="pb-16">
            <div className="container mx-auto px-4 max-w-6xl">
              <form className="space-y-8">
                
                {/* Futuristic Basic Information Card */}
                <div className="relative bg-slate-800/40 backdrop-blur-xl rounded-3xl p-8 border border-slate-700/50 shadow-2xl">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-cyan-500 to-blue-500 rounded-t-3xl"></div>
                  
                  <div className="flex items-center mb-8">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center mr-4">
                      <span className="text-2xl">📚</span>
                    </div>
                    <h2 className="text-2xl font-bold bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">
                      Informasi Dasar
                    </h2>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-8 mb-8">
                    <div className="space-y-2">
                      <label className="block text-blue-300 text-sm font-semibold mb-3">
                        Judul Kursus *
                      </label>
                      <input
                        type="text"
                        value={courseData.title}
                        onChange={(e) => handleInputChange('title', e.target.value)}
                        className="w-full px-6 py-4 bg-slate-800/50 border border-blue-500/30 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                        placeholder="Masukkan judul kursus yang menarik"
                        required
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="block text-blue-300 text-sm font-semibold mb-3">
                        Level *
                      </label>
                      <select
                        value={courseData.level}
                        onChange={(e) => handleInputChange('level', e.target.value)}
                        className="w-full px-6 py-4 bg-slate-800/50 border border-blue-500/30 rounded-xl text-white focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                        required
                      >
                        <option value="beginner">🌱 Beginner</option>
                        <option value="intermediate">📈 Intermediate</option>
                        <option value="expert">🚀 Expert</option>
                      </select>
                    </div>
                    
                    <div className="md:col-span-2 space-y-2">
                      <label className="block text-blue-300 text-sm font-semibold mb-3">
                        Durasi *
                      </label>
                      <input
                        type="text"
                        value={courseData.duration}
                        onChange={(e) => handleInputChange('duration', e.target.value)}
                        className="w-full px-6 py-4 bg-slate-800/50 border border-blue-500/30 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300"
                        placeholder="Contoh: 4 minggu"
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="block text-blue-300 text-sm font-semibold mb-3">
                      Deskripsi Kursus *
                    </label>
                    <textarea
                      value={courseData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      rows={4}
                      className="w-full px-6 py-4 bg-slate-800/50 border border-blue-500/30 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-300 resize-none"
                      placeholder="Jelaskan tentang kursus ini secara detail..."
                      required
                    />
                  </div>
                </div>

                {/* Futuristic Chapters Section */}
                <div className="relative bg-slate-800/40 backdrop-blur-xl rounded-3xl p-8 border border-slate-700/50 shadow-2xl">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-pink-500 to-purple-500 rounded-t-3xl"></div>
                  
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center mr-4">
                        <span className="text-2xl">📖</span>
                      </div>
                      <h2 className="text-2xl font-bold bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
                        Chapter Pembelajaran
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={addChapter}
                      className="group relative px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-semibold transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/25 hover:scale-105"
                    >
                      <span className="flex items-center">
                        <span className="mr-2">+</span>
                        Tambah Chapter
                      </span>
                    </button>
                  </div>
                  
                  <div className="space-y-6">
                    {courseData.chapters.map((chapter, index) => (
                      <div key={index} className="relative bg-slate-900/60 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/20 group hover:border-purple-500/40 transition-all duration-300">
                        <div className="flex items-center justify-between mb-6">
                          <h3 className="text-lg font-semibold text-purple-300">
                            Chapter {chapter.order}
                          </h3>
                          {courseData.chapters.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeChapter(index)}
                              className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-all duration-200"
                              title="Hapus chapter"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          )}
                        </div>
                        
                        <div className="space-y-6">
                          <div className="space-y-2">
                            <label className="block text-purple-300 text-sm font-semibold">
                              Judul Chapter *
                            </label>
                            <input
                              type="text"
                              value={chapter.title}
                              onChange={(e) => handleChapterChange(index, 'title', e.target.value)}
                              className="w-full px-4 py-3 bg-slate-800/50 border border-purple-500/30 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all duration-300"
                              placeholder="Masukkan judul chapter"
                              required
                            />
                          </div>
                          
                          <div className="space-y-2">
                            <label className="block text-purple-300 text-sm font-semibold">
                              Konten Chapter *
                            </label>
                            <textarea
                              value={chapter.content}
                              onChange={(e) => handleChapterChange(index, 'content', e.target.value)}
                              rows={6}
                              className="w-full px-4 py-3 bg-slate-800/50 border border-purple-500/30 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all duration-300 resize-none"
                              placeholder="Tulis materi pembelajaran untuk chapter ini..."
                              required
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Futuristic Resources */}
                <div className="relative bg-slate-800/40 backdrop-blur-xl rounded-3xl p-8 border border-slate-700/50 shadow-2xl">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-teal-500 via-emerald-500 to-teal-500 rounded-t-3xl"></div>
                  
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-gradient-to-r from-teal-500 to-emerald-500 rounded-xl flex items-center justify-center mr-4">
                        <span className="text-2xl">📁</span>
                      </div>
                      <h2 className="text-2xl font-bold bg-gradient-to-r from-white to-teal-200 bg-clip-text text-transparent">
                        Materi & Sumber Daya
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={addResource}
                      className="px-6 py-3 bg-gradient-to-r from-teal-500 to-emerald-500 text-white rounded-xl font-semibold transition-all duration-300 hover:shadow-lg hover:shadow-teal-500/25 hover:scale-105"
                    >
                      + Tambah Resource
                    </button>
                  </div>
                  
                  <div className="space-y-6">
                    {courseData.resources.map((resource, index) => (
                      <div key={index} className="relative bg-slate-900/60 backdrop-blur-sm rounded-2xl p-6 border border-teal-500/20 group hover:border-teal-500/40 transition-all duration-300">
                        <div className="grid md:grid-cols-3 gap-6 mb-6">
                          <div className="space-y-2">
                            <label className="block text-teal-300 text-sm font-semibold">
                              Tipe Resource
                            </label>
                            <select
                              value={resource.type}
                              onChange={(e) => {
                                const newResources = [...courseData.resources];
                                newResources[index] = {...resource, type: e.target.value};
                                setCourseData({...courseData, resources: newResources});
                              }}
                              className="w-full px-4 py-3 bg-slate-800/50 border border-teal-500/30 rounded-xl text-white focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-all duration-300"
                            >
                              <option value="video">🎥 Video</option>
                              <option value="pdf">📄 PDF</option>
                              <option value="link">🔗 Link</option>
                              <option value="document">📋 Dokumen</option>
                            </select>
                          </div>
                          
                          <div className="space-y-2">
                            <label className="block text-teal-300 text-sm font-semibold">
                              Judul Resource
                            </label>
                            <input
                              type="text"
                              value={resource.title}
                              onChange={(e) => {
                                const newResources = [...courseData.resources];
                                newResources[index] = {...resource, title: e.target.value};
                                setCourseData({...courseData, resources: newResources});
                              }}
                              className="w-full px-4 py-3 bg-slate-800/50 border border-teal-500/30 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-all duration-300"
                              placeholder="Nama resource"
                            />
                          </div>
                          
                          <div className="space-y-2">
                            <label className="block text-teal-300 text-sm font-semibold">
                              URL/Path
                            </label>
                            <input
                              type="text"
                              value={resource.url}
                              onChange={(e) => {
                                const newResources = [...courseData.resources];
                                newResources[index] = {...resource, url: e.target.value};
                                setCourseData({...courseData, resources: newResources});
                              }}
                              className="w-full px-4 py-3 bg-slate-800/50 border border-teal-500/30 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-all duration-300"
                              placeholder="URL atau path file"
                            />
                          </div>
                        </div>
                        
                        {courseData.resources.length > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const newResources = courseData.resources.filter((_, i) => i !== index);
                              setCourseData({...courseData, resources: newResources});
                            }}
                            className="inline-flex items-center px-4 py-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-all duration-200 text-sm font-medium"
                          >
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            Hapus Resource
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Futuristic Action Buttons */}
                <div className="relative bg-slate-800/40 backdrop-blur-xl rounded-3xl p-8 border border-slate-700/50 shadow-2xl">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-pink-500 via-rose-500 to-pink-500 rounded-t-3xl"></div>
                  
                  <div className="flex justify-between items-center">
                    <button
                      type="button"
                      onClick={() => router.push('/admin/courses')}
                      className="group relative px-8 py-4 bg-slate-700/50 hover:bg-slate-600/50 text-white rounded-xl font-semibold transition-all duration-300 border border-slate-600/50 hover:border-slate-500/50"
                    >
                      <span className="flex items-center">
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                        Batal
                      </span>
                    </button>
                    
                    <div className="flex gap-4">
                      <button
                        type="button"
                        onClick={(e) => handleSubmit(e, 'draft')}
                        className="group relative px-8 py-4 bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-600 hover:to-amber-600 text-white rounded-xl font-semibold transition-all duration-300 hover:shadow-lg hover:shadow-yellow-500/25 hover:scale-105"
                      >
                        <span className="flex items-center">
                          <span className="mr-2">💾</span>
                          Simpan Draft
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleSubmit(e, 'published')}
                        className="group relative px-8 py-4 bg-gradient-to-r from-blue-500 via-cyan-500 to-blue-500 hover:from-blue-600 hover:via-cyan-600 hover:to-blue-600 text-white rounded-xl font-semibold transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/25 hover:scale-105"
                      >
                        <span className="flex items-center">
                          <span className="mr-2">🚀</span>
                          Publikasikan
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
