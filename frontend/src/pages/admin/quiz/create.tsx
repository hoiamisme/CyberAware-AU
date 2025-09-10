// src/pages/admin/quiz/create.tsx
import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Header from '../../../components/MainHeader';
import { useAuth } from '../../../contexts/AuthContext';
import { useRouter } from 'next/router';

interface Question {
  id: string;
  type: 'multiple_choice' | 'true_false' | 'essay';
  question: string;
  options?: string[];
  correctAnswer: string | number;
  explanation?: string;
  points: number;
}

function CreateQuiz() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  
  // Move all useState calls before any conditional returns
  const [quizData, setQuizData] = useState({
    title: '',
    description: '',
    course: '',
    category: 'Cyber Security',
    difficulty: 'Easy' as 'Easy' | 'Medium' | 'Hard',
    timeLimit: 30,
    passScore: 70,
    maxAttempts: 3,
    shuffleQuestions: true,
    showResults: true
  });

  const [questions, setQuestions] = useState<Question[]>([
    {
      id: '1',
      type: 'multiple_choice',
      question: '',
      options: ['', '', '', ''],
      correctAnswer: 0,
      explanation: '',
      points: 1
    }
  ]);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div>Loading...</div>;
  }

  const handleQuizDataChange = (field: string, value: any) => {
    setQuizData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const addQuestion = () => {
    const newQuestion: Question = {
      id: Date.now().toString(),
      type: 'multiple_choice',
      question: '',
      options: ['', '', '', ''],
      correctAnswer: 0,
      explanation: '',
      points: 1
    };
    setQuestions([...questions, newQuestion]);
  };

  const updateQuestion = (index: number, field: string, value: any) => {
    setQuestions(questions.map((q, i) => 
      i === index ? { ...q, [field]: value } : q
    ));
  };

  const updateOption = (questionIndex: number, optionIndex: number, value: string) => {
    setQuestions(questions.map((q, i) => 
      i === questionIndex ? {
        ...q,
        options: q.options?.map((opt, j) => j === optionIndex ? value : opt)
      } : q
    ));
  };

  const removeQuestion = (index: number) => {
    if (questions.length > 1) {
      setQuestions(questions.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = (e: React.FormEvent, status: 'draft' | 'active') => {
    e.preventDefault();
    console.log('Quiz data:', { ...quizData, questions, status });
    alert(`Quiz berhasil disimpan sebagai ${status}!`);
    router.push('/admin/quiz');
  };

  if (!isAuthenticated || user?.role !== 'admin') {
    router.push('/dashboard');
    return null;
  }

  return (
    <>
      <Header />
      
      {/* Page Header */}
      <section className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-indigo-800 text-white py-8">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold mb-2">Buat Quiz Baru</h1>
          <p className="text-indigo-200">Tambahkan quiz baru untuk evaluasi pembelajaran</p>
        </div>
      </section>

      <section className="py-8">
        <div className="container mx-auto px-4 max-w-4xl">
          <form className="space-y-8">
            
            {/* Quiz Information */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-6">Informasi Quiz</h2>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Judul Quiz *
                  </label>
                  <input
                    type="text"
                    value={quizData.title}
                    onChange={(e) => handleQuizDataChange('title', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Contoh: Quiz Dasar Keamanan Siber"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Kursus Terkait *
                  </label>
                  <select
                    value={quizData.course}
                    onChange={(e) => handleQuizDataChange('course', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    required
                  >
                    <option value="">Pilih Kursus</option>
                    <option value="cyber-security-basic">Keamanan Siber Dasar</option>
                    <option value="digital-forensics">Forensik Digital Lanjutan</option>
                    <option value="network-security">Keamanan Jaringan Militer</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Kategori *
                  </label>
                  <select
                    value={quizData.category}
                    onChange={(e) => handleQuizDataChange('category', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="Cyber Security">Cyber Security</option>
                    <option value="Network Security">Network Security</option>
                    <option value="Digital Forensics">Digital Forensics</option>
                    <option value="Information Security">Information Security</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tingkat Kesulitan *
                  </label>
                  <select
                    value={quizData.difficulty}
                    onChange={(e) => handleQuizDataChange('difficulty', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Batas Waktu (menit) *
                  </label>
                  <input
                    type="number"
                    value={quizData.timeLimit}
                    onChange={(e) => handleQuizDataChange('timeLimit', parseInt(e.target.value))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    min="5"
                    max="180"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nilai Minimum Lulus (%) *
                  </label>
                  <input
                    type="number"
                    value={quizData.passScore}
                    onChange={(e) => handleQuizDataChange('passScore', parseInt(e.target.value))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    min="0"
                    max="100"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Maksimal Percobaan
                  </label>
                  <input
                    type="number"
                    value={quizData.maxAttempts}
                    onChange={(e) => handleQuizDataChange('maxAttempts', parseInt(e.target.value))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    min="1"
                    max="10"
                  />
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Deskripsi Quiz
                  </label>
                  <textarea
                    value={quizData.description}
                    onChange={(e) => handleQuizDataChange('description', e.target.value)}
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Jelaskan tentang quiz ini..."
                  />
                </div>
              </div>
            </div>

            {/* Quiz Settings */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-6">Pengaturan Quiz</h2>
              
              <div className="space-y-4">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="shuffleQuestions"
                    checked={quizData.shuffleQuestions}
                    onChange={(e) => handleQuizDataChange('shuffleQuestions', e.target.checked)}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  />
                  <label htmlFor="shuffleQuestions" className="ml-2 text-sm text-gray-700">
                    Acak urutan soal
                  </label>
                </div>
                
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="showResults"
                    checked={quizData.showResults}
                    onChange={(e) => handleQuizDataChange('showResults', e.target.checked)}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  />
                  <label htmlFor="showResults" className="ml-2 text-sm text-gray-700">
                    Tampilkan hasil setelah selesai
                  </label>
                </div>
              </div>
            </div>

            {/* Questions */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-800">Soal Quiz</h2>
                <button
                  type="button"
                  onClick={addQuestion}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  ➕ Tambah Soal
                </button>
              </div>
              
              {questions.map((question, questionIndex) => (
                <div key={question.id} className="border border-gray-200 rounded-lg p-6 mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-gray-800">Soal {questionIndex + 1}</h3>
                    {questions.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeQuestion(questionIndex)}
                        className="text-red-600 hover:text-red-800"
                      >
                        🗑️ Hapus
                      </button>
                    )}
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tipe Soal
                      </label>
                      <select
                        value={question.type}
                        onChange={(e) => updateQuestion(questionIndex, 'type', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      >
                        <option value="multiple_choice">Pilihan Ganda</option>
                        <option value="true_false">Benar/Salah</option>
                        <option value="essay">Essay</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Poin
                      </label>
                      <input
                        type="number"
                        value={question.points}
                        onChange={(e) => updateQuestion(questionIndex, 'points', parseInt(e.target.value))}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        min="1"
                      />
                    </div>
                  </div>
                  
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Pertanyaan *
                    </label>
                    <textarea
                      value={question.question}
                      onChange={(e) => updateQuestion(questionIndex, 'question', e.target.value)}
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      placeholder="Tulis pertanyaan di sini..."
                      required
                    />
                  </div>
                  
                  {question.type === 'multiple_choice' && (
                    <div className="space-y-3 mb-4">
                      <label className="block text-sm font-medium text-gray-700">
                        Pilihan Jawaban
                      </label>
                      {question.options?.map((option, optionIndex) => (
                        <div key={optionIndex} className="flex items-center space-x-3">
                          <input
                            type="radio"
                            name={`correct-${question.id}`}
                            checked={question.correctAnswer === optionIndex}
                            onChange={() => updateQuestion(questionIndex, 'correctAnswer', optionIndex)}
                            className="h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                          />
                          <input
                            type="text"
                            value={option}
                            onChange={(e) => updateOption(questionIndex, optionIndex, e.target.value)}
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            placeholder={`Pilihan ${String.fromCharCode(65 + optionIndex)}`}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {question.type === 'true_false' && (
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Jawaban Benar
                      </label>
                      <div className="flex space-x-4">
                        <label className="flex items-center">
                          <input
                            type="radio"
                            name={`tf-${question.id}`}
                            value="true"
                            checked={question.correctAnswer === 'true'}
                            onChange={(e) => updateQuestion(questionIndex, 'correctAnswer', e.target.value)}
                            className="h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                          />
                          <span className="ml-2">Benar</span>
                        </label>
                        <label className="flex items-center">
                          <input
                            type="radio"
                            name={`tf-${question.id}`}
                            value="false"
                            checked={question.correctAnswer === 'false'}
                            onChange={(e) => updateQuestion(questionIndex, 'correctAnswer', e.target.value)}
                            className="h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                          />
                          <span className="ml-2">Salah</span>
                        </label>
                      </div>
                    </div>
                  )}
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Penjelasan (Opsional)
                    </label>
                    <textarea
                      value={question.explanation || ''}
                      onChange={(e) => updateQuestion(questionIndex, 'explanation', e.target.value)}
                      rows={2}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      placeholder="Penjelasan untuk jawaban..."
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex justify-between items-center bg-white rounded-lg shadow-lg p-6">
              <button
                type="button"
                onClick={() => router.push('/admin/quiz')}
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
                  onClick={(e) => handleSubmit(e, 'active')}
                  className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  🚀 Aktivkan Quiz
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>
    </>
  );
}

// Export dynamic component to avoid SSR issues
export default dynamic(() => Promise.resolve(CreateQuiz), {
  ssr: false
});
