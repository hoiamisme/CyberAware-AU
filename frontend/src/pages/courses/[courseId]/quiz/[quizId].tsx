// Futuristic Quiz Interface for CyberAware AU
import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Header from '../../../../components/MainHeader';
import { useAuth } from '../../../../contexts/AuthContext';

interface QuizQuestion {
  id: number;
  question: string;
  options: QuizOption[];
  answer: number;
  explanation?: string;
}

interface QuizOption {
  id: number;
  text: string;
  order: number;
}

interface Quiz {
  id: number;
  title: string;
  description: string;
  questions: QuizQuestion[];
  timeLimit: number; // in minutes
  passingScore: number; // percentage
}

export default function FuturisticQuizPage() {
  const router = useRouter();
  const { courseId, quizId } = router.query;
  const { isAuthenticated, user } = useAuth();
  
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<{ [key: number]: number }>({});
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);
  const [isPassed, setIsPassed] = useState(false);

  // Fetch quiz data
  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        // Mock quiz data - in real implementation, fetch from API
        const mockQuiz: Quiz = {
          id: parseInt(quizId as string),
          title: "Cyber Security Assessment",
          description: "Test your knowledge of cyber security fundamentals",
          timeLimit: 30, // 30 minutes
          passingScore: 70, // 70%
          questions: [
            {
              id: 1,
              question: "Apa yang dimaksud dengan phishing?",
              options: [
                { id: 1, text: "Teknik memancing ikan digital", order: 1 },
                { id: 2, text: "Serangan untuk mencuri informasi pribadi melalui email palsu", order: 2 },
                { id: 3, text: "Metode enkripsi data", order: 3 },
                { id: 4, text: "Jenis firewall", order: 4 }
              ],
              answer: 1, // index 1 = option 2
              explanation: "Phishing adalah serangan siber yang menggunakan email, pesan teks, atau situs web palsu untuk mencuri informasi pribadi seperti password atau nomor kartu kredit."
            },
            {
              id: 2,
              question: "Manakah yang merupakan password yang kuat?",
              options: [
                { id: 1, text: "password123", order: 1 },
                { id: 2, text: "MyN@me123", order: 2 },
                { id: 3, text: "Cy8er$ecur1ty!2024", order: 3 },
                { id: 4, text: "12345678", order: 4 }
              ],
              answer: 2, // index 2 = option 3
              explanation: "Password yang kuat harus mengandung kombinasi huruf besar, huruf kecil, angka, dan simbol khusus, serta memiliki panjang minimal 12 karakter."
            },
            {
              id: 3,
              question: "Apa tujuan utama dari two-factor authentication (2FA)?",
              options: [
                { id: 1, text: "Mempercepat proses login", order: 1 },
                { id: 2, text: "Menambah lapisan keamanan tambahan", order: 2 },
                { id: 3, text: "Mengurangi penggunaan password", order: 3 },
                { id: 4, text: "Menghemat biaya keamanan", order: 4 }
              ],
              answer: 1, // index 1 = option 2
              explanation: "Two-factor authentication menambah lapisan keamanan dengan memerlukan dua bentuk verifikasi: sesuatu yang Anda tahu (password) dan sesuatu yang Anda miliki (ponsel/token)."
            }
          ]
        };
        
        setQuiz(mockQuiz);
        setTimeRemaining(mockQuiz.timeLimit * 60); // Convert to seconds
      } catch (error) {
        console.error('Error fetching quiz:', error);
      } finally {
        setLoading(false);
      }
    };

    if (quizId) {
      fetchQuiz();
    }
  }, [quizId]);

  // Timer countdown
  useEffect(() => {
    if (quizStarted && !quizCompleted && timeRemaining > 0) {
      const timer = setTimeout(() => setTimeRemaining(prev => prev - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeRemaining === 0 && quizStarted && !quizCompleted) {
      handleSubmitQuiz();
    }
  }, [quizStarted, quizCompleted, timeRemaining]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartQuiz = () => {
    setQuizStarted(true);
  };

  const handleAnswerSelect = (questionIndex: number, answerIndex: number) => {
    setAnswers(prev => ({
      ...prev,
      [questionIndex]: answerIndex
    }));
  };

  const handleNextQuestion = () => {
    if (currentQuestion < (quiz?.questions.length || 0) - 1) {
      setCurrentQuestion(prev => prev + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const handleSubmitQuiz = () => {
    if (!quiz) return;

    let correctAnswers = 0;
    quiz.questions.forEach((question, index) => {
      if (answers[index] === question.answer) {
        correctAnswers++;
      }
    });

    const finalScore = Math.round((correctAnswers / quiz.questions.length) * 100);
    const passed = finalScore >= quiz.passingScore;

    setScore(finalScore);
    setIsPassed(passed);
    setQuizCompleted(true);
    setShowResults(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 relative overflow-hidden">
        <div className="absolute inset-0 opacity-30 -z-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
        </div>
        <Header />
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center bg-gradient-to-br from-gray-800/60 to-gray-900/80 backdrop-blur-md rounded-2xl border border-cyan-500/30 p-12 shadow-2xl">
            <div className="w-20 h-20 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
            <p className="text-2xl text-cyan-300 font-bold animate-pulse">Loading Cyber Quiz...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 relative overflow-hidden">
        <Header />
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center bg-gradient-to-br from-gray-800/60 to-gray-900/80 backdrop-blur-md rounded-2xl border border-cyan-500/30 p-12 shadow-2xl">
            <div className="text-8xl mb-6 opacity-70">❌</div>
            <h2 className="text-3xl font-bold text-white mb-6">Quiz Not Found</h2>
            <Link href={`/courses/${courseId}`}>
              <button className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-8 py-4 rounded-2xl font-bold hover:from-cyan-600 hover:to-blue-700 transform hover:scale-105 transition-all duration-300 shadow-xl">
                Back to Course
              </button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 relative overflow-hidden">
      {/* Futuristic Background Effects */}
      <div className="absolute inset-0 opacity-30 -z-10">
        <div className="absolute top-20 left-10 w-72 h-72 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
        <div className="absolute top-40 right-20 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-2000"></div>
        <div className="absolute -bottom-32 left-40 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-4000"></div>
      </div>
      
      <Header />
      
      <div className="relative z-10 py-12">
        <div className="max-w-4xl mx-auto px-6">
          
          {!quizStarted ? (
            // Quiz Start Screen
            <div className="bg-gradient-to-br from-gray-800/60 to-gray-900/80 backdrop-blur-md rounded-3xl shadow-2xl border border-cyan-500/30 p-12 text-center">
              <div className="text-6xl mb-6 animate-bounce">🧠</div>
              <h1 className="text-4xl font-extrabold mb-4 bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                {quiz.title}
              </h1>
              <p className="text-xl text-cyan-300 mb-8 leading-relaxed">{quiz.description}</p>
              
              <div className="grid md:grid-cols-3 gap-6 mb-8">
                <div className="bg-gradient-to-r from-blue-500/20 to-cyan-500/20 backdrop-blur-sm rounded-xl p-4 border border-blue-500/40">
                  <div className="text-3xl mb-2">⏰</div>
                  <div className="text-blue-200 font-bold">Time Limit</div>
                  <div className="text-cyan-300 text-lg">{quiz.timeLimit} minutes</div>
                </div>
                <div className="bg-gradient-to-r from-purple-500/20 to-indigo-500/20 backdrop-blur-sm rounded-xl p-4 border border-purple-500/40">
                  <div className="text-3xl mb-2">📊</div>
                  <div className="text-purple-200 font-bold">Questions</div>
                  <div className="text-cyan-300 text-lg">{quiz.questions.length} items</div>
                </div>
                <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 backdrop-blur-sm rounded-xl p-4 border border-green-500/40">
                  <div className="text-3xl mb-2">🎯</div>
                  <div className="text-green-200 font-bold">Passing Score</div>
                  <div className="text-cyan-300 text-lg">{quiz.passingScore}%</div>
                </div>
              </div>
              
              <button
                onClick={handleStartQuiz}
                className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-12 py-4 rounded-2xl font-bold text-xl hover:from-cyan-600 hover:to-blue-700 transform hover:scale-105 transition-all duration-300 shadow-xl border border-cyan-400/50"
              >
                🚀 Start Cyber Challenge
              </button>
            </div>
          ) : showResults ? (
            // Results Screen
            <div className="bg-gradient-to-br from-gray-800/60 to-gray-900/80 backdrop-blur-md rounded-3xl shadow-2xl border border-cyan-500/30 p-12">
              <div className="text-center mb-8">
                <div className={`text-8xl mb-6 ${isPassed ? 'animate-bounce' : 'animate-pulse'}`}>
                  {isPassed ? '🎉' : '💪'}
                </div>
                <h2 className={`text-4xl font-bold mb-4 ${
                  isPassed ? 'text-green-400' : 'text-yellow-400'
                }`}>
                  {isPassed ? 'Congratulations! You Passed!' : 'Keep Learning!'}
                </h2>
                <div className="text-6xl font-bold text-cyan-300 mb-2">{score}%</div>
                <p className={`text-xl ${isPassed ? 'text-green-300' : 'text-yellow-300'}`}>
                  You got {quiz.questions.filter((_, index) => answers[index] === quiz.questions[index].answer).length} out of {quiz.questions.length} questions correct
                </p>
              </div>
              
              {/* Answer Review */}
              <div className="space-y-6 mb-8">
                <h3 className="text-2xl font-bold text-cyan-300 mb-4">📋 Answer Review</h3>
                {quiz.questions.map((question, index) => (
                  <div key={question.id} className="bg-gradient-to-r from-gray-700/40 to-gray-800/40 rounded-xl p-6 border border-gray-600/50">
                    <div className="flex items-start gap-4 mb-4">
                      <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                        answers[index] === question.answer
                          ? 'bg-green-500 text-white'
                          : 'bg-red-500 text-white'
                      }`}>
                        {index + 1}
                      </span>
                      <div className="flex-1">
                        <h4 className="text-lg font-semibold text-white mb-3">{question.question}</h4>
                        <div className="space-y-2">
                          {question.options.map((option, optionIndex) => (
                            <div
                              key={option.id}
                              className={`p-3 rounded-lg border ${
                                optionIndex === question.answer
                                  ? 'bg-green-500/20 border-green-500/50 text-green-200'
                                  : answers[index] === optionIndex && optionIndex !== question.answer
                                    ? 'bg-red-500/20 border-red-500/50 text-red-200'
                                    : 'bg-gray-600/30 border-gray-500/50 text-gray-300'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span>{option.text}</span>
                                {optionIndex === question.answer && <span className="text-green-400">✅</span>}
                                {answers[index] === optionIndex && optionIndex !== question.answer && <span className="text-red-400">❌</span>}
                              </div>
                            </div>
                          ))}
                        </div>
                        {question.explanation && (
                          <div className="mt-4 p-4 bg-blue-500/20 border border-blue-500/40 rounded-lg">
                            <div className="text-blue-200 font-semibold mb-2">💡 Explanation:</div>
                            <p className="text-blue-100 text-sm leading-relaxed">{question.explanation}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="flex justify-center gap-4">
                <Link href={`/courses/${courseId}`}>
                  <button className="bg-gradient-to-r from-gray-600/30 to-gray-700/30 text-gray-300 px-8 py-4 rounded-xl hover:from-gray-500/40 hover:to-gray-600/40 transition-all duration-300 border border-gray-500/40 font-bold">
                    Back to Course
                  </button>
                </Link>
                {!isPassed && (
                  <button
                    onClick={() => {
                      setQuizStarted(false);
                      setQuizCompleted(false);
                      setShowResults(false);
                      setCurrentQuestion(0);
                      setAnswers({});
                      setTimeRemaining(quiz.timeLimit * 60);
                    }}
                    className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-8 py-4 rounded-xl font-bold hover:from-cyan-600 hover:to-blue-700 transform hover:scale-105 transition-all duration-300 shadow-xl"
                  >
                    🔄 Retake Quiz
                  </button>
                )}
              </div>
            </div>
          ) : (
            // Quiz Questions Screen
            <div className="space-y-6">
              {/* Timer and Progress Header */}
              <div className="bg-gradient-to-br from-gray-800/60 to-gray-900/80 backdrop-blur-md rounded-2xl shadow-2xl border border-cyan-500/30 p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="text-cyan-300 font-bold">
                      Question {currentQuestion + 1} of {quiz.questions.length}
                    </div>
                    <div className="w-48 bg-gray-700/50 rounded-full h-3">
                      <div 
                        className="bg-gradient-to-r from-cyan-400 to-blue-500 h-3 rounded-full transition-all duration-300 shadow-lg"
                        style={{ width: `${((currentQuestion + 1) / quiz.questions.length) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className={`text-2xl font-bold px-4 py-2 rounded-xl ${
                    timeRemaining < 300 ? 'text-red-400 bg-red-500/20 border border-red-500/50 animate-pulse' : 'text-cyan-300 bg-cyan-500/20 border border-cyan-500/50'
                  }`}>
                    ⏰ {formatTime(timeRemaining)}
                  </div>
                </div>
              </div>

              {/* Current Question */}
              <div className="bg-gradient-to-br from-gray-800/60 to-gray-900/80 backdrop-blur-md rounded-2xl shadow-2xl border border-cyan-500/30 p-8">
                <h2 className="text-2xl font-bold text-white mb-8 leading-relaxed">
                  {quiz.questions[currentQuestion].question}
                </h2>
                
                <div className="space-y-4 mb-8">
                  {quiz.questions[currentQuestion].options.map((option, index) => (
                    <button
                      key={option.id}
                      onClick={() => handleAnswerSelect(currentQuestion, index)}
                      className={`w-full text-left p-6 rounded-xl transition-all duration-300 border ${
                        answers[currentQuestion] === index
                          ? 'bg-gradient-to-r from-cyan-500/30 to-blue-500/30 border-cyan-400 shadow-lg'
                          : 'bg-gradient-to-r from-gray-700/30 to-gray-800/30 border-gray-600 hover:border-cyan-500/50 hover:shadow-cyan-500/20 hover:shadow-lg'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                          answers[currentQuestion] === index
                            ? 'bg-cyan-400 text-black'
                            : 'bg-gray-600 text-white'
                        }`}>
                          {String.fromCharCode(65 + index)}
                        </div>
                        <span className="text-white text-lg">{option.text}</span>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Navigation Buttons */}
                <div className="flex justify-between items-center">
                  <button
                    onClick={handlePreviousQuestion}
                    disabled={currentQuestion === 0}
                    className="flex items-center gap-3 bg-gradient-to-r from-gray-600/30 to-gray-700/30 text-gray-300 px-6 py-4 rounded-xl hover:from-gray-500/40 hover:to-gray-600/40 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 border border-gray-500/40"
                  >
                    <span className="text-xl">⬅️</span>
                    <span className="font-bold">Previous</span>
                  </button>
                  
                  <div className="text-cyan-300 text-sm">
                    {Object.keys(answers).length} of {quiz.questions.length} answered
                  </div>
                  
                  {currentQuestion < quiz.questions.length - 1 ? (
                    <button
                      onClick={handleNextQuestion}
                      className="flex items-center gap-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-6 py-4 rounded-xl font-bold hover:from-cyan-600 hover:to-blue-700 transform hover:scale-105 transition-all duration-300 shadow-xl"
                    >
                      <span className="font-bold">Next</span>
                      <span className="text-xl">➡️</span>
                    </button>
                  ) : (
                    <button
                      onClick={handleSubmitQuiz}
                      className="flex items-center gap-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-8 py-4 rounded-xl font-bold hover:from-green-600 hover:to-emerald-700 transform hover:scale-105 transition-all duration-300 shadow-xl"
                    >
                      <span className="font-bold">Submit Quiz</span>
                      <span className="text-xl">🎯</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
          
        </div>
      </div>
    </div>
  );
}
