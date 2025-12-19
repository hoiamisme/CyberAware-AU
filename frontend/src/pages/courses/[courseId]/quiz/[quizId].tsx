// Futuristic Quiz Interface for CyberAware AU
import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Header from '../../../../components/MainHeader';
import { useAuth } from '../../../../contexts/AuthContext';
import { SimpleGamification } from '../../../../components/SimpleGamification';
import { AnswerFeedback } from '../../../../components/AnswerFeedback';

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
  
  // Gamification states
  const [gamificationScore, setGamificationScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState<boolean | undefined>(undefined);
  const [earnedPoints, setEarnedPoints] = useState<number>(0);
  const [showGamificationFeedback, setShowGamificationFeedback] = useState(false);
  const [powerUps, setPowerUps] = useState([
    { type: '50/50', count: 2, icon: 'target' },
    { type: 'Skip', count: 1, icon: 'skip' },
    { type: 'Time', count: 1, icon: 'clock' }
  ]);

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
    if (!quiz || showGamificationFeedback) return; // Prevent multiple selections
    
    setAnswers(prev => ({
      ...prev,
      [questionIndex]: answerIndex
    }));
    
    // Gamification feedback
    const question = quiz.questions[questionIndex];
    const correct = answerIndex === question.answer;
    
    setIsAnswerCorrect(correct);
    setShowGamificationFeedback(true);
    
    if (correct) {
      // Calculate points: base 100 + streak bonus
      const basePoints = 100;
      const streakBonus = streak * 10;
      const totalPoints = basePoints + streakBonus;
      
      setEarnedPoints(totalPoints);
      setGamificationScore(prev => prev + totalPoints);
      setStreak(prev => prev + 1);
    } else {
      setEarnedPoints(0);
      setStreak(0); // Reset streak on wrong answer
    }
    
    // Auto-advance to next question after feedback
    setTimeout(() => {
      setShowGamificationFeedback(false);
      setIsAnswerCorrect(undefined);
      if (questionIndex < quiz.questions.length - 1) {
        setCurrentQuestion(questionIndex + 1);
      } else {
        // Last question - show submit button
      }
    }, 2500);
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
  
  // Power-up handlers
  const handleUsePowerUp = (type: string) => {
    if (!quiz) return;
    
    const powerUpIndex = powerUps.findIndex(p => p.type === type);
    if (powerUpIndex === -1 || powerUps[powerUpIndex].count === 0) return;
    
    // Decrease power-up count
    const newPowerUps = [...powerUps];
    newPowerUps[powerUpIndex].count--;
    setPowerUps(newPowerUps);
    
    // Apply power-up effect
    switch (type) {
      case '50/50':
        // Remove 2 wrong answers (would need to modify UI to show this)
        alert('50/50 activated! 2 wrong answers removed.');
        break;
      case 'Skip':
        if (currentQuestion < quiz.questions.length - 1) {
          setCurrentQuestion(prev => prev + 1);
        }
        break;
      case 'Time':
        setTimeRemaining(prev => prev + 60); // Add 60 seconds
        break;
    }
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
            <div className="flex justify-center mb-6 opacity-70">
              <svg className="w-32 h-32 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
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
              <svg className="w-24 h-24 mx-auto mb-6 text-cyan-400 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              <h1 className="text-4xl font-extrabold mb-4 bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                {quiz.title}
              </h1>
              <p className="text-xl text-cyan-300 mb-8 leading-relaxed">{quiz.description}</p>
              
              <div className="grid md:grid-cols-3 gap-6 mb-8">
                <div className="bg-gradient-to-r from-blue-500/20 to-cyan-500/20 backdrop-blur-sm rounded-xl p-4 border border-blue-500/40">
                  <svg className="w-12 h-12 mx-auto mb-2 text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div className="text-blue-200 font-bold">Time Limit</div>
                  <div className="text-cyan-300 text-lg">{quiz.timeLimit} minutes</div>
                </div>
                <div className="bg-gradient-to-r from-purple-500/20 to-indigo-500/20 backdrop-blur-sm rounded-xl p-4 border border-purple-500/40">
                  <svg className="w-12 h-12 mx-auto mb-2 text-purple-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  <div className="text-purple-200 font-bold">Questions</div>
                  <div className="text-cyan-300 text-lg">{quiz.questions.length} items</div>
                </div>
                <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 backdrop-blur-sm rounded-xl p-4 border border-green-500/40">
                  <svg className="w-12 h-12 mx-auto mb-2 text-green-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                  </svg>
                  <div className="text-green-200 font-bold">Passing Score</div>
                  <div className="text-cyan-300 text-lg">{quiz.passingScore}%</div>
                </div>
              </div>
              
              <button
                onClick={handleStartQuiz}
                className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-12 py-4 rounded-2xl font-bold text-xl hover:from-cyan-600 hover:to-blue-700 transform hover:scale-105 transition-all duration-300 shadow-xl border border-cyan-400/50 inline-flex items-center gap-3"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Start Cyber Challenge
              </button>
            </div>
          ) : showResults ? (
            // Results Screen
            <div className="bg-gradient-to-br from-gray-800/60 to-gray-900/80 backdrop-blur-md rounded-3xl shadow-2xl border border-cyan-500/30 p-12">
              <div className="text-center mb-8">
                <div className={`flex justify-center mb-6 ${isPassed ? 'animate-bounce' : 'animate-pulse'}`}>
                  {isPassed ? (
                    <svg className="w-32 h-32 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  ) : (
                    <svg className="w-32 h-32 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  )}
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
                <h3 className="text-2xl font-bold text-cyan-300 mb-4 flex items-center gap-2">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                  Answer Review
                </h3>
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
                                {optionIndex === question.answer && (
                                  <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                  </svg>
                                )}
                                {answers[index] === optionIndex && optionIndex !== question.answer && (
                                  <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                  </svg>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                        {question.explanation && (
                          <div className="mt-4 p-4 bg-blue-500/20 border border-blue-500/40 rounded-lg">
                            <div className="text-blue-200 font-semibold mb-2 flex items-center gap-2">
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                              </svg>
                              Explanation:
                            </div>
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
                    className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-8 py-4 rounded-xl font-bold hover:from-cyan-600 hover:to-blue-700 transform hover:scale-105 transition-all duration-300 shadow-xl inline-flex items-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Retake Quiz
                  </button>
                )}
              </div>
            </div>
          ) : (
            // Quiz Questions Screen
            <>
              {/* Answer Feedback Overlay */}
              {showGamificationFeedback && isAnswerCorrect !== undefined && (
                <AnswerFeedback
                  isCorrect={isAnswerCorrect}
                  points={earnedPoints}
                  onClose={() => setShowGamificationFeedback(false)}
                />
              )}
              
              {/* Simple Gamification Component */}
              <SimpleGamification
                currentQuestion={currentQuestion}
                totalQuestions={quiz.questions.length}
                score={gamificationScore}
                streak={streak}
                timeRemaining={timeRemaining}
                powerUps={powerUps}
                onUsePowerUp={handleUsePowerUp}
              />
              
              <div className="space-y-6">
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
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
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
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
            </div>
            </>
          )}
          
        </div>
      </div>
    </div>
  );
}
