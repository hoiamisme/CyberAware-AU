// src/pages/admin/courses/create.tsx
import { useState } from 'react';
import Header from '../../../components/Header';
import { useAuth } from '../../../contexts/AuthContext';
import { useRouter } from 'next/router';

export default function CreateCourse() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  
  const [courseData, setCourseData] = useState({
    title: '',
    description: '',
    category: 'Cyber Security',
    level: 'Dasar' as 'Dasar' | 'Menengah' | 'Lanjutan',
    duration: '',
    instructor: '',
    objectives: [''],
    prerequisites: '',
    syllabus: [{ week: 1, title: '', topics: [''] }],
    resources: [{ type: 'video', title: '', url: '' }],
    assessments: [{ type: 'quiz', title: '', weight: 0 }]
  });

  const handleInputChange = (field: string, value: any) => {
    setCourseData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const addObjective = () => {
    setCourseData(prev => ({
      ...prev,
      objectives: [...prev.objectives, '']
    }));
  };

  const updateObjective = (index: number, value: string) => {
    setCourseData(prev => ({
      ...prev,
      objectives: prev.objectives.map((obj, i) => i === index ? value : obj)
    }));
  };

  const addSyllabus = () => {
    setCourseData(prev => ({
      ...prev,
      syllabus: [...prev.syllabus, { week: prev.syllabus.length + 1, title: '', topics: [''] }]
    }));
  };

  const updateSyllabus = (index: number, field: string, value: any) => {
    setCourseData(prev => ({
      ...prev,
      syllabus: prev.syllabus.map((item, i) => 
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const addResource = () => {
    setCourseData(prev => ({
      ...prev,
      resources: [...prev.resources, { type: 'video', title: '', url: '' }]
    }));
  };

  const handleSubmit = (e: React.FormEvent, status: 'draft' | 'published') => {
    e.preventDefault();
    console.log('Course data:', { ...courseData, status });
    // Here you would save to backend
    alert(`Kursus berhasil disimpan sebagai ${status}!`);
    router.push('/admin/courses');
  };

  if (!isAuthenticated || user?.role !== 'admin') {
    router.push('/dashboard');
    return null;
  }

  return (
    <>
      <Header />
      
      {/* Page Header */}
      <section className="bg-gradient-to-r from-blue-600 via-blue-700 to-blue-800 text-white py-8">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold mb-2">Buat Kursus Baru</h1>
          <p className="text-blue-200">Tambahkan kursus baru ke platform pembelajaran</p>
        </div>
      </section>

      <section className="py-8">
        <div className="container mx-auto px-4 max-w-4xl">
          <form className="space-y-8">
            
            {/* Basic Information */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-6">Informasi Dasar</h2>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Judul Kursus *
                  </label>
                  <input
                    type="text"
                    value={courseData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Contoh: Keamanan Siber Tingkat Lanjut"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Kategori *
                  </label>
                  <select
                    value={courseData.category}
                    onChange={(e) => handleInputChange('category', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="Cyber Security">Cyber Security</option>
                    <option value="Network Security">Network Security</option>
                    <option value="Digital Forensics">Digital Forensics</option>
                    <option value="Information Security">Information Security</option>
                    <option value="Ethical Hacking">Ethical Hacking</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Level *
                  </label>
                  <select
                    value={courseData.level}
                    onChange={(e) => handleInputChange('level', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="Dasar">Dasar</option>
                    <option value="Menengah">Menengah</option>
                    <option value="Lanjutan">Lanjutan</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Durasi *
                  </label>
                  <input
                    type="text"
                    value={courseData.duration}
                    onChange={(e) => handleInputChange('duration', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Contoh: 4 minggu"
                    required
                  />
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Instruktur *
                  </label>
                  <input
                    type="text"
                    value={courseData.instructor}
                    onChange={(e) => handleInputChange('instructor', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Nama instruktur"
                    required
                  />
                </div>
              </div>
              
              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Deskripsi Kursus *
                </label>
                <textarea
                  value={courseData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Jelaskan tentang kursus ini..."
                  required
                />
              </div>
            </div>

            {/* Learning Objectives */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-6">Tujuan Pembelajaran</h2>
              
              {courseData.objectives.map((objective, index) => (
                <div key={index} className="flex items-center space-x-4 mb-4">
                  <span className="text-gray-500 font-medium">{index + 1}.</span>
                  <input
                    type="text"
                    value={objective}
                    onChange={(e) => updateObjective(index, e.target.value)}
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Masukkan tujuan pembelajaran..."
                  />
                  {index > 0 && (
                    <button
                      type="button"
                      onClick={() => setCourseData(prev => ({
                        ...prev,
                        objectives: prev.objectives.filter((_, i) => i !== index)
                      }))}
                      className="text-red-600 hover:text-red-800"
                    >
                      🗑️
                    </button>
                  )}
                </div>
              ))}
              
              <button
                type="button"
                onClick={addObjective}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                + Tambah Tujuan
              </button>
            </div>

            {/* Prerequisites */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-6">Persyaratan</h2>
              
              <textarea
                value={courseData.prerequisites}
                onChange={(e) => handleInputChange('prerequisites', e.target.value)}
                rows={3}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Jelaskan persyaratan untuk mengikuti kursus ini..."
              />
            </div>

            {/* Syllabus */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-6">Silabus</h2>
              
              {courseData.syllabus.map((week, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4 mb-4">
                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Minggu {week.week}
                      </label>
                      <input
                        type="text"
                        value={week.title}
                        onChange={(e) => updateSyllabus(index, 'title', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Judul materi minggu ini"
                      />
                    </div>
                  </div>
                  
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Topik-topik
                  </label>
                  {week.topics.map((topic, topicIndex) => (
                    <div key={topicIndex} className="flex items-center space-x-2 mb-2">
                      <input
                        type="text"
                        value={topic}
                        onChange={(e) => {
                          const newTopics = [...week.topics];
                          newTopics[topicIndex] = e.target.value;
                          updateSyllabus(index, 'topics', newTopics);
                        }}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Topik pembelajaran"
                      />
                      {topicIndex > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            const newTopics = week.topics.filter((_, i) => i !== topicIndex);
                            updateSyllabus(index, 'topics', newTopics);
                          }}
                          className="text-red-600 hover:text-red-800"
                        >
                          🗑️
                        </button>
                      )}
                    </div>
                  ))}
                  
                  <button
                    type="button"
                    onClick={() => updateSyllabus(index, 'topics', [...week.topics, ''])}
                    className="text-blue-600 hover:text-blue-800 text-sm"
                  >
                    + Tambah Topik
                  </button>
                </div>
              ))}
              
              <button
                type="button"
                onClick={addSyllabus}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                + Tambah Minggu
              </button>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-between items-center bg-white rounded-lg shadow-lg p-6">
              <button
                type="button"
                onClick={() => router.push('/admin/courses')}
                className="bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 transition-colors"
              >
                Batal
              </button>
              
              <div className="space-x-4">
                <button
                  type="button"
                  onClick={(e) => handleSubmit(e, 'draft')}
                  className="bg-yellow-600 text-white px-6 py-3 rounded-lg hover:bg-yellow-700 transition-colors"
                >
                  💾 Simpan Draft
                </button>
                <button
                  type="button"
                  onClick={(e) => handleSubmit(e, 'published')}
                  className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors"
                >
                  🚀 Publikasikan
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>
    </>
  );
}
