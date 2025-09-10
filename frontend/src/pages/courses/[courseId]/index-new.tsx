import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Header from '../../../components/MainHeader';

interface QuizOption {
  id: number;
  text: string;
  order: number;
}

interface Quiz {
  id: number;
  question: string;
  options: QuizOption[];
  answer: number;
}

interface Chapter {
  id: number;
  title: string;
  content: string;
  videoUrl?: string;
  order: number;
}

interface Course {
  id: number;
  title: string;
  description: string;
  level: string;
  duration: string;
  chapters: Chapter[];
  quizzes: Quiz[];
}

export default function CourseDetail() {
  const router = useRouter();
  const { courseId } = router.query;
  const [course, setCourse] = useState<Course | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeChapter, setActiveChapter] = useState<number | null>(null);
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizStep, setQuizStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [timer, setTimer] = useState(90);
  const [userNotes, setUserNotes] = useState<{[key: number]: string}>({});

  useEffect(() => {
    if (courseId) {
      fetchCourse(parseInt(courseId as string));
    }
  }, [courseId]);

  // Timer countdown untuk quiz
  useEffect(() => {
    if (showQuiz && timer > 0 && !showResult) {
      const interval = setInterval(() => setTimer(t => t - 1), 1000);
      return () => clearInterval(interval);
    }
    if (timer === 0 && showQuiz && !showResult) {
      setShowResult(true);
    }
  }, [showQuiz, timer, showResult]);

  const fetchCourse = async (id: number) => {
    setIsLoading(true);
    try {
      const response = await fetch(`http://localhost:3000/courses/${id}`);
      if (!response.ok) {
        throw new Error('Course tidak ditemukan');
      }
      const data = await response.json();
      setCourse(data);
      if (data.chapters && data.chapters.length > 0) {
        setActiveChapter(data.chapters[0].id);
      }
      setAnswers(Array(data.quizzes?.length || 0).fill(null));
      // Timer disesuaikan dengan level: Pemula 90s, Menengah 60s, Lanjutan 45s
      const timeByLevel = data.level === 'Pemula' ? 90 : data.level === 'Menengah' ? 60 : 45;
      setTimer(timeByLevel);
    } catch (error) {
      console.error('Error fetching course:', error);
      setError('Gagal memuat detail kursus');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswer = (idx: number) => {
    const newAnswers = [...answers];
    newAnswers[quizStep] = idx;
    setAnswers(newAnswers);
  };

  const nextQuestion = () => {
    if (quizStep < (course?.quizzes.length || 0) - 1) {
      setQuizStep(quizStep + 1);
    } else {
      setShowResult(true);
    }
  };

  const score = answers.filter((ans, i) => ans === course?.quizzes[i].answer).length;

  if (isLoading) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-xl text-gray-600">Memuat kursus...</p>
          </div>
        </div>
      </>
    );
  }

  if (error || !course) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="text-6xl mb-4">📚</div>
            <h2 className="text-2xl font-bold mb-4">Kursus Tidak Ditemukan</h2>
            <p className="text-gray-600 mb-6">{error || 'Kursus yang Anda cari tidak ditemukan'}</p>
            <Link href="/courses">
              <button className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors">
                ← Kembali ke Daftar Kursus
              </button>
            </Link>
          </div>
        </div>
      </>
    );
  }

  const activeChapterData = course.chapters.find(ch => ch.id === activeChapter);

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-6xl mx-auto px-4">
          {/* Course Header */}
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 className="text-3xl font-bold mb-2">{course.title}</h1>
                <p className="text-gray-600 mb-4">{course.description}</p>
                <div className="flex gap-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    course.level === 'Pemula' ? 'bg-green-100 text-green-600' :
                    course.level === 'Menengah' ? 'bg-yellow-100 text-yellow-600' :
                    'bg-red-100 text-red-600'
                  }`}>
                    Level: {course.level}
                  </span>
                  <span className="bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-sm">
                    ⏱️ {course.duration}
                  </span>
                </div>
              </div>
              <Link href="/courses">
                <button className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors">
                  ← Kembali
                </button>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Sidebar Chapter Navigation */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-lg p-4 sticky top-4">
                <h3 className="font-bold mb-4">📚 Daftar Bab</h3>
                {course.chapters.map(chapter => (
                  <button
                    key={chapter.id}
                    className={`w-full text-left p-3 mb-2 rounded-lg transition ${
                      activeChapter === chapter.id
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 hover:bg-gray-200'
                    }`}
                    onClick={() => setActiveChapter(chapter.id)}
                  >
                    {chapter.title}
                  </button>
                ))}
                
                {/* Quiz Button */}
                {course.quizzes && course.quizzes.length > 0 && (
                  <button
                    className="w-full bg-green-600 text-white p-3 rounded-lg mt-4 font-bold hover:bg-green-700 transition-colors"
                    onClick={() => {setShowQuiz(true); setShowResult(false); setQuizStep(0);}}
                  >
                    📝 Mulai Quiz ({course.quizzes.length} soal)
                  </button>
                )}
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3">
              {!showQuiz && !showResult && activeChapterData && (
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h2 className="text-2xl font-bold mb-4">{activeChapterData.title}</h2>
                  <p className="mb-6 leading-relaxed">{activeChapterData.content}</p>
                  
                  {/* Video YouTube */}
                  {activeChapterData.videoUrl && (
                    <div className="mb-6">
                      <h3 className="font-bold mb-2">🎥 Video Pembelajaran</h3>
                      <iframe
                        width="100%"
                        height="400"
                        src={activeChapterData.videoUrl}
                        title="Video Pembelajaran"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="rounded-lg shadow"
                      ></iframe>
                    </div>
                  )}
                  
                  {/* User Notes */}
                  <div className="mt-6">
                    <label className="block font-bold mb-2">📝 Catatan Anda:</label>
                    <textarea
                      className="w-full border rounded-lg p-3"
                      rows={4}
                      value={userNotes[activeChapterData.id] || ''}
                      onChange={e => setUserNotes({ ...userNotes, [activeChapterData.id]: e.target.value })}
                      placeholder="Tulis catatan Anda untuk bab ini..."
                    />
                  </div>
                </div>
              )}

              {/* Quiz Section */}
              {showQuiz && !showResult && course.quizzes && course.quizzes.length > 0 && (
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <h2 className="text-2xl font-bold">📝 Quiz - {course.title}</h2>
                      <div className={`text-lg font-bold ${timer <= 10 ? 'text-red-600' : 'text-blue-600'}`}>
                        ⏰ {timer}s
                      </div>
                    </div>
                    <div className="text-sm text-gray-600">
                      Soal {quizStep + 1} dari {course.quizzes.length}
                    </div>
                  </div>
                  
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-4">{course.quizzes[quizStep].question}</h3>
                    <div className="space-y-3">
                      {course.quizzes[quizStep].options.map((option, idx) => (
                        <button
                          key={option.id}
                          className={`w-full text-left p-4 rounded-lg border-2 transition ${
                            answers[quizStep] === idx
                              ? 'border-blue-600 bg-blue-50'
                              : 'border-gray-200 hover:border-blue-300'
                          }`}
                          onClick={() => handleAnswer(idx)}
                        >
                          {option.text}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <button
                    className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 transition-colors"
                    onClick={nextQuestion}
                    disabled={answers[quizStep] === null}
                  >
                    {quizStep < course.quizzes.length - 1 ? 'Soal Berikutnya →' : 'Selesai & Lihat Hasil'}
                  </button>
                </div>
              )}

              {/* Quiz Results */}
              {showResult && course.quizzes && (
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h2 className="text-2xl font-bold mb-4">🎉 Hasil Quiz</h2>
                  <div className="mb-6 text-center">
                    <div className="text-4xl font-bold mb-2 text-blue-600">
                      {score} / {course.quizzes.length}
                    </div>
                    <div className="text-lg">
                      Skor: {Math.round((score / course.quizzes.length) * 100)}%
                    </div>
                    <div className={`text-lg font-semibold mt-2 ${
                      score / course.quizzes.length >= 0.8 ? 'text-green-600' :
                      score / course.quizzes.length >= 0.6 ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                      {score / course.quizzes.length >= 0.8 ? '🎉 Luar Biasa!' :
                       score / course.quizzes.length >= 0.6 ? '👍 Cukup Baik' : '💪 Perlu Belajar Lagi'}
                    </div>
                  </div>
                  
                  <h3 className="font-bold mb-4">📋 Pembahasan:</h3>
                  {course.quizzes.map((q, i) => (
                    <div key={q.id} className="mb-4 p-4 border rounded-lg">
                      <div className="font-semibold mb-2">{i + 1}. {q.question}</div>
                      <div className="flex justify-between">
                        <div>
                          <div className={answers[i] === q.answer ? 'text-green-600' : 'text-red-600'}>
                            Jawaban Anda: {answers[i] !== null ? q.options[answers[i]]?.text : '(Tidak dijawab)'}
                          </div>
                          {answers[i] !== q.answer && (
                            <div className="text-green-600">
                              Jawaban Benar: {q.options[q.answer]?.text}
                            </div>
                          )}
                        </div>
                        <div className="text-2xl">
                          {answers[i] === q.answer ? '✅' : '❌'}
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  <div className="mt-6 flex gap-4">
                    <button
                      className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                      onClick={() => {setShowQuiz(false); setShowResult(false); setQuizStep(0);}}
                    >
                      Kembali ke Materi
                    </button>
                    <button
                      className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors"
                      onClick={() => {
                        setShowQuiz(true);
                        setShowResult(false);
                        setQuizStep(0);
                        setAnswers(Array(course.quizzes.length).fill(null));
                        const timeByLevel = course.level === 'Pemula' ? 90 : course.level === 'Menengah' ? 60 : 45;
                        setTimer(timeByLevel);
                      }}
                    >
                      Ulangi Quiz
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
