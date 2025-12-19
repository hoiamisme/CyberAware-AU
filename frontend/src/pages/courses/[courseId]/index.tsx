import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Header from '../../../components/MainHeader';
import Certificate from '../../../components/Certificate';
import { useAuth } from '../../../contexts/AuthContext';
import { getValidToken } from '../../../utils/tokenUtils';
import { cleanMarkdownForDisplay } from '../../../utils/markdownCleaner';
import { SimpleGamification } from '../../../components/SimpleGamification';
import { AnswerFeedback } from '../../../components/AnswerFeedback';

interface Course {
  id: number;
  title: string;
  description: string;
  level: string;
  duration: string;
  chapters: Chapter[];
  quizzes: QuizQuestion[];
}

interface Chapter {
  id: number;
  title: string;
  content: string;
  videoUrl?: string;
  order: number;
}

interface QuizQuestion {
  id: number;
  question: string;
  options: QuizOption[];
  answer: number;
}

interface QuizOption {
  id: number;
  text: string;
  order: number;
}

interface RandomizedQuizQuestion {
  id: number;
  originalId: number;
  question: string;
  options: RandomizedQuizOption[];
  correctAnswerIndex: number;
  originalCorrectAnswer: number;
}

interface RandomizedQuizOption {
  id: number | string;
  originalId: number;
  text: string;
  randomizedOrder: number;
  originalOrder: number;
}

interface QuizSessionData {
  sessionId: string;
  questions: RandomizedQuizQuestion[];
  expiresAt: string;
  isExistingSession: boolean;
}

interface QuizStatus {
  canAttemptQuiz: boolean;
  cooldownRemaining: number;
  lastAttemptScore?: number;
  totalQuestions?: number;
  hasEverAttempted: boolean;
  isPerfectScore?: boolean;
  cooldownUntil?: string;
}

// Function to format countdown time
const formatCountdown = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
};

// Function to convert YouTube URL to embed URL
const getEmbedUrl = (url: string): string => {
  if (!url) return '';
  
  // YouTube URL patterns
  const youtubeRegex = /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/;
  const match = url.match(youtubeRegex);
  
  if (match && match[1]) {
    return `https://www.youtube.com/embed/${match[1]}`;
  }
  
  // If already an embed URL or other video service, return as is
  if (url.includes('embed') || url.includes('vimeo') || url.includes('dailymotion')) {
    return url;
  }
  
  // Return original URL if no pattern matches
  return url;
};

// Function to check if URL is a valid video URL
const isValidVideoUrl = (url: string): boolean => {
  if (!url) return false;
  
  const videoPatterns = [
    /youtube\.com\/watch\?v=/,
    /youtu\.be\//,
    /youtube\.com\/embed\//,
    /vimeo\.com\//,
    /dailymotion\.com\//,
    /\.mp4$/,
    /\.webm$/,
    /\.ogg$/
  ];
  
  return videoPatterns.some(pattern => pattern.test(url));
};

export default function CourseDetail() {
  const router = useRouter();
  const { courseId } = router.query;
  const [course, setCourse] = useState<Course | null>(null);
  const [activeChapter, setActiveChapter] = useState<number>(0);
  const [showQuiz, setShowQuiz] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [quizStep, setQuizStep] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [score, setScore] = useState(0);
  const [timer, setTimer] = useState(90);
  const [userNotes, setUserNotes] = useState<{[key: number]: string}>({});
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [enrollmentProgress, setEnrollmentProgress] = useState(0);
  const [enrollmentId, setEnrollmentId] = useState<number | null>(null);
  const [showCertificate, setShowCertificate] = useState(false);
  const [certificate, setCertificate] = useState<any>(null);
  const [showEnrollmentPopup, setShowEnrollmentPopup] = useState(false);
  const [activeStudySession, setActiveStudySession] = useState<number | null>(null);
  const [quizStatus, setQuizStatus] = useState<QuizStatus | null>(null);
  const [cooldownTimer, setCooldownTimer] = useState<number>(0);
  const [randomizedQuiz, setRandomizedQuiz] = useState<QuizSessionData | null>(null);
  const [currentQuizSession, setCurrentQuizSession] = useState<string | null>(null);
  const [quizTotalQuestions, setQuizTotalQuestions] = useState<number>(0);
  const [quizDetailResults, setQuizDetailResults] = useState<any[] | null>(null);
  const studyStartTime = useRef<Date | null>(null);
  const { isAuthenticated, user } = useAuth();

  // Gamification states
  const [gamificationScore, setGamificationScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState<boolean | undefined>(undefined);
  const [earnedPoints, setEarnedPoints] = useState(0);
  const [showGamificationFeedback, setShowGamificationFeedback] = useState(false);
  const [powerUps, setPowerUps] = useState([
    { type: '50/50', count: 2, icon: 'target' },
    { type: 'Double Score', count: 1, icon: 'lightning' },
    { type: 'Time', count: 1, icon: 'clock' }
  ]);
  const [disabledOptions, setDisabledOptions] = useState<number[]>([]); // Untuk 50/50
  const [answerLocked, setAnswerLocked] = useState(false); // Lock answer setelah diklik
  const [lastStreakMilestone, setLastStreakMilestone] = useState(0); // Track streak untuk reward
  const [doubleScoreActive, setDoubleScoreActive] = useState(false); // Track jika double score aktif
  const [wrongAnswers, setWrongAnswers] = useState<number[]>([]); // Track soal yang salah (index)
  const [redemptionUsed, setRedemptionUsed] = useState(false); // Track apakah redemption sudah dipakai
  const [showRedemption, setShowRedemption] = useState(false); // Show redemption modal
  const [isRedemptionMode, setIsRedemptionMode] = useState(false); // Track jika sedang dalam mode redemption

  // Function to start study session
  const startStudySession = async () => {
    if (!isAuthenticated || !course || activeStudySession) return;
    
    try {
      const token = getValidToken();
      if (!token) return;
      
      const response = await fetch('/api/study-sessions/start', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ courseId: course.id })
      });
      
      if (response.ok) {
        const data = await response.json();
        setActiveStudySession(data.sessionId);
        studyStartTime.current = new Date();
        console.log('Study session started:', data.sessionId);
      }
    } catch (error) {
      console.error('Error starting study session:', error);
    }
  };

  // Function to end study session
  const endStudySession = async () => {
    if (!activeStudySession || !course) return;
    
    try {
      const token = getValidToken();
      if (!token) return;
      
      const response = await fetch('/api/study-sessions/end', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ courseId: course.id })
      });
      
      if (response.ok) {
        const data = await response.json();
        setActiveStudySession(null);
        studyStartTime.current = null;
        console.log('Study session ended:', data.duration, 'minutes');
      }
    } catch (error) {
      console.error('Error ending study session:', error);
    }
  };

  // Function to check quiz status and cooldown
  const checkQuizStatus = async () => {
    if (!isAuthenticated || !course) return;
    
    try {
      const token = getValidToken();
      if (!token) return;
      
      console.log('🔍 Checking quiz status for course:', course.id);
      
      const response = await fetch(`/api/quiz-attempts/status?courseId=${course.id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const status = await response.json();
        console.log('📊 Quiz status received:', status);
        setQuizStatus(status);
        
        // If there's a cooldown, start the countdown timer
        if (!status.canAttemptQuiz && status.cooldownRemaining > 0) {
          console.log('⏰ Setting cooldown timer:', status.cooldownRemaining, 'seconds');
          setCooldownTimer(status.cooldownRemaining);
        } else {
          console.log('✅ No cooldown active or user can attempt quiz');
          setCooldownTimer(0);
        }
      } else {
        console.error('❌ Failed to check quiz status:', response.status);
      }
    } catch (error) {
      console.error('Error checking quiz status:', error);
    }
  };

  // Function to submit quiz attempt
  const submitQuizAttempt = async (score: number, totalQuestions: number) => {
    if (!course) return;
    
    try {
      const token = getValidToken();
      if (!token) return;
      
      console.log('📤 Submitting quiz attempt:', { score, totalQuestions });
      
      const response = await fetch('/api/quiz-attempts/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          courseId: course.id,
          score: score,
          totalQuestions: totalQuestions
        })
      });
      
      if (response.ok) {
        const result = await response.json();
        console.log('✅ Quiz attempt submitted:', result);
        
        // Update quiz status
        await checkQuizStatus();
        
        // If passing score (80%+), clear cooldown
        if (result.isPerfectScore) {
          console.log('✅ Passing score, clearing cooldown');
          setCooldownTimer(0);
        } else if (result.nextAttemptIn > 0) {
          // If not passing score, set cooldown
          console.log('⏰ Non-passing score, setting cooldown:', result.nextAttemptIn);
          setCooldownTimer(result.nextAttemptIn);
        }
        
        return result;
      }
    } catch (error) {
      console.error('Error submitting quiz attempt:', error);
    }
  };

  // Function to start randomized quiz
  const startRandomizedQuiz = async () => {
    if (!course) return;
    
    console.log('🚀 Attempting to start quiz...');
    console.log('📊 Current quiz status:', quizStatus);
    console.log('⏰ Current cooldown timer:', cooldownTimer);
    
    // Check cooldown status first
    if (quizStatus && !quizStatus.canAttemptQuiz) {
      console.log('🔒 Quiz blocked by cooldown');
      alert('Quiz masih dalam cooldown. Tunggu hingga cooldown selesai.');
      return;
    }
    
    try {
      const token = getValidToken();
      if (!token) return;
      
      const response = await fetch('/api/quiz/start-randomized', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ courseId: course.id })
      });
      
      if (response.ok) {
        const quizData = await response.json();
        console.log('✅ Quiz started successfully');
        setRandomizedQuiz(quizData);
        setCurrentQuizSession(quizData.sessionId);
        setAnswers(Array(quizData.questions.length).fill(null));
        setScore(0); // Reset score
        
        // Reset gamification states
        setGamificationScore(0);
        setStreak(0);
        setIsAnswerCorrect(undefined);
        setEarnedPoints(0);
        setShowGamificationFeedback(false);
        setPowerUps([
          { type: '50/50', count: 2, icon: 'target' },
          { type: 'Double Score', count: 1, icon: 'lightning' },
          { type: 'Time', count: 2, icon: 'clock' }
        ]);
        setDisabledOptions([]);
        setAnswerLocked(false);
        setLastStreakMilestone(0);
        setDoubleScoreActive(false);
        setWrongAnswers([]);
        setRedemptionUsed(false);
        setShowRedemption(false);
        setIsRedemptionMode(false);
        
        setShowQuiz(true);
        setShowResult(false);
        setQuizStep(0);
        
        // Set timer based on level (diperpanjang untuk memberi waktu berpikir)
        // Pemula: 5 menit, Menengah: 4 menit, Advanced: 3 menit
        const timeByLevel = course.level === 'Pemula' ? 300 : course.level === 'Menengah' ? 240 : 180;
        setTimer(timeByLevel);
        
        console.log('Randomized quiz started:', quizData.sessionId);
      } else {
        const error = await response.json();
        console.error('Failed to start randomized quiz:', error);
        
        // If cooldown error, update status and show appropriate message
        if (response.status === 429) {
          await checkQuizStatus(); // Refresh quiz status
          if (error.cooldownRemaining) {
            setCooldownTimer(error.cooldownRemaining);
          }
        }
        
        alert('Gagal memulai quiz: ' + error.message);
      }
    } catch (error) {
      console.error('Error starting randomized quiz:', error);
      alert('Terjadi kesalahan saat memulai quiz');
    }
  };

  // Function to handle answer selection with gamification
  // Function to submit randomized quiz
  const submitRandomizedQuiz = async () => {
    if (!currentQuizSession || !randomizedQuiz) return;
    
    try {
      const token = getValidToken();
      if (!token) return;
      
      const response = await fetch('/api/quiz/submit-randomized', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          sessionId: currentQuizSession,
          answers: answers,
          gamificationScore: gamificationScore, // Kirim gamification score
          maxStreak: Math.max(streak, lastStreakMilestone) // Kirim max streak
        })
      });
      
      if (response.ok) {
        const result = await response.json();
        
        // Set the actual score and quiz data from API
        setScore(result.score);
        setQuizTotalQuestions(result.totalQuestions);
        setQuizDetailResults(result.detailedResults);
        
        // Update quiz status
        await checkQuizStatus();
        
        // Update progress if needed
        if (course && isEnrolled) {
          const passed = (result.score / result.totalQuestions) >= 0.7;
          const passingScore = result.isPerfectScore; // isPerfectScore now means 80%+
          const finalProgress = passed ? 100 : Math.max(enrollmentProgress, 90);
          
          console.log('📊 Randomized quiz completion:', {
            score: result.score,
            totalQuestions: result.totalQuestions,
            passed,
            passingScore: result.isPerfectScore,
            percentage: Math.round((result.score / result.totalQuestions) * 100)
          });
          
          setEnrollmentProgress(finalProgress);
          updateProgress(finalProgress);
          
          // Generate certificate for passing score (80%+) - use async IIFE
          if (passingScore) {
            console.log('🎓 Calling generateCertificate for randomized quiz...');
            // Call async function immediately
            (async () => {
              await generateCertificate(result.score, result.totalQuestions);
            })();
          } else {
            console.log('❌ Score below 80%, no certificate generated');
          }
        }
        
        // If not passing score (below 80%), show cooldown message
        if (!result.isPerfectScore && result.nextAttemptIn > 0) {
          console.log('⏰ Setting cooldown timer:', result.nextAttemptIn, 'seconds');
          setCooldownTimer(result.nextAttemptIn);
        } else if (result.isPerfectScore) {
          console.log('✅ Passing score achieved, no cooldown');
          setCooldownTimer(0);
        }
        
        return result;
      } else {
        const error = await response.json();
        console.error('Failed to submit randomized quiz:', error);
        alert('Gagal mengirim jawaban quiz: ' + error.message);
      }
    } catch (error) {
      console.error('Error submitting randomized quiz:', error);
      alert('Terjadi kesalahan saat mengirim jawaban');
    }
  };

  // Function to check if user can access a chapter
  const canAccessChapter = (chapterIndex: number) => {
    if (!isAuthenticated) return chapterIndex === 0; // Non-authenticated users can only see chapter 1
    if (!isEnrolled) return chapterIndex === 0; // Non-enrolled users can only see chapter 1
    return true; // Enrolled users can access all chapters
  };

  // Function to check if user can access quiz
  const canAccessQuiz = () => {
    if (!isAuthenticated || !isEnrolled) return false;
    return true;
  };

  const fetchCourse = useCallback(async (id: number) => {
    try {
      const response = await fetch(`/api/courses/${id}`);
      if (response.ok) {
        const data = await response.json();
        
        // Convert lessons to chapters for compatibility
        if (data.lessons) {
          data.chapters = data.lessons;
        }
        if (data.quiz) {
          data.quizzes = data.quiz;
        }
        
        setCourse(data);
        
        // Set active chapter to first chapter
        if (data.chapters && data.chapters.length > 0) {
          setActiveChapter(data.chapters[0].id);
        }
        
        // Initialize quiz answers
        setAnswers(Array(data.quizzes?.length || 0).fill(null));
        
        // Set timer based on level
        const timeByLevel = data.level === 'Pemula' ? 90 : data.level === 'Menengah' ? 60 : 45;
        setTimer(timeByLevel);
      }
    } catch (error) {
      console.error('Error fetching course:', error);
    }
  }, []);

  const checkEnrollment = useCallback(async (courseId: number) => {
    if (!isAuthenticated) return;
    
    try {
      const token = getValidToken();
      if (!token) {
        console.log('No valid token found for enrollment check');
        return;
      }
      
      const response = await fetch(`/api/enrollments/me`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (response.ok) {
        const enrollments = await response.json();
        const enrollment = enrollments.find((e: any) => e.courseId === courseId);
        console.log('Enrollment check:', { enrollments, courseId, enrollment });
        
        if (enrollment) {
          setIsEnrolled(true);
          setEnrollmentProgress(enrollment.progressPct || 0);
          setEnrollmentId(enrollment.id);
          console.log('Enrollment found:', {
            id: enrollment.id,
            progress: enrollment.progressPct,
            status: enrollment.status
          });
        }
      }
    } catch (error) {
      console.error('Error checking enrollment:', error);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (courseId) {
      fetchCourse(parseInt(courseId as string));
      checkEnrollment(parseInt(courseId as string));
    }
  }, [courseId, fetchCourse, checkEnrollment]);

  // Check quiz status when course and user data is loaded
  useEffect(() => {
    if (course && isAuthenticated && isEnrolled) {
      checkQuizStatus();
    }
  }, [course, isAuthenticated, isEnrolled]);

  // Countdown timer for quiz cooldown
  useEffect(() => {
    if (cooldownTimer > 0) {
      const timer = setInterval(() => {
        setCooldownTimer(prev => {
          if (prev <= 1) {
            // Cooldown finished, check quiz status again
            checkQuizStatus();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [cooldownTimer]);

  // Start study session when component mounts and user is enrolled
  useEffect(() => {
    if (course && isAuthenticated && isEnrolled && !activeStudySession) {
      startStudySession();
    }
  }, [course, isAuthenticated, isEnrolled]);

  // End study session when leaving page or navigating away
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (activeStudySession) {
        endStudySession();
      }
    };

    const handleRouteChange = () => {
      if (activeStudySession) {
        endStudySession();
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    router.events.on('routeChangeStart', handleRouteChange);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      router.events.off('routeChangeStart', handleRouteChange);
      // End session on component unmount
      if (activeStudySession) {
        endStudySession();
      }
    };
  }, [activeStudySession, router.events]);

  const handleEnroll = async () => {
    if (!isAuthenticated || !course) return;
    
    try {
      const token = getValidToken();
      if (!token) {
        console.log('No valid token found for enrollment');
        return;
      }
      
      const response = await fetch('/api/enrollments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          courseId: course.id
        })
      });
      
      if (response.ok) {
        setIsEnrolled(true);
        setEnrollmentProgress(0);
        // Get the new enrollment to get its ID
        await checkEnrollment(course.id);
        alert('Berhasil mendaftar ke kursus!');
      } else {
        const error = await response.json();
        alert(error.message || 'Gagal mendaftar ke kursus');
      }
    } catch (error) {
      console.error('Error enrolling:', error);
      alert('Terjadi kesalahan saat mendaftar');
    }
  };

  const handleChapterChange = (chapterId: number) => {
    setActiveChapter(chapterId);
    
    // Update progress if enrolled
    if (isEnrolled && course) {
      const chapterIndex = course.chapters?.findIndex(ch => ch.id === chapterId) || 0;
      const totalChapters = course.chapters?.length || 1;
      const newProgress = Math.round(((chapterIndex + 1) / totalChapters) * 80); // 80% for completing all chapters
      
      console.log('Chapter change:', {
        chapterId,
        chapterIndex,
        totalChapters,
        newProgress,
        currentProgress: enrollmentProgress,
        enrollmentId
      });
      
      if (newProgress > enrollmentProgress) {
        setEnrollmentProgress(newProgress);
        updateProgress(newProgress);
      }
    }
  };

  // Handle redemption - kembali ke soal yang salah
  const handleRedemption = (wrongQuestionIndex: number) => {
    setShowRedemption(false);
    setRedemptionUsed(true);
    setIsRedemptionMode(true); // Set mode redemption
    setQuizStep(wrongQuestionIndex);
    setAnswerLocked(false);
    setDisabledOptions([]);
    // Hapus jawaban sebelumnya untuk soal ini
    const newAnswers = [...answers];
    newAnswers[wrongQuestionIndex] = null;
    setAnswers(newAnswers);
    // Hapus dari wrongAnswers list
    setWrongAnswers(prev => prev.filter(idx => idx !== wrongQuestionIndex));
  };

  // Skip redemption dan langsung selesai
  const skipRedemption = () => {
    setShowRedemption(false);
    
    // Calculate correct score first
    let correctAnswers = 0;
    
    if (randomizedQuiz && currentQuizSession) {
      // For randomized quiz, we'll get the score from API response
      setShowResult(true);
      submitRandomizedQuiz();
    } else {
      // For legacy quiz system
      if (course?.quizzes) {
        correctAnswers = answers.filter((ans, i) => ans === course.quizzes[i]?.answer).length;
        setScore(correctAnswers);
      }
      setShowResult(true);
    }
  };

  const updateProgress = async (progress: number) => {
    if (!course) {
      console.error('No course available for progress update');
      return;
    }

    try {
      const token = getValidToken();
      if (!token) {
        console.error('No valid token for progress update');
        return;
      }

      const response = await fetch('/api/progress/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          courseId: course.id,
          chapterId: activeChapter,
          progress: progress,
          token: token
        })
      });

      if (response.ok) {
        const result = await response.json();
        console.log('Progress updated successfully:', result);
      } else {
        console.error('Failed to update progress');
      }
    } catch (error) {
      console.error('Error updating progress:', error);
    }
  };

  const handleNextChapter = () => {
    // Check if user is enrolled
    if (!isAuthenticated || !isEnrolled) {
      setShowEnrollmentPopup(true);
      return;
    }

    // If enrolled, proceed with normal navigation
    const currentIndex = course?.chapters?.findIndex(ch => ch.id === activeChapter) || 0;
    if (currentIndex < (course?.chapters?.length || 0) - 1 && course?.chapters) {
      const nextChapter = course.chapters[currentIndex + 1];
      handleChapterChange(nextChapter.id);
    }
  };

  const handleEnrollNow = () => {
    setShowEnrollmentPopup(false);
    // Redirect to enrollment or registration page
    if (!isAuthenticated) {
      router.push('/login');
    } else {
      // If authenticated but not enrolled, show enrollment option
      // You can implement enrollment logic here
      alert('Fitur pendaftaran akan segera tersedia!');
    }
  };

  const generateCertificate = async (score: number, totalQuestions: number) => {
    if (!course) {
      console.error('No course available for certificate generation');
      return;
    }

    console.log('🎓 Generating certificate for:', {
      courseId: course.id,
      courseTitle: course.title,
      score: score,
      totalQuestions: totalQuestions,
      percentage: Math.round((score / totalQuestions) * 100)
    });

    try {
      const token = getValidToken();
      if (!token) {
        console.error('No valid token for certificate generation');
        return;
      }

      const response = await fetch('/api/certificates/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          courseId: course.id,
          score: score,
          totalQuestions: totalQuestions,
          token: token
        })
      });

      if (response.ok) {
        const result = await response.json();
        console.log('✅ Certificate generated successfully:', result);
        setCertificate(result.certificate);
      } else {
        const error = await response.json();
        console.error('❌ Failed to generate certificate:', error);
        
        // If certificate already exists, that's okay - we still want to show modal
        if (error.error && error.error.includes('already exists')) {
          console.log('ℹ️ Certificate already exists, will show modal anyway');
          // Fetch existing certificate
          const existingCert = await fetch(`/api/certificates?courseId=${course.id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (existingCert.ok) {
            const certData = await existingCert.json();
            setCertificate(certData);
          }
        } else {
          // Show error only if it's not a duplicate
          alert(`Gagal generate sertifikat: ${error.error || 'Unknown error'}`);
        }
      }
      
      // IMPORTANT: Always show certificate modal after 2 seconds for passing score
      setTimeout(() => {
        console.log('📜 Showing certificate modal...');
        setShowCertificate(true);
      }, 2000);
      
    } catch (error) {
      console.error('💥 Error generating certificate:', error);
      
      // Even on error, show modal if user passed (certificate might already exist)
      setTimeout(() => {
        console.log('📜 Showing certificate modal despite error...');
        setShowCertificate(true);
      }, 2000);
    }
  };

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

  const handleAnswer = (idx: number) => {
    // Jangan bisa ubah jawaban jika sudah locked
    if (answerLocked) return;
    
    // Jangan bisa pilih opsi yang di-disable (50/50)
    if (disabledOptions.includes(idx)) return;
    
    // Update the answer
    const newAnswers = [...answers];
    newAnswers[quizStep] = idx;
    setAnswers(newAnswers);
    
    // Lock answer setelah diklik
    setAnswerLocked(true);
    
    // Check if answer is correct
    const correctAnswer = randomizedQuiz 
      ? randomizedQuiz.questions[quizStep]?.correctAnswerIndex 
      : course?.quizzes?.[quizStep]?.answer;
    
    const isCorrect = idx === correctAnswer;
    
    // Calculate points with streak and speed bonus
    let points = 0;
    if (isCorrect) {
      points = 100; // Base points
      points += streak * 10; // Streak bonus: 10 points per streak
      
      // Speed bonus: 50 points if answered quickly
      const totalTime = course?.level === 'Pemula' ? 300 : course?.level === 'Menengah' ? 240 : 180;
      if (timer > totalTime * 0.8) {
        points += 50;
      }
      
      // Double score jika aktif
      if (doubleScoreActive) {
        points *= 2;
        setDoubleScoreActive(false); // Reset setelah digunakan
      }
      
      const newStreak = streak + 1;
      setStreak(newStreak);
      setGamificationScore(prev => prev + points);
      
      // Reward power-up setiap 3x streak dengan aturan berurutan
      if (newStreak % 3 === 0 && newStreak > lastStreakMilestone) {
        setLastStreakMilestone(newStreak);
        
        // Tentukan power-up berdasarkan streak ke berapa
        const streakCount = Math.floor(newStreak / 3); // 1, 2, 3, 4, ...
        let rewardType = '';
        
        if (streakCount % 3 === 1) {
          // Streak ke-1 (3x), ke-4 (12x), dst → Double Score
          rewardType = 'Double Score';
        } else if (streakCount % 3 === 2) {
          // Streak ke-2 (6x), ke-5 (15x), dst → 50/50
          rewardType = '50/50';
        } else {
          // Streak ke-3 (9x), ke-6 (18x), dst → Time
          rewardType = 'Time';
        }
        
        setPowerUps(prev => prev.map(p => 
          p.type === rewardType ? { ...p, count: p.count + 1 } : p
        ));
        
        // Show notification
        setTimeout(() => {
          alert(`🎉 Streak ${newStreak}x! Kamu mendapat +1 ${rewardType} power-up!`);
        }, 2200);
      }
    } else {
      setStreak(0); // Reset streak on wrong answer
      setLastStreakMilestone(0); // Reset milestone
      
      // Track wrong answer untuk redemption
      if (!wrongAnswers.includes(quizStep)) {
        setWrongAnswers(prev => [...prev, quizStep]);
      }
    }
    
    // Show feedback
    setIsAnswerCorrect(isCorrect);
    setEarnedPoints(points);
    setShowGamificationFeedback(true);
    
    // Auto-hide feedback after 2 seconds
    setTimeout(() => {
      setShowGamificationFeedback(false);
      
      // Jika dalam redemption mode, langsung selesai
      if (isRedemptionMode) {
        setIsRedemptionMode(false);
        
        // Langsung submit dan tampilkan hasil
        setTimeout(() => {
          if (randomizedQuiz && currentQuizSession) {
            setShowResult(true);
            submitRandomizedQuiz();
          } else if (course?.quizzes) {
            const correctAnswers = answers.filter((ans, i) => ans === course.quizzes[i]?.answer).length;
            setScore(correctAnswers);
            setShowResult(true);
          }
        }, 500);
      } else {
        // Auto-advance to next question (mode normal)
        setTimeout(() => {
          nextQuestion();
        }, 500);
      }
    }, 2000);
  };

  const nextQuestion = () => {
    const totalQuestions = randomizedQuiz ? randomizedQuiz.questions.length : (course?.quizzes?.length || 0);
    
    // Reset lock dan disabled options untuk soal berikutnya
    setAnswerLocked(false);
    setDisabledOptions([]);
    
    if (quizStep < totalQuestions - 1) {
      setQuizStep(quizStep + 1);
    } else {
      // Cek apakah ada jawaban salah dan redemption belum dipakai
      if (wrongAnswers.length > 0 && !redemptionUsed) {
        setShowRedemption(true);
      } else {
        // Calculate correct score first
        let correctAnswers = 0;
        
        if (randomizedQuiz && currentQuizSession) {
          // For randomized quiz, we'll get the score from API response
          setShowResult(true);
          submitRandomizedQuiz();
        } else {
          // For legacy quiz system, calculate score properly
          if (course?.quizzes) {
            correctAnswers = answers.filter((ans, i) => ans === course.quizzes[i]?.answer).length;
          
            // Set the calculated score before showing result
            setScore(correctAnswers);
            console.log('Quiz completion (legacy):', {
              answers,
              correctAnswers,
              totalQuestions: course.quizzes.length,
              quizData: course.quizzes.map((q, i) => ({
                question: q.question,
                userAnswer: answers[i],
                correctAnswer: q.answer,
                isCorrect: answers[i] === q.answer
              }))
            });
          }
        
          setShowResult(true);
        
        // Handle quiz completion for enrolled users
        if (course && isEnrolled) {
          const totalQuestions = course.quizzes.length;
          const passed = (correctAnswers / totalQuestions) >= 0.7;
          const passingScore = correctAnswers >= Math.ceil(totalQuestions * 0.8); // 80% = passing
          const finalProgress = passed ? 100 : Math.max(enrollmentProgress, 90);
          
          console.log('📊 Quiz completion:', {
            totalQuestions,
            correctAnswers,
            passed,
            passingScore,
            percentage: Math.round((correctAnswers / totalQuestions) * 100)
          });
          
          setEnrollmentProgress(finalProgress);
          updateProgress(finalProgress);
          
          // IMPORTANT: Use async IIFE to properly await quiz submission and certificate generation
          (async () => {
            // Submit quiz attempt first
            await submitQuizAttempt(correctAnswers, totalQuestions);
            
            // Generate certificate for passing score (80%+)
            if (passingScore) {
              console.log('🎓 Calling generateCertificate...');
              await generateCertificate(correctAnswers, totalQuestions);
            } else {
              console.log('❌ Score below 80%, no certificate generated');
            }
          })();
        }
        }
      }
    }
  };

  if (!course) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <svg className="w-24 h-24 mx-auto mb-4 text-blue-500 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            <h2 className="text-2xl font-bold mb-4">Loading...</h2>
          </div>
        </div>
      </>
    );
  }

  const activeChapterData = course.chapters?.find(ch => ch.id === activeChapter);

  // Calculate score for quiz results display
  const calculateScore = () => {
    if (randomizedQuiz) {
      // For randomized quiz, score will be set from API response
      return score;
    } else {
      // Legacy quiz system
      return course?.quizzes ? answers.filter((ans, i) => ans === course.quizzes[i]?.answer).length : 0;
    }
  };

  const currentScore = showResult ? score : calculateScore();

  return (
    <>
      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(55, 65, 81, 0.3);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(45deg, #06b6d4, #8b5cf6);
          border-radius: 10px;
          border: 2px solid rgba(55, 65, 81, 0.3);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(45deg, #0891b2, #7c3aed);
        }
      `}</style>
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 relative overflow-hidden">
        {/* Animated Futuristic Background */}
        <div className="absolute inset-0 opacity-30 -z-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
          <div className="absolute top-40 right-20 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-2000"></div>
          <div className="absolute -bottom-32 left-40 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-4000"></div>
        </div>
        
        <Header />
        
        <div className="max-w-7xl mx-auto px-6 py-12 relative z-10">
          {/* Course Header */}
          <div className="bg-gradient-to-br from-gray-800/60 to-gray-900/80 backdrop-blur-md rounded-3xl shadow-2xl border border-cyan-500/30 p-8 mb-8">
            <div className="flex justify-between items-start mb-6">
              <div className="flex-1">
                <h1 className="text-5xl md:text-6xl font-extrabold mb-4 bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent animate-pulse">
                  {course.title}
                </h1>
                <p className="text-xl text-cyan-300 font-light mb-6 leading-relaxed">{course.description}</p>
                <div className="flex flex-wrap gap-4">
                  <span className={`px-6 py-3 rounded-2xl font-bold text-base shadow-lg transform hover:scale-105 transition-all duration-300 ${
                    course.level === 'Pemula' ? 'bg-gradient-to-r from-green-500/30 to-emerald-500/30 text-green-200 border border-green-500/50' :
                    course.level === 'Menengah' ? 'bg-gradient-to-r from-yellow-500/30 to-orange-500/30 text-yellow-200 border border-yellow-500/50' :
                    'bg-gradient-to-r from-red-500/30 to-pink-500/30 text-red-200 border border-red-500/50'
                  }`}>
                    <svg className="w-5 h-5 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                    Level: {course.level}
                  </span>
                  <span className="bg-gradient-to-r from-blue-500/30 to-cyan-500/30 text-blue-200 px-6 py-3 rounded-2xl font-bold text-base border border-blue-500/50 shadow-lg transform hover:scale-105 transition-all duration-300">
                    <svg className="w-5 h-5 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {course.duration}
                  </span>
                  <span className="bg-gradient-to-r from-purple-500/30 to-indigo-500/30 text-purple-200 px-6 py-3 rounded-2xl font-bold text-base border border-purple-500/50 shadow-lg transform hover:scale-105 transition-all duration-300">
                    <svg className="w-5 h-5 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                    {course.chapters?.length || 0} Bab
                  </span>
                  <span className="bg-gradient-to-r from-orange-500/30 to-red-500/30 text-orange-200 px-6 py-3 rounded-2xl font-bold text-base border border-orange-500/50 shadow-lg transform hover:scale-105 transition-all duration-300">
                    <svg className="w-5 h-5 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                    </svg>
                    {course.quizzes?.length || 0} Quiz
                  </span>
                </div>
              </div>
              <Link href="/courses">
                <button className="bg-gray-500 text-white px-6 py-3 rounded-lg hover:bg-gray-600 font-semibold text-lg">
                  ← Kembali
                </button>
              </Link>
            </div>
          </div>

          {/* Main Layout Grid */}
          <div className="grid lg:grid-cols-4 gap-8">       
            {/* Futuristic Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-gradient-to-br from-gray-800/60 to-gray-900/80 backdrop-blur-md rounded-2xl border border-cyan-500/20 p-6 sticky top-4 shadow-xl">
                <h3 className="text-2xl font-bold text-cyan-300 mb-6 flex items-center gap-3">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                  Daftar Materi
                </h3>       
                
                {/* Futuristic Course Stats */}
                <div className="mb-6 p-4 bg-gradient-to-r from-purple-800/30 to-indigo-800/30 rounded-xl border border-purple-500/40">
                  <div className="flex justify-between mb-3 text-purple-200 text-base">
                    <span className="flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                      </svg>
                      Total Bab:
                    </span>
                    <span className="font-bold text-cyan-300">{course.chapters?.length || 0}</span>
                  </div>
                  <div className="flex justify-between mb-3 text-purple-200 text-base">
                    <span className="flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                      </svg>
                      Quiz:
                    </span>
                    <span className="font-bold text-cyan-300">{course.quizzes?.length || 0} soal</span>
                  </div>
                  <div className="flex justify-between text-purple-200 text-base">
                    <span className="flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Durasi:
                    </span>
                    <span className="font-bold text-cyan-300">{course.duration}</span>
                  </div>
                </div>

                {/* Futuristic Chapter List */}
                <div className="space-y-3 mb-6">
                  {course.chapters && course.chapters.length > 0 ? (
                    course.chapters
                      .sort((a, b) => a.order - b.order)
                      .map((chapter, index) => {
                        const canAccess = canAccessChapter(index);
                        return (
                          <button
                            key={chapter.id}
                            className={`group w-full text-left p-4 rounded-xl transition-all duration-300 relative overflow-hidden ${
                              activeChapter === chapter.id
                                ? 'bg-gradient-to-r from-cyan-500/40 to-blue-500/40 border-cyan-400 shadow-lg'
                                : canAccess 
                                  ? 'bg-gradient-to-r from-gray-700/30 to-gray-800/30 border-gray-600 hover:border-cyan-500/50 hover:shadow-cyan-500/20 hover:shadow-lg'
                                  : 'bg-gradient-to-r from-gray-600/20 to-gray-700/20 border-gray-500/30 cursor-not-allowed opacity-60'
                            } border`}
                            onClick={() => canAccess ? handleChapterChange(chapter.id) : null}
                            disabled={!canAccess}
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 to-purple-500/10 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                            <div className="relative z-10">
                              <div className="flex items-center justify-between mb-2">
                                <span className={`font-bold text-base ${
                                  activeChapter === chapter.id ? 'text-cyan-200' : 'text-white'
                                }`}>
                                  Bab {index + 1}
                                </span>
                                <div className="flex items-center gap-2">
                                  {!canAccess && (
                                    <span className="bg-yellow-500/80 text-yellow-900 px-2 py-1 rounded-lg text-xs font-bold flex items-center gap-1">
                                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                      </svg>
                                      Terkunci
                                    </span>
                                  )}
                                  {canAccess && activeChapter === chapter.id && (
                                    <span className="bg-cyan-500/80 text-cyan-900 px-2 py-1 rounded-lg text-xs font-bold flex items-center gap-1">
                                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                                      </svg>
                                      Aktif
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className={`text-base leading-relaxed font-medium ${
                                activeChapter === chapter.id ? 'text-cyan-100' : 'text-gray-300'
                              }`}>
                                {chapter.title}
                              </div>
                            </div>
                          </button>
                        );
                      })
                  ) : (
                    <div className="text-center text-gray-400 py-8">
                      <svg className="w-24 h-24 mx-auto mb-4 opacity-50 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                      </svg>
                      <p className="text-lg font-semibold">Materi belum tersedia</p>
                    </div>
                  )}
                </div>

                {/* Futuristic Progress Display */}
                {isAuthenticated && isEnrolled && (
                  <div className="mb-6 p-4 bg-gradient-to-r from-green-800/30 to-emerald-800/30 rounded-xl border border-green-500/40">
                    <div className="text-base font-bold text-green-200 mb-3 flex items-center gap-2">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                      </svg>
                      Progress Pembelajaran
                    </div>
                    <div className="w-full bg-gray-700/50 rounded-full h-4 mb-2 shadow-inner">
                      <div 
                        className="bg-gradient-to-r from-green-400 to-emerald-500 h-4 rounded-full transition-all duration-500 shadow-lg"
                        style={{ width: `${enrollmentProgress}%` }}
                      ></div>
                    </div>
                    <div className="text-sm text-green-300 font-bold text-center">
                      {enrollmentProgress}% Complete
                    </div>
                  </div>
                )}

                {/* Futuristic Quiz Button */}
                {course.quizzes && course.quizzes.length > 0 && (
                  <div>
                    {/* Quiz Status Info */}
                    {quizStatus && quizStatus.hasEverAttempted && !quizStatus.isPerfectScore && (
                      <div className="mb-4 p-4 bg-gradient-to-r from-blue-800/30 to-indigo-800/30 rounded-xl border border-blue-500/40">
                        <div className="text-sm font-bold text-blue-200 mb-2 flex items-center gap-2">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                          </svg>
                          Status Quiz Terakhir
                        </div>
                        <div className="text-blue-300 text-sm">
                          Skor: {quizStatus.lastAttemptScore}/{quizStatus.totalQuestions} 
                          ({Math.round(((quizStatus.lastAttemptScore || 0) / (quizStatus.totalQuestions || 1)) * 100)}%)
                          {quizStatus.totalQuestions && (
                            <span className="ml-2 text-yellow-300">
                              • Minimal untuk sertifikat: {Math.ceil(quizStatus.totalQuestions * 0.8)}/{quizStatus.totalQuestions} (80%)
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Cooldown Display */}
                    {quizStatus && !quizStatus.canAttemptQuiz && cooldownTimer > 0 && (
                      <div className="mb-4 p-4 bg-gradient-to-r from-red-800/30 to-pink-800/30 rounded-xl border border-red-500/40">
                        <div className="text-center">
                          <svg className="w-12 h-12 mx-auto mb-2 text-red-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <div className="text-red-200 font-bold text-lg mb-1">Quiz Cooldown</div>
                          <div className="text-red-300 text-sm mb-2">Waktu tunggu untuk mengulang quiz</div>
                          <div className="text-2xl font-bold text-red-100">
                            {Math.floor(cooldownTimer / 60)}:{(cooldownTimer % 60).toString().padStart(2, '0')}
                          </div>
                          <div className="text-red-400 text-xs mt-1">
                            Gunakan waktu ini untuk mempelajari materi lagi
                          </div>
                        </div>
                      </div>
                    )}

                    <button
                      className={`w-full p-5 rounded-xl font-bold transition-all duration-300 transform text-lg ${
                        canAccessQuiz() && (!quizStatus || quizStatus.canAttemptQuiz) && cooldownTimer === 0
                          ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white hover:from-orange-600 hover:to-red-700 shadow-xl border border-orange-400/50 hover:scale-105'
                          : 'bg-gradient-to-r from-gray-600/30 to-gray-700/30 text-gray-400 cursor-not-allowed border border-gray-500/30 opacity-50'
                      }`}
                      onClick={() => {
                        console.log('🎯 Quiz button clicked');
                        console.log('✅ canAccessQuiz():', canAccessQuiz());
                        console.log('📊 quizStatus:', quizStatus);
                        console.log('🔓 canAttemptQuiz:', quizStatus?.canAttemptQuiz);
                        console.log('⏰ cooldownTimer:', cooldownTimer);
                        
                        if (canAccessQuiz() && (!quizStatus || quizStatus.canAttemptQuiz) && cooldownTimer === 0) {
                          console.log('🚀 Starting quiz...');
                          startRandomizedQuiz();
                        } else {
                          console.log('🔒 Quiz access blocked - cooldown active or no access');
                          if (cooldownTimer > 0) {
                            alert(`⏰ Quiz masih dalam cooldown! Tunggu ${Math.floor(cooldownTimer / 60)}:${(cooldownTimer % 60).toString().padStart(2, '0')} lagi.`);
                          }
                        }
                      }}
                      disabled={!canAccessQuiz() || (quizStatus && !quizStatus.canAttemptQuiz) || cooldownTimer > 0}
                    >
                      {!canAccessQuiz() ? (
                        <div className="flex items-center justify-center gap-3">
                          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>
                          <span>Quiz Terkunci</span>
                        </div>
                      ) : cooldownTimer > 0 ? (
                        <div className="flex items-center justify-center gap-3">
                          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>Cooldown {Math.floor(cooldownTimer / 60)}:{(cooldownTimer % 60).toString().padStart(2, '0')}</span>
                        </div>
                      ) : quizStatus && !quizStatus.canAttemptQuiz ? (
                        <div className="flex items-center justify-center gap-3">
                          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>Quiz Tidak Tersedia</span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center gap-3">
                          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                          </svg>
                          <span>{quizStatus && quizStatus.hasEverAttempted ? 'Ulangi Quiz' : 'Mulai Quiz Final'}</span>
                        </div>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Main Content Area */}
            <div className="lg:col-span-3">
              {/* Futuristic Access Notice */}
              {(!isAuthenticated || !isEnrolled) && (
                <div className="bg-gradient-to-br from-yellow-800/40 to-orange-800/40 backdrop-blur-md border border-yellow-500/50 rounded-2xl p-8 mb-8 shadow-xl">
                  <div className="flex items-center mb-4">
                    <svg className="w-12 h-12 mr-4 text-yellow-300 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    <h3 className="text-2xl font-bold text-yellow-200">
                      {!isAuthenticated ? 'Login Diperlukan' : 'Akses Premium Terbatas'}
                    </h3>
                  </div>
                  <p className="text-yellow-100 mb-6 text-lg leading-relaxed">
                    {!isAuthenticated 
                      ? 'Rasakan kekuatan pembelajaran cyber security! Login dan daftar untuk mengakses seluruh materi eksklusif.'
                      : 'Unlock semua chapter dan quiz premium! Daftar sekarang untuk pengalaman belajar yang tak terbatas.'
                    }
                  </p>
                  {isAuthenticated && !isEnrolled && (
                    <button
                      onClick={handleEnroll}
                      className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white px-8 py-4 rounded-2xl font-bold hover:from-blue-600 hover:to-cyan-700 transform hover:scale-105 transition-all duration-300 shadow-xl border border-blue-400/50"
                    >
                      <div className="flex items-center gap-3">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                        </svg>
                        <span>Daftar Kursus Premium</span>
                      </div>
                    </button>
                  )}
                  {!isAuthenticated && (
                    <Link href="/login">
                      <button className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center gap-2">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                        </svg>
                        Login Sekarang
                      </button>
                    </Link>
                  )}
                </div>
              )}

              {/* Futuristic Chapter Content Display */}
              {!showQuiz && !showResult && activeChapterData && (       
                <div className="bg-gradient-to-br from-gray-800/60 to-gray-900/80 backdrop-blur-md rounded-2xl border border-cyan-500/20 p-8 shadow-xl">     
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-4">
                      <span className="bg-gradient-to-r from-cyan-500/30 to-blue-500/30 text-cyan-200 px-6 py-3 rounded-2xl text-base font-bold border border-cyan-500/50">
                        Bab {course.chapters?.findIndex(ch => ch.id === activeChapter) + 1 || 1}
                      </span>
                      <h2 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                        {activeChapterData.title}
                      </h2>
                    </div>
                  </div>
                  
                  {/* Futuristic Video Section */}
                  {activeChapterData.videoUrl && isValidVideoUrl(activeChapterData.videoUrl) && (
                    <div className="mb-8">
                      <h3 className="text-2xl font-bold text-cyan-300 mb-4 flex items-center gap-3">
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                        Video Pembelajaran
                      </h3>
                      <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-cyan-500/30 bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm">
                        {/* Glow effect */}
                        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 rounded-2xl"></div>
                        
                        <div className="relative" style={{ paddingBottom: '56.25%', height: 0 }}>
                          <iframe
                            className="absolute top-0 left-0 w-full h-full rounded-2xl"
                            src={getEmbedUrl(activeChapterData.videoUrl)}
                            title={`Video Pembelajaran - ${activeChapterData.title}`}
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                            loading="lazy"
                          ></iframe>
                        </div>
                        
                        {/* Video info overlay */}
                        <div className="absolute bottom-4 left-4 right-4 bg-black/60 backdrop-blur-sm rounded-lg p-3 border border-cyan-500/30">
                          <p className="text-cyan-200 text-sm font-medium flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Tips: Gunakan fullscreen untuk pengalaman terbaik
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* No Video Available Info */}
                  {activeChapterData.videoUrl && !isValidVideoUrl(activeChapterData.videoUrl) && (
                    <div className="mb-8 p-4 bg-yellow-800/20 border border-yellow-500/30 rounded-xl">
                      <div className="flex items-center gap-3">
                        <svg className="w-6 h-6 text-yellow-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <div>
                          <h4 className="text-yellow-300 font-semibold">Video Tidak Tersedia</h4>
                          <p className="text-yellow-200 text-sm">Format video tidak didukung atau URL tidak valid</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Futuristic Chapter Content */}
                  <div className="mb-8">
                    <h3 className="text-2xl font-bold text-cyan-300 mb-6 flex items-center gap-3">
                      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                      Materi Pembelajaran
                    </h3>
                    <div className="bg-gradient-to-br from-gray-700/40 to-gray-800/40 rounded-xl p-8 border border-gray-600/50">
                      <div className="text-gray-200 leading-relaxed text-lg whitespace-pre-line font-medium">
                        {cleanMarkdownForDisplay(activeChapterData.content)}
                      </div>
                    </div>
                  </div>

                  {/* Futuristic Completion Message */}
                  {(() => {
                    const currentIndex = course.chapters?.findIndex(ch => ch.id === activeChapter) || 0;
                    const isLastChapter = currentIndex === (course.chapters?.length || 0) - 1;
                    
                    if (isLastChapter && course.quizzes && course.quizzes.length > 0) {
                      return (
                        <div className="mb-8 p-8 bg-gradient-to-r from-green-800/40 to-emerald-800/40 border border-green-500/50 rounded-2xl backdrop-blur-sm">
                          <div className="flex items-center gap-4">
                            <svg className="w-16 h-16 text-green-300 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <div>
                              <h4 className="text-2xl font-bold text-green-200 mb-2">Selamat! Mission Complete!</h4>
                              <p className="text-green-300 text-xl">Saatnya test your skills dengan quiz premium</p>
                            </div>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  })()}

                  {/* Futuristic Navigation Buttons */}
                  <div className="flex justify-between items-center mb-6">
                    <button
                      className="flex items-center gap-3 bg-gradient-to-r from-gray-600/30 to-gray-700/30 text-gray-300 px-8 py-4 rounded-xl hover:from-gray-500/40 hover:to-gray-600/40 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 border border-gray-500/40"
                      disabled={course.chapters?.findIndex(ch => ch.id === activeChapter) === 0}
                      onClick={() => {
                        const currentIndex = course.chapters?.findIndex(ch => ch.id === activeChapter) || 0;
                        if (currentIndex > 0 && course.chapters) {
                          setActiveChapter(course.chapters[currentIndex - 1].id);
                        }
                      }}
                    >
                      <span className="text-2xl">⬅️</span>
                      <span className="font-bold text-lg">Bab Sebelumnya</span>
                    </button>
                    
                    <span className="px-6 py-3 bg-gradient-to-r from-purple-500/30 to-indigo-500/30 text-purple-200 rounded-xl font-bold text-base border border-purple-500/40">
                      {course.chapters?.findIndex(ch => ch.id === activeChapter) + 1 || 1} dari {course.chapters?.length || 0}
                    </span>
                    
                    {(() => {
                      const currentIndex = course.chapters?.findIndex(ch => ch.id === activeChapter) || 0;
                      const isLastChapter = currentIndex === (course.chapters?.length || 0) - 1;
                      
                      if (isLastChapter && course.quizzes && course.quizzes.length > 0) {
                        const canStartQuiz = canAccessQuiz() && (!quizStatus || quizStatus.canAttemptQuiz) && cooldownTimer === 0;
                        
                        return (
                          <button
                            className={`flex items-center gap-3 px-8 py-4 rounded-xl font-bold transform transition-all duration-300 shadow-xl ${
                              canStartQuiz
                                ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700 hover:scale-105'
                                : 'bg-gradient-to-r from-gray-600/30 to-gray-700/30 text-gray-400 cursor-not-allowed opacity-50'
                            }`}
                            disabled={!canStartQuiz}
                            onClick={() => {
                              console.log('🎯 Chapter Quiz button clicked');
                              console.log('✅ canAccessQuiz():', canAccessQuiz());
                              console.log('📊 quizStatus:', quizStatus);
                              console.log('🔓 canAttemptQuiz:', quizStatus?.canAttemptQuiz);
                              console.log('⏰ cooldownTimer:', cooldownTimer);
                              
                              if (canStartQuiz) {
                                console.log('🚀 Starting quiz from chapter...');
                                startRandomizedQuiz();
                              } else {
                                console.log('🔒 Quiz access blocked from chapter');
                                if (cooldownTimer > 0) {
                                  alert(`⏰ Quiz masih dalam cooldown! Tunggu ${Math.floor(cooldownTimer / 60)}:${(cooldownTimer % 60).toString().padStart(2, '0')} lagi.`);
                                }
                              }
                            }}
                          >
                            <span className="text-2xl">{canStartQuiz ? '🎯' : '⏰'}</span>
                            <span className="text-lg">
                              {cooldownTimer > 0 
                                ? `Cooldown ${Math.floor(cooldownTimer / 60)}:${(cooldownTimer % 60).toString().padStart(2, '0')}`
                                : 'Start Quiz Challenge'
                              }
                            </span>
                          </button>
                        );
                      } else {
                        const isBlocked = !isAuthenticated || !isEnrolled;
                        return (
                          <button
                            className={`flex items-center gap-3 px-8 py-4 rounded-xl font-bold transform transition-all duration-300 shadow-xl text-lg ${
                              isBlocked 
                                ? 'bg-gradient-to-r from-gray-500 to-gray-600 text-gray-300 hover:from-gray-600 hover:to-gray-700 cursor-pointer' 
                                : isLastChapter
                                  ? 'bg-gradient-to-r from-blue-500 to-cyan-600 text-white hover:from-blue-600 hover:to-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed'
                                  : 'bg-gradient-to-r from-blue-500 to-cyan-600 text-white hover:from-blue-600 hover:to-cyan-700 hover:scale-105'
                            }`}
                            disabled={!isBlocked && isLastChapter}
                            onClick={handleNextChapter}
                          >
                            {isBlocked && (
                              <span className="text-2xl">🔒</span>
                            )}
                            <span>{isBlocked ? 'Daftar Kursus' : 'Next Chapter'}</span>
                            <span className="text-2xl">{isBlocked ? '📚' : '➡️'}</span>
                          </button>
                        );
                      }
                    })()}
                  </div>

                  {/* Futuristic User Notes */}
                  <div className="mt-8 bg-gradient-to-br from-purple-800/20 to-indigo-800/20 rounded-xl p-8 border border-purple-500/30">
                    <h3 className="text-2xl font-bold text-purple-300 mb-4 flex items-center gap-2">
                      <span className="text-3xl">📝</span>
                      Personal Notes
                    </h3>
                    <textarea
                      className="w-full bg-gray-800/50 text-gray-200 rounded-xl p-4 border border-purple-500/40 focus:border-purple-400 focus:outline-none resize-none transition-all duration-300 placeholder-gray-400 text-lg"
                      rows={4}
                      value={userNotes[activeChapterData.id] || ''}     
                      onChange={e => setUserNotes({ ...userNotes, [activeChapterData.id]: e.target.value })}
                      placeholder="Write your thoughts and notes for this chapter..." 
                    />
                  </div>
                </div>
              )}

              {/* Futuristic Quiz Section with Focus Mode */}
              {showQuiz && !showResult && course.quizzes && course.quizzes.length > 0 && (
                <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex items-center justify-center p-2"
                     style={{ userSelect: 'none', WebkitUserSelect: 'none', msUserSelect: 'none' }}
                     onContextMenu={(e) => e.preventDefault()}
                     onCopy={(e) => e.preventDefault()}
                     onCut={(e) => e.preventDefault()}
                     onPaste={(e) => e.preventDefault()}
                     onKeyDown={(e) => {
                       // Prevent common copy shortcuts
                       if (e.ctrlKey && (e.key === 'c' || e.key === 'a' || e.key === 'x' || e.key === 's' || e.key === 'v')) {
                         e.preventDefault();
                       }
                       if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && e.key === 'I')) {
                         e.preventDefault();
                       }
                     }}>
                  <div className="max-w-4xl w-full mx-2 bg-gradient-to-br from-gray-900/90 via-blue-900/80 to-purple-900/90 backdrop-blur-2xl border border-cyan-500/30 rounded-2xl p-4 shadow-2xl max-h-[95vh] overflow-y-auto">
                    
                    {/* Answer Feedback Overlay */}
                    {showGamificationFeedback && isAnswerCorrect !== undefined && (
                      <AnswerFeedback
                        isCorrect={isAnswerCorrect}
                        points={earnedPoints}
                        onClose={() => setShowGamificationFeedback(false)}
                      />
                    )}
                    
                    {/* Gamification Component */}
                    <div className="mb-3">
                      <SimpleGamification
                        currentQuestion={quizStep}
                        totalQuestions={randomizedQuiz ? randomizedQuiz.questions.length : course.quizzes.length}
                        score={gamificationScore}
                        streak={streak}
                        timeRemaining={timer}
                        powerUps={powerUps}
                        doubleScoreActive={doubleScoreActive}
                        onUsePowerUp={(type) => {
                          const powerUpIndex = powerUps.findIndex(p => p.type === type);
                          if (powerUpIndex !== -1 && powerUps[powerUpIndex].count > 0) {
                            const newPowerUps = [...powerUps];
                            newPowerUps[powerUpIndex].count--;
                            setPowerUps(newPowerUps);
                            
                            if (type === 'Time') {
                              setTimer(prev => prev + 60);
                              alert('⏱️ +60 detik ditambahkan!');
                            } else if (type === 'Double Score') {
                              setDoubleScoreActive(true);
                              alert('⚡ Double Score aktif! Jawaban benar berikutnya akan mendapat 2x poin!');
                            } else if (type === '50/50') {
                              // Get correct answer
                              const correctAnswer = randomizedQuiz 
                                ? randomizedQuiz.questions[quizStep]?.correctAnswerIndex 
                                : course?.quizzes?.[quizStep]?.answer;
                              
                              // Get all options
                              const allOptions = randomizedQuiz 
                                ? randomizedQuiz.questions[quizStep]?.options 
                                : course?.quizzes?.[quizStep]?.options;
                              
                              if (correctAnswer !== undefined && allOptions) {
                                // Get indices of wrong answers
                                const wrongIndices = allOptions
                                  .map((_, idx) => idx)
                                  .filter(idx => idx !== correctAnswer);
                                
                                // Randomly select 2 wrong answers to disable
                                const shuffled = wrongIndices.sort(() => Math.random() - 0.5);
                                const toDisable = shuffled.slice(0, 2);
                                
                                setDisabledOptions(toDisable);
                                alert('🎯 50/50: 2 jawaban salah telah dihilangkan!');
                              }
                            }
                          }
                        }}
                      />
                    </div>
                    
                    {/* Futuristic Header */}
                    <div className="mb-4 text-center relative">
                      {/* Redemption Mode Banner */}
                      {isRedemptionMode && (
                        <div className="mb-2 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg p-2 border border-yellow-300 animate-pulse">
                          <div className="flex items-center justify-center gap-2">
                            <span className="text-xl">🔄</span>
                            <span className="text-white font-bold text-sm">MODE REDEMPTION</span>
                            <span className="text-xl">🔄</span>
                          </div>
                          <p className="text-white text-xs mt-1">
                            Kesempatan terakhir! Jawab dengan benar untuk memperbaiki skor.
                          </p>
                        </div>
                      )}
                      
                      <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 rounded-xl blur-xl"></div>
                      <div className="relative bg-gradient-to-r from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-xl p-3 border border-cyan-500/40">
                        <div className="flex justify-between items-center mb-2">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full flex items-center justify-center">
                              <span className="text-lg animate-pulse">🧠</span>
                            </div>
                            <div>
                              <h2 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">
                                CYBER QUIZ CHALLENGE
                              </h2>
                              <div className="text-cyan-300 text-xs">{course.title}</div>
                            </div>
                          </div>
                          <div className="flex flex-col items-end">
                            <div className={`text-lg font-bold flex items-center gap-1 ${timer <= 10 ? 'text-red-400 animate-pulse' : 'text-cyan-400'}`}>
                              <span className="text-sm">⏱️</span>
                              {timer}s
                            </div>
                            {timer <= 10 && (
                              <div className="text-red-300 text-xs animate-bounce">WAKTU HAMPIR HABIS!</div>
                            )}
                          </div>
                        </div>
                        
                        {/* Progress Indicator */}
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-gray-700/50 rounded-full h-2 overflow-hidden">
                            <div 
                              className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 transition-all duration-500 relative"
                              style={{ width: `${((quizStep + 1) / (randomizedQuiz ? randomizedQuiz.questions.length : course.quizzes.length)) * 100}%` }}
                            >
                              <div className="absolute inset-0 bg-white/30 animate-pulse"></div>
                            </div>
                          </div>
                          <div className="px-2 py-1 bg-gradient-to-r from-purple-500/30 to-cyan-500/30 text-cyan-200 rounded-lg font-bold text-xs border border-cyan-500/40">
                            {quizStep + 1} / {randomizedQuiz ? randomizedQuiz.questions.length : course.quizzes.length}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Question Section */}
                    <div className="mb-4">
                      <div className="bg-gradient-to-br from-gray-800/80 via-blue-900/60 to-purple-900/80 backdrop-blur-sm rounded-xl p-4 border border-cyan-500/30 relative overflow-hidden"
                           style={{ userSelect: 'none', WebkitUserSelect: 'none', msUserSelect: 'none' }}>
                        {/* Animated Background Elements */}
                        <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-cyan-500/10 to-transparent rounded-full blur-xl animate-pulse"></div>
                        <div className="absolute bottom-0 left-0 w-16 h-16 bg-gradient-to-tr from-purple-500/10 to-transparent rounded-full blur-lg animate-pulse delay-1000"></div>
                        
                        <div className="relative">
                          <div className="flex items-center gap-2 mb-3">
                            <div className="w-6 h-6 bg-gradient-to-r from-orange-400 to-red-500 rounded flex items-center justify-center">
                              <span className="text-white font-bold text-xs">Q</span>
                            </div>
                            <div className="text-orange-300 font-semibold text-sm">PERTANYAAN SISTEM</div>
                          </div>
                          
                          <h3 className="text-lg font-bold text-white leading-relaxed mb-4"
                              style={{ userSelect: 'none', WebkitUserSelect: 'none', msUserSelect: 'none' }}>
                            {randomizedQuiz ? randomizedQuiz.questions[quizStep]?.question : course.quizzes[quizStep]?.question}
                          </h3>
                          
                          {/* Answer Options */}
                          <div className="space-y-2">
                            {(randomizedQuiz ? randomizedQuiz.questions[quizStep]?.options : course.quizzes[quizStep]?.options)?.map((option: any, idx: number) => {
                              const isDisabled = disabledOptions.includes(idx);
                              const isSelected = answers[quizStep] === idx;
                              
                              return (
                              <button
                                key={randomizedQuiz ? option.id : idx}
                                className={`group w-full text-left p-3 rounded-xl border transition-all duration-300 transform relative overflow-hidden ${
                                  isDisabled 
                                    ? 'opacity-30 cursor-not-allowed border-red-500/50 bg-red-900/20' 
                                    : isSelected
                                      ? 'border-cyan-400 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 shadow-lg shadow-cyan-500/25' 
                                      : 'border-gray-600/50 bg-gradient-to-r from-gray-800/40 to-gray-700/40 hover:border-cyan-500/50 hover:shadow-lg hover:shadow-cyan-500/10 hover:scale-[1.02]'
                                }`}
                                onClick={() => handleAnswer(idx)}
                                disabled={isDisabled}
                                style={{ userSelect: 'none', WebkitUserSelect: 'none', msUserSelect: 'none' }}
                              >
                                {/* Animated Background */}
                                <div className={`absolute inset-0 bg-gradient-to-r transition-opacity duration-300 ${
                                  isSelected
                                    ? 'from-cyan-500/10 to-blue-500/10 opacity-100'
                                    : 'from-gray-500/5 to-gray-400/5 opacity-0 group-hover:opacity-100'
                                }`}></div>
                                
                                {/* X mark for disabled options */}
                                {isDisabled && (
                                  <div className="absolute inset-0 flex items-center justify-center">
                                    <span className="text-4xl text-red-500 font-bold opacity-50">✗</span>
                                  </div>
                                )}
                                
                                <div className="relative flex items-center gap-2">
                                  <div className={`w-7 h-7 rounded-full border flex items-center justify-center font-bold text-sm transition-all duration-300 ${
                                    isSelected
                                      ? 'border-cyan-400 bg-cyan-400 text-black'
                                      : 'border-gray-500 text-gray-400 group-hover:border-cyan-400 group-hover:text-cyan-400'
                                  }`}>
                                    {String.fromCharCode(65 + idx)}
                                  </div>
                                  <div className={`flex-1 font-semibold text-sm transition-colors duration-300 ${
                                    isSelected 
                                      ? 'text-cyan-100' 
                                      : 'text-gray-300 group-hover:text-white'
                                  }`}
                                       style={{ userSelect: 'none', WebkitUserSelect: 'none', msUserSelect: 'none' }}>
                                    {option.text}
                                  </div>
                                  {isSelected && (
                                    <div className="text-cyan-400 text-lg animate-pulse">✓</div>
                                  )}
                                </div>
                              </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Action Button */}
                    <div className="text-center">
                      <button
                        className="group px-6 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-bold rounded-xl transform transition-all duration-300 hover:scale-105 shadow-xl hover:shadow-cyan-500/50 border border-cyan-400/50 text-sm"
                        onClick={nextQuestion}
                        disabled={answers[quizStep] === null}
                      >
                        <div className="flex items-center gap-2">
                          <span className="group-hover:animate-bounce text-base">🚀</span>
                          <span>
                            {quizStep < (randomizedQuiz ? randomizedQuiz.questions.length : course.quizzes.length) - 1 ? 'LANJUT KE SOAL BERIKUTNYA' : 'SELESAI & LIHAT HASIL'}
                          </span>
                          <span className="text-base group-hover:translate-x-1 transition-transform">→</span>
                        </div>
                      </button>
                      
                      {answers[quizStep] === null && (
                        <div className="text-yellow-400 text-sm mt-3 animate-pulse">
                          Pilih jawaban terlebih dahulu untuk melanjutkan
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Redemption Modal */}
              {showRedemption && wrongAnswers.length > 0 && (
                <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex items-center justify-center p-4">
                  <div className="max-w-2xl w-full bg-gradient-to-br from-purple-900/90 via-blue-900/80 to-indigo-900/90 backdrop-blur-2xl border border-yellow-500/50 rounded-3xl shadow-2xl p-8">
                    <div className="text-center mb-6">
                      <div className="text-6xl mb-4 animate-bounce">🔄</div>
                      <h2 className="text-3xl font-bold text-yellow-400 mb-2">REDEMPTION TERSEDIA!</h2>
                      <p className="text-gray-300 text-lg">
                        Kamu punya 1 kesempatan untuk memperbaiki jawaban yang salah
                      </p>
                    </div>
                    
                    <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 mb-6">
                      <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                        <span>📝</span>
                        Pilih soal yang ingin diperbaiki:
                      </h3>
                      
                      <div className="space-y-3 max-h-64 overflow-y-auto">
                        {wrongAnswers.map((wrongIdx) => {
                          const question = randomizedQuiz 
                            ? randomizedQuiz.questions[wrongIdx]
                            : course?.quizzes?.[wrongIdx];
                          
                          return (
                            <button
                              key={wrongIdx}
                              onClick={() => handleRedemption(wrongIdx)}
                              className="w-full text-left p-4 bg-gradient-to-r from-red-500/20 to-orange-500/20 hover:from-red-500/30 hover:to-orange-500/30 border border-red-500/40 hover:border-red-400 rounded-xl transition-all duration-300 transform hover:scale-[1.02]"
                            >
                              <div className="flex items-start gap-3">
                                <div className="bg-red-500 text-white w-8 h-8 rounded-lg flex items-center justify-center font-bold flex-shrink-0">
                                  {wrongIdx + 1}
                                </div>
                                <div className="flex-1">
                                  <div className="text-white font-semibold mb-1">
                                    {question?.question?.substring(0, 100)}
                                    {question?.question && question.question.length > 100 ? '...' : ''}
                                  </div>
                                  <div className="text-red-300 text-sm flex items-center gap-2">
                                    <span>❌</span>
                                    Jawaban Salah
                                  </div>
                                </div>
                                <div className="text-yellow-400 text-2xl">→</div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    
                    <div className="text-center">
                      <button
                        onClick={skipRedemption}
                        className="bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white px-8 py-4 rounded-xl font-bold transition-all duration-300 transform hover:scale-105"
                      >
                        Skip & Lihat Hasil
                      </button>
                      <p className="text-gray-400 text-sm mt-3">
                        Atau pilih soal di atas untuk menggunakan redemption
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Futuristic Quiz Results */}
              {showResult && course.quizzes && (
                <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex items-center justify-center p-4"
                     style={{ userSelect: 'none', WebkitUserSelect: 'none', msUserSelect: 'none' }}
                     onContextMenu={(e) => e.preventDefault()}>
                  <div className="max-w-4xl w-full max-h-[90vh] bg-gradient-to-br from-gray-900/90 via-blue-900/80 to-purple-900/90 backdrop-blur-2xl border border-cyan-500/30 rounded-3xl shadow-2xl flex flex-col overflow-hidden">
                    
                    {/* Futuristic Header - Fixed */}
                    <div className="text-center p-6 border-b border-cyan-500/20">
                      <div className="relative">
                        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 rounded-2xl blur-xl"></div>
                        <div className="relative bg-gradient-to-r from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-2xl p-6 border border-cyan-500/40">
                          <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-cyan-400 to-purple-500 rounded-full flex items-center justify-center">
                            <span className="text-3xl animate-bounce">🎯</span>
                          </div>
                          <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400 mb-2">
                            MISSION COMPLETED
                          </h2>
                          <div className="text-cyan-300 text-lg">Hasil Quiz Challenge</div>
                        </div>
                      </div>
                    </div>

                    {/* Scrollable Content */}
                    <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
                      {/* Score Display */}
                      <div className="mb-6 text-center">
                        <div className="bg-gradient-to-br from-gray-800/80 via-blue-900/60 to-purple-900/80 backdrop-blur-sm rounded-2xl p-6 border border-cyan-500/30 relative overflow-hidden">
                          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-cyan-500/10 to-transparent rounded-full blur-2xl animate-pulse"></div>
                          <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-purple-500/10 to-transparent rounded-full blur-xl animate-pulse delay-1000"></div>
                          
                          <div className="relative">
                            <div className="text-5xl font-bold mb-3 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">
                              {currentScore} / {randomizedQuiz ? quizTotalQuestions : course.quizzes.length}
                            </div>
                            
                            <div className="text-2xl font-bold text-white mb-3">
                              Skor: {Math.round((currentScore / (randomizedQuiz ? quizTotalQuestions : course.quizzes.length)) * 100)}%
                            </div>
                            
                            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-bold ${
                              (currentScore / (randomizedQuiz ? quizTotalQuestions : course.quizzes.length)) >= 0.7 
                                ? 'bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/40 text-green-300' 
                                : 'bg-gradient-to-r from-red-500/20 to-pink-500/20 border border-red-500/40 text-red-300'
                            }`}>
                              <span className="text-xl">
                                {(currentScore / (randomizedQuiz ? quizTotalQuestions : course.quizzes.length)) >= 0.7 ? '🏆' : '💪'}
                              </span>
                              <span>
                                {(currentScore / (randomizedQuiz ? quizTotalQuestions : course.quizzes.length)) >= 0.7 ? 'MISI BERHASIL!' : 'HAMPIR BERHASIL!'}
                              </span>
                            </div>
                            
                            <div className={`text-sm mt-2 ${
                              (currentScore / (randomizedQuiz ? quizTotalQuestions : course.quizzes.length)) >= 0.7 ? 'text-green-400' : 'text-red-400'
                            }`}>
                              {(currentScore / (randomizedQuiz ? quizTotalQuestions : course.quizzes.length)) >= 0.7 ? 'Status: LULUS (≥70%)' : 'Status: BELUM LULUS (minimal 70%)'}
                            </div>

                            {/* Cooldown notification for scores below 80% */}
                            {(() => {
                              const totalQs = randomizedQuiz ? quizTotalQuestions : course.quizzes.length;
                              const passingScore = Math.ceil(totalQs * 0.8);
                              return currentScore < passingScore && (
                                <div className="mt-4 p-3 bg-gradient-to-r from-orange-500/20 to-red-500/20 backdrop-blur-sm border border-orange-500/40 rounded-lg">
                                  <div className="text-orange-300 text-sm font-semibold mb-1">
                                    ⏰ Cooldown Quiz Aktif
                                  </div>
                                  <div className="text-orange-400 text-xs">
                                    Nilai minimal untuk sertifikat adalah {passingScore}/{totalQs} (80%). Tunggu 10 menit sebelum mengulang quiz. Gunakan waktu ini untuk mempelajari materi lagi!
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
                        </div>
                        
                        {/* Passing Score Certificate Message (80%+) */}
                        {(() => {
                          const totalQs = randomizedQuiz ? quizTotalQuestions : course.quizzes.length;
                          const passingScore = Math.ceil(totalQs * 0.8);
                          return currentScore >= passingScore && (
                            <div className="mt-4 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 backdrop-blur-sm border border-yellow-500/40 rounded-xl p-4 relative overflow-hidden">
                              <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/5 to-orange-500/5 animate-pulse"></div>
                              <div className="relative">
                                <div className="text-3xl mb-2 animate-bounce">🏆</div>
                                <div className="text-xl font-bold text-yellow-300 mb-1">
                                  SELAMAT! ANDA LULUS!
                                </div>
                                <div className="text-yellow-400 text-sm">
                                  Nilai Anda {currentScore}/{totalQs} ({Math.round((currentScore/totalQs)*100)}%) - Sertifikat digital tersedia!
                                </div>
                              </div>
                            </div>
                          );
                        })()}
                      </div>

                      {/* Quiz Review */}
                      <div className="mb-6">
                        <h3 className="text-xl font-bold text-cyan-300 mb-4 flex items-center gap-2">
                          <span className="text-2xl">📋</span>
                          ANALISIS JAWABAN
                        </h3>
                        
                        <div className="space-y-3">
                          {(randomizedQuiz ? randomizedQuiz.questions : course.quizzes).map((q, i) => {
                            // Type-safe access untuk correctAnswerIndex
                            const correctAnswerIndex = randomizedQuiz ? 
                              (q as RandomizedQuizQuestion).correctAnswerIndex : 
                              (q as QuizQuestion).answer;
                            
                            const isCorrect = randomizedQuiz ? 
                              (quizDetailResults ? quizDetailResults[i]?.isCorrect : answers[i] === correctAnswerIndex) :
                              answers[i] === correctAnswerIndex;
                            
                            return (
                              <div key={randomizedQuiz ? q.id : i} className="bg-gradient-to-r from-gray-800/60 to-gray-700/60 backdrop-blur-sm rounded-xl p-4 border border-gray-600/30">
                                <div className="flex items-start gap-3">
                                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                                    isCorrect
                                      ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white' 
                                      : 'bg-gradient-to-r from-red-500 to-pink-600 text-white'
                                  }`}>
                                    {i + 1}
                                  </div>
                                  
                                  <div className="flex-1">
                                    <div className="font-semibold text-white mb-2"
                                         style={{ userSelect: 'none', WebkitUserSelect: 'none', msUserSelect: 'none' }}>
                                      {q.question}
                                    </div>
                                    
                                    <div className="space-y-1 text-sm">
                                      <div className={`flex items-center gap-2 ${
                                        isCorrect ? 'text-green-300' : 'text-red-300'
                                      }`}>
                                        <span className="font-semibold">Anda:</span>
                                        <span style={{ userSelect: 'none', WebkitUserSelect: 'none', msUserSelect: 'none' }}>
                                          {answers[i] !== null ? q.options[answers[i]!]?.text : '(Tidak dijawab)'}
                                        </span>
                                        <span>{isCorrect ? '✅' : '❌'}</span>
                                      </div>
                                      
                                      {!isCorrect && (
                                        <div className="flex items-center gap-2 text-green-400">
                                          <span className="font-semibold">Benar:</span>
                                          <span style={{ userSelect: 'none', WebkitUserSelect: 'none', msUserSelect: 'none' }}>
                                            {q.options[correctAnswerIndex]?.text}
                                          </span>
                                          <span>💡</span>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons - Fixed at bottom */}
                    <div className="border-t border-cyan-500/20 p-6 bg-gradient-to-r from-gray-900/50 to-gray-800/50 backdrop-blur-sm">
                      <div className="flex justify-center gap-4">
                        <button
                          className="group px-6 py-3 bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white font-bold rounded-xl transform transition-all duration-300 hover:scale-105 border border-gray-500/50"
                          onClick={() => {
                            setShowResult(false);
                            setShowQuiz(false);
                            setQuizStep(0);
                            const totalQuestions = randomizedQuiz ? quizTotalQuestions : course.quizzes.length;
                            setAnswers(Array(totalQuestions).fill(null));
                          }}
                        >
                          <div className="flex items-center gap-2">
                            <span className="group-hover:animate-bounce">🔙</span>
                            <span>KEMBALI KE KURSUS</span>
                          </div>
                        </button>
                        
                        {/* Show retry button only if passing score (80%+) OR no cooldown */}
                        {(() => {
                          const totalQuestions = randomizedQuiz ? quizTotalQuestions : course.quizzes.length;
                          const scorePercentage = score / totalQuestions;
                          const passingScore = score >= Math.ceil(totalQuestions * 0.8); // 80%+
                          
                          // Show retry button ONLY if:
                          // 1. User achieved passing score (80%+) OR
                          // 2. User didn't pass but there's NO cooldown active
                          const canRetry = passingScore || (cooldownTimer === 0 && (!quizStatus || quizStatus.canAttemptQuiz));
                          
                          return canRetry && (
                            <button
                              className="group px-6 py-3 bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white font-bold rounded-xl transform transition-all duration-300 hover:scale-105 shadow-xl hover:shadow-orange-500/50 border border-orange-400/50"
                              onClick={() => {
                                setShowResult(false);
                                setQuizStep(0);
                                setAnswers(Array(totalQuestions).fill(null));
                                const timeByLevel = course.level === 'Pemula' ? 300 : course.level === 'Menengah' ? 240 : 180;
                                setTimer(timeByLevel);
                              }}
                            >
                              <div className="flex items-center gap-2">
                                <span className="group-hover:animate-bounce">🔄</span>
                                <span>COBA LAGI</span>
                              </div>
                            </button>
                          );
                        })()}

                        {/* Show cooldown message for scores below 80% */}
                        {(() => {
                          const totalQs = randomizedQuiz ? quizTotalQuestions : course.quizzes.length;
                          const passingScore = score >= Math.ceil(totalQs * 0.8);
                          const hasCooldown = cooldownTimer > 0 || (quizStatus && !quizStatus.canAttemptQuiz);
                          
                          // Show cooldown message if user didn't pass AND there's active cooldown
                          return !passingScore && hasCooldown && (
                            <div className="px-6 py-3 bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-500/40 rounded-xl">
                              <div className="flex flex-col gap-2">
                                <div className="flex items-center gap-2 text-orange-300">
                                  <span>⏰</span>
                                  <span className="font-bold text-sm">Cooldown Aktif</span>
                                </div>
                                <div className="text-orange-400 text-xs">
                                  {cooldownTimer > 0 ? (
                                    <span>Tunggu {Math.ceil(cooldownTimer / 60)} menit lagi untuk mengulang quiz</span>
                                  ) : (
                                    <span>Tunggu 10 menit sebelum mengulang quiz</span>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Empty State */}
              {!showQuiz && !showResult && !activeChapterData && (
                <div className="bg-white rounded-xl shadow-lg p-6 text-center">
                  <div className="text-6xl mb-4">📚</div>
                  <h3 className="text-xl font-bold mb-2">Pilih Bab untuk Mulai Belajar</h3>
                  <p className="text-gray-600">Silakan pilih salah satu bab dari menu di sebelah kiri untuk memulai pembelajaran.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Certificate Modal - Show when passing score achieved */}
      {showCertificate && course && (
        <Certificate
          courseTitle={course.title}
          completedDate={certificate?.issuedAt || new Date().toISOString()}
          courseId={course.id}
          onClose={() => {
            setShowCertificate(false);
            // Refresh quiz status after closing to update cooldown state
            checkQuizStatus();
          }}
        />
      )}

      {/* Enrollment Popup Modal */}
      {showEnrollmentPopup && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-8 max-w-md w-full border border-cyan-500/30 shadow-2xl animate-in zoom-in duration-300">
            <div className="text-center">
              <div className="text-6xl mb-4">🔒</div>
              <h3 className="text-2xl font-bold text-white mb-3">Kursus Terkunci</h3>
              <p className="text-gray-300 mb-6 leading-relaxed">
                Untuk mengakses bab selanjutnya, Anda perlu mendaftar kursus ini terlebih dahulu.
              </p>
              
              <div className="flex flex-col gap-3">
                <button
                  onClick={handleEnrollNow}
                  className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white py-3 px-6 rounded-xl font-bold hover:from-cyan-600 hover:to-blue-700 transform hover:scale-105 transition-all duration-300 shadow-lg"
                >
                  {!isAuthenticated ? 'Login & Daftar Kursus' : 'Daftar Kursus Sekarang'}
                </button>
                
                <button
                  onClick={() => setShowEnrollmentPopup(false)}
                  className="w-full bg-gradient-to-r from-gray-600 to-gray-700 text-gray-200 py-3 px-6 rounded-xl font-bold hover:from-gray-500 hover:to-gray-600 transition-all duration-300"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}