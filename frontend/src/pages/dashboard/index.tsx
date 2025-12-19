// src/pages/dashboard/index.tsx
import React, { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import MainHeader from '../../components/MainHeader'
import { useAuth } from '../../contexts/AuthContext'
import { getValidToken } from '../../utils/tokenUtils'
import { getLevelLabel } from '../../utils/courseUtils'

// Custom CSS for scrollbar
const customScrollbarStyles = {
  /* Custom scrollbar */
  '.custom-scrollbar::-webkit-scrollbar': {
    width: '6px',
  },
  '.custom-scrollbar::-webkit-scrollbar-track': {
    background: 'rgba(55, 65, 81, 0.3)',
    borderRadius: '10px',
  },
  '.custom-scrollbar::-webkit-scrollbar-thumb': {
    background: 'rgba(34, 197, 94, 0.5)',
    borderRadius: '10px',
    border: '1px solid rgba(34, 197, 94, 0.2)',
  },
  '.custom-scrollbar::-webkit-scrollbar-thumb:hover': {
    background: 'rgba(34, 197, 94, 0.7)',
  },
}

interface Stats {
  totalCourses: number
  completedCourses: number
  totalProgress: number
  totalEbooks: number
  averageStudyTimePerDay: number
  todayStudyTime: number
  todayCoursesAccessed: number
  todayMaterialsAccessed: number
  totalQuizScore: number
  totalQuizzesTaken: number
  totalCorrectAnswers: number
}

interface CourseDetail {
  id: number
  courseId: number
  title: string
  description: string
  progress: number
  status: 'active' | 'completed' | 'paused'
  category: string
  level: string
  enrolledAt: string
}

interface RecommendedCourse {
  id: number
  title: string
  description: string
  level: string
  category: string
}

interface WeeklyGoal {
  courseId: number
  title: string
  targetProgress: number
  currentProgress: number
  daysLeft: number
}

const Dashboard: React.FC = () => {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()
  
  const [stats, setStats] = useState<Stats>({
    totalCourses: 0,
    completedCourses: 0,
    totalProgress: 0,
    totalEbooks: 0,
    averageStudyTimePerDay: 0,
    todayStudyTime: 0,
    todayCoursesAccessed: 0,
    todayMaterialsAccessed: 0,
    totalQuizScore: 0,
    totalQuizzesTaken: 0,
    totalCorrectAnswers: 0
  })

  const [courseDetails, setCourseDetails] = useState<CourseDetail[]>([])
  const [recommendedCourses, setRecommendedCourses] = useState<RecommendedCourse[]>([])
  const [weeklyGoals, setWeeklyGoals] = useState<WeeklyGoal[]>([])
  const [totalAvailableCourses, setTotalAvailableCourses] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [downloadingCertificate, setDownloadingCertificate] = useState<number | null>(null)

  const loadDashboardData = useCallback(async () => {
    setIsLoading(true)
    try {
      const token = getValidToken()
      if (!token) {
        router.push('/login')
        return
      }
      
      // Load user enrollments
      const enrollmentsResponse = await fetch('/api/enrollments/me', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      // Load study session stats
      console.log('Dashboard: Token details:', {
        exists: !!token,
        length: token?.length,
        preview: token ? `${token.substring(0, 20)}...` : 'null',
        isValidFormat: token ? token.split('.').length === 3 : false
      });

      const studyStatsResponse = await fetch('/api/study-sessions/stats', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })
      
      let studyStats = {
        averageMinutesPerDay: 0,
        todayMinutes: 0
      }
      
      if (studyStatsResponse.ok) {
        studyStats = await studyStatsResponse.json()
        console.log('Study stats loaded:', studyStats)
      } else {
        console.error('Failed to load study stats:', studyStatsResponse.status, await studyStatsResponse.text())
      }

      // Load today's activity
      const todayActivityResponse = await fetch('/api/dashboard/today-activity', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })
      
      let todayActivity = {
        todayCoursesAccessed: 0,
        todayMaterialsAccessed: 0
      }
      
      if (todayActivityResponse.ok) {
        todayActivity = await todayActivityResponse.json()
        console.log('Today activity loaded:', todayActivity)
      } else {
        console.error('Failed to load today activity:', todayActivityResponse.status)
      }

      // Load quiz gamification stats
      const quizStatsResponse = await fetch('/api/user/gamification-stats', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })
      
      let quizStats = {
        totalPoints: 0,
        totalQuizzes: 0,
        totalCorrectAnswers: 0
      }
      
      if (quizStatsResponse.ok) {
        quizStats = await quizStatsResponse.json()
        console.log('Quiz stats loaded:', quizStats)
      } else {
        console.error('Failed to load quiz stats:', quizStatsResponse.status)
      }
      
      if (enrollmentsResponse.ok) {
        const enrollments = await enrollmentsResponse.json()
        
        // Transform enrollments to course details format
        const courseDetailsData: CourseDetail[] = enrollments.map((enrollment: any) => ({
          id: enrollment.id,
          courseId: enrollment.courseId,
          title: enrollment.course.title,
          description: enrollment.course.description,
          progress: enrollment.progressPct || 0,
          status: enrollment.progressPct === 100 ? 'completed' : 
                  enrollment.progressPct > 0 ? 'active' : 'active',
          category: 'Cyber Security',
          level: 'beginner',
          enrolledAt: enrollment.enrolledAt || new Date().toISOString()
        }))
        
        setCourseDetails(courseDetailsData)
        
        // Calculate stats from enrollments
        const totalCourses = enrollments.length
        const completedCourses = enrollments.filter((e: any) => e.progressPct === 100).length
        const totalProgress = totalCourses > 0 ? 
          Math.round(enrollments.reduce((sum: number, e: any) => sum + (e.progressPct || 0), 0) / totalCourses) : 0
        
        // Load total ebooks count
        const ebooksResponse = await fetch('/api/ebooks')
        let totalEbooks = 0
        if (ebooksResponse.ok) {
          const ebooks = await ebooksResponse.json()
          totalEbooks = ebooks.length
        }
        
        setStats({
          totalCourses,
          completedCourses,
          totalProgress,
          totalEbooks,
          averageStudyTimePerDay: studyStats.averageMinutesPerDay,
          todayStudyTime: studyStats.todayMinutes,
          todayCoursesAccessed: todayActivity.todayCoursesAccessed,
          todayMaterialsAccessed: todayActivity.todayMaterialsAccessed,
          totalQuizScore: quizStats.totalPoints,
          totalQuizzesTaken: quizStats.totalQuizzes,
          totalCorrectAnswers: quizStats.totalCorrectAnswers
        })

        // Load all available courses for recommendations
        const allCoursesResponse = await fetch('/api/courses')
        if (allCoursesResponse.ok) {
          const allCourses = await allCoursesResponse.json()
          
          // Set total available courses count
          setTotalAvailableCourses(allCourses.length)
          
          // Filter courses that user hasn't enrolled in yet
          const enrolledCourseIds = enrollments.map((e: any) => e.courseId)
          const notEnrolledCourses = allCourses.filter((course: any) => !enrolledCourseIds.includes(course.id))
          
          // Set recommended courses (limit to 3)
          const recommendedCoursesData: RecommendedCourse[] = notEnrolledCourses.slice(0, 3).map((course: any) => ({
            id: course.id,
            title: course.title,
            description: course.description,
            level: 'beginner',
            category: 'Cyber Security'
          }))
          
          setRecommendedCourses(recommendedCoursesData)
        }

        // Generate weekly goals based on active courses
        const activeCourses = courseDetailsData.filter(course => course.status === 'active' && course.progress < 100)
        const weeklyGoalsData: WeeklyGoal[] = activeCourses.slice(0, 3).map((course) => {
          const targetProgress = Math.min(course.progress + 30, 100) // Target to complete 30% more this week
          return {
            courseId: course.courseId,
            title: course.title,
            targetProgress,
            currentProgress: course.progress,
            daysLeft: 7 // Always 7 days for weekly goal
          }
        })
        
        setWeeklyGoals(weeklyGoalsData)

      } else {
        // If no enrollments or error, set empty data
        setCourseDetails([])
        setRecommendedCourses([])
        setWeeklyGoals([])
        setStats({
          totalCourses: 0,
          completedCourses: 0,
          totalProgress: 0,
          totalEbooks: 0,
          averageStudyTimePerDay: studyStats.averageMinutesPerDay,
          todayStudyTime: studyStats.todayMinutes,
          todayCoursesAccessed: todayActivity.todayCoursesAccessed,
          todayMaterialsAccessed: todayActivity.todayMaterialsAccessed,
          totalQuizScore: quizStats.totalPoints,
          totalQuizzesTaken: quizStats.totalQuizzes,
          totalCorrectAnswers: quizStats.totalCorrectAnswers
        })
      }
      
    } catch (error) {
      console.error('Error loading dashboard data:', error)
      // Set empty data on error
      setCourseDetails([])
      setRecommendedCourses([])
      setWeeklyGoals([])
      setStats({
        totalCourses: 0,
        completedCourses: 0,
        totalProgress: 0,
        totalEbooks: 0,
        averageStudyTimePerDay: 0,
        todayStudyTime: 0,
        todayCoursesAccessed: 0,
        todayMaterialsAccessed: 0,
        totalQuizScore: 0,
        totalQuizzesTaken: 0,
        totalCorrectAnswers: 0
      })
    } finally {
      setIsLoading(false)
    }
  }, [router])

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
    
    // Load real data from database
    loadDashboardData()
  }, [isAuthenticated, router, loadDashboardData])

  // Check if user is admin (for future use)
  const isAdmin = user?.role === 'admin'

  if (!isAuthenticated || isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-900">
        <MainHeader />
        <div className="pt-20 flex items-center justify-center min-h-screen">
          <div className="text-center">
            {/* Modern loading spinner */}
            <div className="relative w-24 h-24 mx-auto mb-8">
              <div className="absolute inset-0 border-4 border-yellow-400/30 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-transparent border-t-yellow-400 rounded-full animate-spin"></div>
              <div className="absolute inset-2 border-4 border-transparent border-t-cyan-400 rounded-full animate-spin" style={{animationDirection: 'reverse', animationDuration: '0.8s'}}></div>
              <div className="absolute inset-4 border-4 border-transparent border-t-purple-400 rounded-full animate-spin" style={{animationDuration: '1.2s'}}></div>
            </div>
            
            <div className="space-y-3">
              <h2 className="text-2xl font-bold text-white mb-2">Memuat dashboard...</h2>
              <p className="text-lg text-cyan-300 font-medium animate-pulse">Menyiapkan data pembelajaran Anda</p>
              
              {/* Loading progress dots */}
              <div className="flex justify-center items-center space-x-2 mt-6">
                <div className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return (
          <span className="bg-green-500 text-white px-3 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Selesai
          </span>
        )
      case 'active':
        return <span className="bg-blue-500 text-white px-3 py-1 rounded-full text-xs font-medium">• Berlangsung</span>
      case 'paused':
        return <span className="bg-yellow-500 text-white px-3 py-1 rounded-full text-xs font-medium">⏸️ Ditunda</span>
      default:
        return <span className="bg-gray-500 text-white px-3 py-1 rounded-full text-xs font-medium">❓ Unknown</span>
    }
  }

  const getProgressColor = (progress: number) => {
    if (progress === 100) return 'bg-green-500'
    if (progress >= 75) return 'bg-blue-500'
    if (progress >= 50) return 'bg-yellow-500'
    if (progress >= 25) return 'bg-orange-500'
    return 'bg-red-500'
  }

  // Function to generate and download certificate
  const generateCertificate = async (course: CourseDetail) => {
    setDownloadingCertificate(course.id);
    
    try {
      // Create certificate HTML content - Compact 1-page design
      const certificateHTML = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <title>Sertifikat - ${course.title}</title>
          <style>
            @page {
              size: A4 portrait;
              margin: 0.5in;
            }
            body {
              font-family: 'Times New Roman', serif;
              margin: 0;
              padding: 0;
              background: linear-gradient(135deg, #1e3a8a 0%, #3730a3 50%, #1e40af 100%);
              color: #333;
              display: flex;
              align-items: center;
              justify-content: center;
              min-height: 100vh;
              box-sizing: border-box;
            }
            .certificate {
              background: white;
              width: 100%;
              max-width: 700px;
              padding: 30px;
              text-align: center;
              border: 6px solid #1e40af;
              border-radius: 15px;
              box-shadow: 0 0 20px rgba(0,0,0,0.3);
              position: relative;
              min-height: 9in;
              display: flex;
              flex-direction: column;
              justify-content: space-between;
            }
            .certificate::before {
              content: '';
              position: absolute;
              top: 15px;
              left: 15px;
              right: 15px;
              bottom: 15px;
              border: 2px solid #fbbf24;
              border-radius: 10px;
            }
            .header {
              margin-bottom: 20px;
            }
            .logo {
              width: 60px;
              height: 60px;
              margin: 0 auto 15px;
              background: #1e40af;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              color: white;
              font-size: 24px;
              font-weight: bold;
            }
            .title {
              font-size: 36px;
              font-weight: bold;
              color: #1e40af;
              margin-bottom: 8px;
              text-transform: uppercase;
              letter-spacing: 2px;
            }
            .subtitle {
              font-size: 14px;
              color: #6b7280;
              margin-bottom: 25px;
            }
            .content {
              flex: 1;
              display: flex;
              flex-direction: column;
              justify-content: center;
            }
            .recipient {
              font-size: 18px;
              margin-bottom: 10px;
              color: #374151;
            }
            .name {
              font-size: 28px;
              font-weight: bold;
              color: #1e40af;
              margin: 15px 0;
              text-decoration: underline;
              text-decoration-color: #fbbf24;
            }
            .course-info {
              font-size: 16px;
              margin: 20px 0;
              color: #374151;
              line-height: 1.4;
            }
            .course-title {
              font-weight: bold;
              color: #1e40af;
              font-size: 18px;
            }
            .completion-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 10px;
              margin: 20px 0;
              font-size: 12px;
              background: #f9fafb;
              padding: 15px;
              border-radius: 8px;
              border-left: 4px solid #10b981;
            }
            .completion-item {
              text-align: left;
              padding: 2px 0;
            }
            .completion-item strong {
              color: #1e40af;
            }
            .motto {
              font-style: italic;
              color: #fbbf24;
              font-size: 16px;
              margin: 15px 0;
              font-weight: bold;
            }
            .footer {
              margin-top: 40px;
            }
            .date {
              font-size: 12px;
              color: #6b7280;
              margin-bottom: 40px;
            }
            .signature-section {
              display: flex;
              justify-content: center;
              margin-top: 30px;
            }
            .signature {
              text-align: center;
              border-top: 2px solid #374151;
              padding-top: 15px;
              font-size: 12px;
              width: 250px;
              margin: 0 auto;
            }
            .signature-title {
              font-weight: bold;
              color: #1e40af;
              margin-bottom: 8px;
            }
            .signature-name {
              font-weight: bold;
              color: #374151;
              margin-bottom: 4px;
              font-size: 13px;
            }
            .signature-rank {
              color: #6b7280;
              font-size: 11px;
            }
            .watermark {
              position: absolute;
              top: 50%;
              left: 50%;
              transform: translate(-50%, -50%) rotate(-45deg);
              font-size: 80px;
              color: rgba(30, 64, 175, 0.03);
              font-weight: bold;
              z-index: 1;
              pointer-events: none;
            }
            @media print {
              body {
                background: white;
              }
              .certificate {
                box-shadow: none;
                border: 3px solid #1e40af;
                min-height: auto;
                height: auto;
              }
            }
          </style>
        </head>
        <body>
          <div class="certificate">
            <div class="watermark">TNI AU</div>
            
            <div class="header">
              <div class="logo">
                <svg width="48" height="48" fill="none" stroke="#1e40af" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div class="title">SERTIFIKAT</div>
              <div class="subtitle">Tentara Nasional Indonesia Angkatan Udara</div>
            </div>
            
            <div class="content">
              <div class="recipient">Dengan ini menyatakan bahwa</div>
              
              <div class="name">${user?.rank || 'Kolonel'} ${user?.name || 'User Demo TNI AU'}</div>
              
              <div class="course-info">
                telah berhasil menyelesaikan kursus<br>
                <span class="course-title">"${course.title}"</span><br>
                dalam program CYBER SECURITY AWARENESS TNI AU
              </div>
              
              <div class="completion-grid">
                <div class="completion-item"><strong>Status:</strong> Lulus dengan nilai sempurna</div>
                <div class="completion-item"><strong>Tanggal Selesai:</strong> ${new Date().toLocaleDateString('id-ID')}</div>
                <div class="completion-item"><strong>Progress:</strong> ${course.progress}% (Completed)</div>
                <div class="completion-item"><strong>Unit:</strong> ${user?.unit || 'Skadron 1 Lanud Halim'}</div>
                <div class="completion-item"><strong>Kategori:</strong> ${course.category}</div>
                <div class="completion-item"><strong>Level:</strong> ${getLevelLabel(course.level)}</div>
              </div>
              
              <div class="motto">"DIRGANTARA CYBER SHIELD"</div>
            </div>
            
            <div class="footer">
              <div class="date">
                Diterbitkan pada ${new Date().toLocaleDateString('id-ID')}<br>
                <small>ID Sertifikat: TNI-AU-${course.id}-${Date.now()}</small>
              </div>
              
              <div class="signature-section">
                <div class="signature">
                  <div class="signature-title">Dansatsiberau</div>
                  <div class="signature-name">I Ketut Sadewa Wahyu Wijaya</div>
                  <div class="signature-rank">Marsekal Pertama TNI</div>
                </div>
              </div>
            </div>
          </div>
        </body>
        </html>
      `;

      // Create a new window/tab for printing
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(certificateHTML);
        printWindow.document.close();
        
        // Wait for content to load then print
        printWindow.onload = () => {
          setTimeout(() => {
            printWindow.print();
            // Show success message
            setTimeout(() => {
              alert('Sertifikat berhasil dibuat! Silakan simpan atau print dari dialog browser.');
              printWindow.close();
            }, 1000);
          }, 500);
        };
      } else {
        // Fallback: download as HTML file
        const blob = new Blob([certificateHTML], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Sertifikat_${course.title.replace(/\s+/g, '_')}_${user?.name?.replace(/\s+/g, '_') || 'User'}.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        alert('Sertifikat berhasil diunduh sebagai file HTML! Buka file tersebut di browser dan print sebagai PDF.');
      }
    } catch (error) {
      console.error('Error generating certificate:', error);
      alert('Terjadi kesalahan saat membuat sertifikat. Silakan coba lagi.');
    } finally {
      setDownloadingCertificate(null);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900">
      <MainHeader />
      
      <div className="container mx-auto px-6 pt-24 pb-16">
        {/* Welcome Section */}
        <div className="text-center mb-8 bg-gradient-to-r from-blue-600/80 to-purple-600/80 backdrop-blur-md text-white py-12 rounded-2xl border border-blue-500/30">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-yellow-400 via-yellow-300 to-yellow-200 bg-clip-text text-transparent">
            👋 Selamat Datang, {user?.rank || 'Kolonel'} {user?.name || 'User Demo TNI AU'}!
          </h1>
          <h2 className="text-xl md:text-2xl mb-4 text-blue-200">
            Dashboard Pembelajaran Cyber Security Awareness
          </h2>
          <div className="text-lg italic text-yellow-300 font-semibold">
            &ldquo;DIRGANTARA CYBER SHIELD&rdquo;
          </div>
          
          {user?.unit && (
            <div className="mt-6 flex justify-center space-x-6">
              <div className="text-sm px-4 py-2 bg-blue-500/30 rounded-xl border border-blue-400/50">
                <span className="text-blue-200">Unit: </span>
                <span className="font-bold text-yellow-300">{user.unit}</span>
              </div>
              <div className="text-sm px-4 py-2 bg-purple-500/30 rounded-xl border border-purple-400/50">
                <span className="text-purple-200">Role: </span>
                <span className="font-bold text-yellow-300 capitalize">{user.role}</span>
              </div>
            </div>
          )}
        </div>

        {/* Enhanced Stats Cards - Responsive Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {/* Kursus Diikuti */}
          <Link href="/my-courses">
            <div className="group relative bg-gradient-to-br from-gray-800/80 to-gray-900/80 backdrop-blur-md p-6 rounded-2xl border border-gray-600/50 hover:border-blue-400/70 transition-all duration-300 hover:shadow-2xl hover:shadow-blue-500/30 cursor-pointer transform hover:-translate-y-2 overflow-hidden">
              {/* Background glow effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-gray-300 mb-1 group-hover:text-blue-300 transition-colors">Kursus Diikuti</h3>
                    <p className="text-4xl font-extrabold text-white mb-1 group-hover:text-blue-400 transition-colors">{stats.totalCourses}</p>
                    <div className="text-xs text-gray-400 group-hover:text-blue-400 transition-colors">Total tersedia</div>
                  </div>
                  <div className="w-16 h-16 bg-blue-500/20 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                  </div>
                </div>
                
                {/* Progress indicator */}
                <div className="w-full bg-gray-700/50 rounded-full h-1.5 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full transition-all duration-500 group-hover:shadow-lg group-hover:shadow-blue-500/50" 
                       style={{ width: `${Math.min((stats.totalCourses / 10) * 100, 100)}%` }}></div>
                </div>
              </div>
              
              {/* Hover arrow indicator */}
              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="w-6 h-6 bg-blue-500/20 rounded-full flex items-center justify-center">
                  <span className="text-blue-400 text-sm">→</span>
                </div>
              </div>
            </div>
          </Link>

          {/* Kursus Selesai */}
          <div className="group relative bg-gradient-to-br from-gray-800/80 to-gray-900/80 backdrop-blur-md p-6 rounded-2xl border border-gray-600/50 hover:border-green-400/70 transition-all duration-300 hover:shadow-2xl hover:shadow-green-500/30 cursor-pointer transform hover:-translate-y-2 overflow-hidden">
            {/* Background glow effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-gray-300 mb-1 group-hover:text-green-300 transition-colors">Kursus Selesai</h3>
                  <p className="text-4xl font-extrabold text-white mb-1 group-hover:text-green-400 transition-colors">{stats.completedCourses}</p>
                  <div className="text-xs text-gray-400 group-hover:text-green-400 transition-colors">
                    {stats.totalCourses > 0 ? `${Math.round((stats.completedCourses / stats.totalCourses) * 100)}% complete` : 'Belum ada'}
                  </div>
                </div>
                <div className="w-16 h-16 bg-green-500/20 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                  </svg>
                </div>
              </div>
              
              {/* Progress indicator */}
              <div className="w-full bg-gray-700/50 rounded-full h-1.5 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full transition-all duration-500 group-hover:shadow-lg group-hover:shadow-green-500/50" 
                     style={{ width: `${stats.totalCourses > 0 ? (stats.completedCourses / stats.totalCourses) * 100 : 0}%` }}></div>
              </div>
            </div>
            
            {/* Achievement badge for completion */}
            {stats.completedCourses > 0 && (
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="w-6 h-6 bg-green-500/20 rounded-full flex items-center justify-center">
                  <span className="text-green-400 text-xs">✓</span>
                </div>
              </div>
            )}
          </div>

          {/* Progress Rata-rata */}
          <div className="group relative bg-gradient-to-br from-gray-800/80 to-gray-900/80 backdrop-blur-md p-6 rounded-2xl border border-gray-600/50 hover:border-yellow-400/70 transition-all duration-300 hover:shadow-2xl hover:shadow-yellow-500/30 cursor-pointer transform hover:-translate-y-2 overflow-hidden">
            {/* Background glow effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 to-orange-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-gray-300 mb-1 group-hover:text-yellow-300 transition-colors">Progress Rata-rata</h3>
                  <p className="text-4xl font-extrabold text-white mb-1 group-hover:text-yellow-400 transition-colors">{stats.totalProgress}%</p>
                  <div className="text-xs text-gray-400 group-hover:text-yellow-400 transition-colors">
                    {stats.totalProgress >= 75 ? 'Sangat baik!' : stats.totalProgress >= 50 ? 'Baik' : stats.totalProgress > 0 ? 'Perlu ditingkatkan' : 'Mulai belajar'}
                  </div>
                </div>
                <div className="w-16 h-16 bg-orange-500/20 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-8 h-8 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
              </div>
              
              {/* Circular progress indicator */}
              <div className="relative w-full">
                <div className="w-full bg-gray-700/50 rounded-full h-1.5 overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-500 group-hover:shadow-lg ${
                    stats.totalProgress >= 75 ? 'bg-gradient-to-r from-green-500 to-emerald-500 group-hover:shadow-green-500/50' :
                    stats.totalProgress >= 50 ? 'bg-gradient-to-r from-yellow-500 to-orange-500 group-hover:shadow-yellow-500/50' :
                    stats.totalProgress > 0 ? 'bg-gradient-to-r from-orange-500 to-red-500 group-hover:shadow-orange-500/50' :
                    'bg-gradient-to-r from-gray-500 to-gray-600'
                  }`} style={{ width: `${stats.totalProgress}%` }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* E-books Tersedia */}
          <Link href="/ebooks">
            <div className="group relative bg-gradient-to-br from-gray-800/80 to-gray-900/80 backdrop-blur-md p-6 rounded-2xl border border-gray-600/50 hover:border-purple-400/70 transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/30 cursor-pointer transform hover:-translate-y-2 overflow-hidden">
              {/* Background glow effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-gray-300 mb-1 group-hover:text-purple-300 transition-colors">E-books Tersedia</h3>
                    <p className="text-4xl font-extrabold text-white mb-1 group-hover:text-purple-400 transition-colors">{stats.totalEbooks}</p>
                    <div className="text-xs text-gray-400 group-hover:text-purple-400 transition-colors">Akses gratis</div>
                  </div>
                  <div className="w-16 h-16 bg-purple-500/20 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <svg className="w-8 h-8 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                  </div>
                </div>
                
                {/* Progress indicator */}
                <div className="w-full bg-gray-700/50 rounded-full h-1.5 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-500 group-hover:shadow-lg group-hover:shadow-purple-500/50" 
                       style={{ width: `${Math.min((stats.totalEbooks / 20) * 100, 100)}%` }}></div>
                </div>
              </div>
              
              {/* Hover arrow indicator */}
              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="w-6 h-6 bg-purple-500/20 rounded-full flex items-center justify-center">
                  <span className="text-purple-400 text-sm">→</span>
                </div>
              </div>
            </div>
          </Link>
        </div>

        {/* Main Content Grid - Responsive */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          
          {/* Left Column - Detail Kursus yang Diikuti */}
          <div className="order-2 xl:order-1 space-y-8">
            
            {/* Modern Detail Kursus yang Diikuti */}
            <div className="bg-gradient-to-br from-gray-800/70 to-gray-900/70 backdrop-blur-md rounded-3xl border border-gray-600/50 p-8 shadow-2xl">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-bold text-cyan-400 flex items-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-2xl flex items-center justify-center mr-4 shadow-lg">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                  </div>
                  Detail Kursus yang Diikuti
                </h3>
                <div className="flex items-center space-x-2 text-sm text-gray-400">
                  <span className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></span>
                  <span>{courseDetails.length} Kursus</span>
                </div>
              </div>
              
              <div className="space-y-6 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
                {courseDetails.length > 0 ? (
                  courseDetails.map((course, index) => (
                    <div 
                      key={course.id} 
                      className="group relative bg-gradient-to-r from-gray-700/50 to-gray-800/50 rounded-2xl p-6 border border-gray-600/30 hover:border-cyan-400/60 transition-all duration-300 hover:shadow-xl hover:shadow-cyan-500/20 hover:-translate-y-1"
                    >
                      {/* Course number badge */}
                      <div className="absolute -top-3 -left-3 w-8 h-8 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-lg">
                        {index + 1}
                      </div>
                      
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1 pr-4">
                          <h4 className="font-bold text-white text-lg mb-2 group-hover:text-cyan-300 transition-colors leading-tight">{course.title}</h4>
                          <div className="flex flex-wrap items-center gap-3 text-sm mb-3">
                            <span className="flex items-center px-3 py-1 bg-cyan-500/20 text-cyan-400 rounded-full border border-cyan-500/30">
                              <svg className="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                              </svg>
                              {course.category}
                            </span>
                            <span className="flex items-center px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full border border-purple-500/30">
                              <svg className="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                              </svg>
                              {getLevelLabel(course.level)}
                            </span>
                            <span className="flex items-center px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full border border-blue-500/30">
                              <svg className="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                              {new Date(course.enrolledAt).toLocaleDateString('id-ID')}
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end space-y-2">
                          {getStatusBadge(course.status)}
                        </div>
                      </div>
                      
                      {/* Enhanced Progress Section */}
                      <div className="mb-6">
                        <div className="flex justify-between items-center mb-3">
                          <div className="flex items-center space-x-2">
                            <span className="text-gray-300 text-sm font-medium">Progress pembelajaran:</span>
                            <div className={`px-2 py-1 rounded-full text-xs font-bold ${
                              course.progress === 100 ? 'bg-green-500/20 text-green-400' :
                              course.progress >= 75 ? 'bg-blue-500/20 text-blue-400' :
                              course.progress >= 50 ? 'bg-yellow-500/20 text-yellow-400' :
                              course.progress >= 25 ? 'bg-orange-500/20 text-orange-400' :
                              'bg-red-500/20 text-red-400'
                            }`}>
                              {course.progress === 100 ? 'SELESAI' :
                               course.progress >= 75 ? 'HAMPIR SELESAI' :
                               course.progress >= 50 ? 'SETENGAH JALAN' :
                               course.progress >= 25 ? 'BARU MULAI' : 'BELUM DIMULAI'}
                            </div>
                          </div>
                          <span className="text-2xl font-bold text-yellow-400">{course.progress}%</span>
                        </div>
                        
                        {/* Modern Progress Bar */}
                        <div className="relative w-full bg-gray-600/50 rounded-full h-3 overflow-hidden shadow-inner">
                          <div 
                            className={`h-full rounded-full transition-all duration-1000 ease-out relative ${getProgressColor(course.progress)} shadow-lg`}
                            style={{ width: `${course.progress}%` }}
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse"></div>
                          </div>
                          {/* Progress milestones */}
                          <div className="absolute inset-0 flex justify-between px-1 py-1">
                            {[25, 50, 75].map((milestone) => (
                              <div 
                                key={milestone}
                                className={`w-1 h-full rounded-full ${
                                  course.progress >= milestone ? 'bg-white/30' : 'bg-gray-500/30'
                                }`}
                              ></div>
                            ))}
                          </div>
                        </div>
                        
                        {/* Progress insight */}
                        <div className="flex justify-between text-xs text-gray-400 mt-2">
                          <span>Dimulai: {new Date(course.enrolledAt).toLocaleDateString('id-ID')}</span>
                          <span>
                            {course.progress === 100 ? '✓ Selesai!' : 
                             `${100 - course.progress}% tersisa`}
                          </span>
                        </div>
                      </div>
                      
                      {/* Action Buttons */}
                      <div className="flex items-center justify-between">
                        <div className="flex space-x-3">
                          <Link href={`/courses/${course.courseId}`}>
                            <button className="group/btn px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white text-sm font-semibold rounded-xl border border-blue-500/30 hover:from-blue-600 hover:to-cyan-600 hover:shadow-lg hover:shadow-blue-500/50 transition-all duration-300 transform hover:scale-105">
                              <span className="flex items-center space-x-2">
                                <svg className="w-4 h-4 group-hover/btn:animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                </svg>
                                <span>{course.progress === 0 ? 'Mulai Belajar' : 'Lanjutkan'}</span>
                              </span>
                            </button>
                          </Link>
                          
                          {course.status === 'completed' && (
                            <button 
                              onClick={() => generateCertificate(course)}
                              disabled={downloadingCertificate === course.id}
                              className="group/cert px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-sm font-semibold rounded-xl border border-green-500/30 hover:from-green-600 hover:to-emerald-600 hover:shadow-lg hover:shadow-green-500/50 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                            >
                              <span className="flex items-center space-x-2">
                                {downloadingCertificate === course.id ? (
                                  <>
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    <span>Membuat Sertifikat...</span>
                                  </>
                                ) : (
                                  <>
                                    <svg className="w-4 h-4 group-hover/cert:animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                    <span>Download Sertifikat</span>
                                  </>
                                )}
                              </span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-16">
                    <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-full flex items-center justify-center">
                      <svg className="w-12 h-12 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                    </div>
                    <h4 className="text-xl font-semibold text-gray-300 mb-4">Belum ada kursus yang diikuti</h4>
                    <p className="text-gray-400 mb-6 max-w-md mx-auto">Mulai perjalanan pembelajaran cyber security Anda dengan mengikuti kursus yang tersedia.</p>
                    <Link href="/courses">
                      <button className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-8 py-3 rounded-xl text-lg font-semibold hover:from-blue-600 hover:to-cyan-600 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-blue-500/50">
                        <span className="flex items-center space-x-2">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                        </svg>
                        <span>Jelajahi Kursus</span>
                      </span>
                    </button>
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Course Progress Pie Chart */}
          <div className="bg-gradient-to-br from-gray-800/70 to-gray-900/70 backdrop-blur-md rounded-3xl border border-gray-600/50 p-8 shadow-2xl">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-2xl font-bold text-indigo-400 flex items-center">
                <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center mr-4 shadow-lg">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
                  </svg>
                </div>
                Progress Kursus
              </h3>
              <div className="flex items-center space-x-2 text-sm text-gray-400">
                <span className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse"></span>
                <span>Visual Overview</span>
              </div>
            </div>

            <div className="flex flex-col lg:flex-row items-center gap-8">
              {/* Pie Chart */}
              <div className="relative flex-shrink-0">
                <svg width="200" height="200" className="transform -rotate-90">
                  {(() => {
                    // Calculate course statistics
                    const totalAvailable = totalAvailableCourses || 1; // Use actual total or 1 to avoid division by zero
                    const completedCourses = stats.completedCourses;
                    const activeCourses = courseDetails.filter(c => c.status === 'active').length;
                    const notStartedCourses = Math.max(0, totalAvailable - stats.totalCourses);
                    
                    // Calculate percentages
                    const completedPercentage = (completedCourses / totalAvailable) * 100;
                    const activePercentage = (activeCourses / totalAvailable) * 100;
                    const notStartedPercentage = (notStartedCourses / totalAvailable) * 100;
                    
                    // Calculate stroke-dasharray values
                    const radius = 85;
                    const circumference = 2 * Math.PI * radius;
                    
                    const completedStroke = (completedPercentage / 100) * circumference;
                    const activeStroke = (activePercentage / 100) * circumference;
                    const notStartedStroke = (notStartedPercentage / 100) * circumference;
                    
                    // Calculate stroke-dashoffset for positioning
                    let currentOffset = 0;
                    
                    return (
                      <>
                        {/* Background circle */}
                        <circle
                          cx="100"
                          cy="100"
                          r={radius}
                          fill="none"
                          stroke="rgba(75, 85, 99, 0.3)"
                          strokeWidth="12"
                        />
                        
                        {/* Completed courses (green) */}
                        {completedCourses > 0 && (
                          <circle
                            cx="100"
                            cy="100"
                            r={radius}
                            fill="none"
                            stroke="url(#completedGradient)"
                            strokeWidth="12"
                            strokeLinecap="round"
                            strokeDasharray={`${completedStroke} ${circumference}`}
                            strokeDashoffset={currentOffset}
                            className="transition-all duration-1000 ease-out"
                          />
                        )}
                        
                        {/* Active courses (blue) */}
                        {activeCourses > 0 && (
                          <circle
                            cx="100"
                            cy="100"
                            r={radius}
                            fill="none"
                            stroke="url(#activeGradient)"
                            strokeWidth="12"
                            strokeLinecap="round"
                            strokeDasharray={`${activeStroke} ${circumference}`}
                            strokeDashoffset={currentOffset - completedStroke}
                            className="transition-all duration-1000 ease-out"
                            style={{animationDelay: '0.3s'}}
                          />
                        )}
                        
                        {/* Not started courses (gray) */}
                        {notStartedCourses > 0 && (
                          <circle
                            cx="100"
                            cy="100"
                            r={radius}
                            fill="none"
                            stroke="url(#notStartedGradient)"
                            strokeWidth="12"
                            strokeLinecap="round"
                            strokeDasharray={`${notStartedStroke} ${circumference}`}
                            strokeDashoffset={currentOffset - completedStroke - activeStroke}
                            className="transition-all duration-1000 ease-out"
                            style={{animationDelay: '0.6s'}}
                          />
                        )}
                        
                        {/* Gradients */}
                        <defs>
                          <linearGradient id="completedGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#10b981" />
                            <stop offset="100%" stopColor="#059669" />
                          </linearGradient>
                          <linearGradient id="activeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#3b82f6" />
                            <stop offset="100%" stopColor="#1d4ed8" />
                          </linearGradient>
                          <linearGradient id="notStartedGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#6b7280" />
                            <stop offset="100%" stopColor="#4b5563" />
                          </linearGradient>
                        </defs>
                      </>
                    );
                  })()}
                </svg>
                
                {/* Center label */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-white">{stats.totalCourses}</div>
                    <div className="text-sm text-gray-400">Total Diikuti</div>
                  </div>
                </div>
              </div>

              {/* Legend */}
              <div className="flex-1 space-y-4">
                <div className="grid gap-4">
                  {/* Completed courses */}
                  <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-2xl border border-green-500/20">
                    <div className="flex items-center space-x-3">
                      <div className="w-4 h-4 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full"></div>
                      <div>
                        <p className="text-green-300 font-semibold">Kursus Selesai</p>
                        <p className="text-sm text-gray-400">Sudah menyelesaikan semua materi</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-400">{stats.completedCourses}</p>
                      <p className="text-xs text-green-300">{stats.totalCourses > 0 ? Math.round((stats.completedCourses / stats.totalCourses) * 100) : 0}%</p>
                    </div>
                  </div>

                  {/* Active courses */}
                  <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 rounded-2xl border border-blue-500/20">
                    <div className="flex items-center space-x-3">
                      <div className="w-4 h-4 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full"></div>
                      <div>
                        <p className="text-blue-300 font-semibold">Sedang Diikuti</p>
                        <p className="text-sm text-gray-400">Masih dalam proses pembelajaran</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-blue-400">{courseDetails.filter(c => c.status === 'active').length}</p>
                      <p className="text-xs text-blue-300">{stats.totalCourses > 0 ? Math.round((courseDetails.filter(c => c.status === 'active').length / stats.totalCourses) * 100) : 0}%</p>
                    </div>
                  </div>

                  {/* Not started courses */}
                  <div className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-500/10 to-gray-600/10 rounded-2xl border border-gray-500/20">
                    <div className="flex items-center space-x-3">
                      <div className="w-4 h-4 bg-gradient-to-r from-gray-500 to-gray-600 rounded-full"></div>
                      <div>
                        <p className="text-gray-300 font-semibold">Belum Diikuti</p>
                        <p className="text-sm text-gray-400">Tersedia untuk dipelajari</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-gray-400">{Math.max(0, totalAvailableCourses - stats.totalCourses)}</p>
                      <p className="text-xs text-gray-300">{totalAvailableCourses > 0 ? Math.round((Math.max(0, totalAvailableCourses - stats.totalCourses) / totalAvailableCourses) * 100) : 0}%</p>
                    </div>
                  </div>
                </div>

                {/* Progress summary */}
                <div className="mt-6 p-4 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 rounded-2xl border border-indigo-500/20">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-indigo-300 font-semibold">Progress Keseluruhan</p>
                      <p className="text-sm text-gray-400">Rata-rata penyelesaian</p>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-bold text-indigo-400">{stats.totalProgress}%</p>
                      <div className="w-20 bg-gray-600/50 rounded-full h-2 mt-1">
                        <div 
                          className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-1000 ease-out"
                          style={{ width: `${stats.totalProgress}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>          {/* Right Column - Status & Recommendations */}
          <div className="order-1 xl:order-2 space-y-8">
            
            {/* Enhanced Status Keaktifan Pembelajaran */}
            <div className="bg-gradient-to-br from-gray-800/70 to-gray-900/70 backdrop-blur-md rounded-3xl border border-gray-600/50 p-8 shadow-2xl">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-bold text-green-400 flex items-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center mr-4 shadow-lg">
                    <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
                  </div>
                  Status Keaktifan Pembelajaran
                </h3>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-green-400 text-sm font-medium">AKTIF</span>
                </div>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="group bg-gradient-to-r from-green-500/10 to-emerald-500/10 p-4 rounded-2xl border border-green-500/20 hover:border-green-400/50 transition-all duration-300 hover:shadow-lg hover:shadow-green-500/20">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-green-500/20 rounded-xl flex items-center justify-center">
                        <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-green-300 font-medium">Status</p>
                        <p className="text-white text-sm">Sedang Aktif</p>
                      </div>
                    </div>
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  </div>
                </div>

                <div className="group bg-gradient-to-r from-blue-500/10 to-cyan-500/10 p-4 rounded-2xl border border-blue-500/20 hover:border-blue-400/50 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/20">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center">
                        <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-blue-300 font-medium">Terakhir login</p>
                        <p className="text-white text-sm">{new Date().toLocaleDateString('id-ID')}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="group bg-gradient-to-r from-purple-500/10 to-indigo-500/10 p-4 rounded-2xl border border-purple-500/20 hover:border-purple-400/50 transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/20">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-purple-500/20 rounded-xl flex items-center justify-center">
                        <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-purple-300 font-medium">Aktivitas Hari Ini</p>
                        <p className="text-white text-sm">{stats.todayCoursesAccessed} kursus, {stats.todayMaterialsAccessed} materi</p>
                      </div>
                    </div>
                    <div className="text-xs text-purple-300">
                      {stats.todayStudyTime} menit
                    </div>
                  </div>
                </div>

                <div className="group bg-gradient-to-r from-yellow-500/10 to-orange-500/10 p-4 rounded-2xl border border-yellow-500/20 hover:border-yellow-400/50 transition-all duration-300 hover:shadow-lg hover:shadow-yellow-500/20">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-yellow-500/20 rounded-xl flex items-center justify-center">
                        <svg className="w-5 h-5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-yellow-300 font-medium">Kursus aktif</p>
                        <p className="text-white text-sm">{courseDetails.filter(c => c.status === 'active').length} dari {stats.totalCourses}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quiz Score dengan Badge */}
              <div className="mt-6 p-6 bg-gradient-to-r from-yellow-500/10 to-orange-500/10 rounded-2xl border border-yellow-500/20">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-yellow-500/20 rounded-xl flex items-center justify-center">
                      <svg className="w-6 h-6 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-yellow-300 font-semibold text-lg">Score Kuis</p>
                      <p className="text-gray-300 text-sm">Telah menyelesaikan {stats.totalCorrectAnswers} soal dengan benar</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-yellow-400">{stats.totalQuizScore.toLocaleString()}</p>
                    <p className="text-yellow-300 text-sm">poin</p>
                  </div>
                </div>
                
                {/* Badge System - Hanya tampilkan badge yang dimiliki */}
                <div className="pt-4 border-t border-yellow-500/20">
                  {stats.totalQuizScore >= 1000 ? (
                    <div className="flex items-center justify-center gap-4">
                      {/* Bronze Learner - 1000-3000 */}
                      {stats.totalQuizScore >= 1000 && (
                        <div className="flex flex-col items-center p-4 rounded-xl bg-amber-700/30 border border-amber-600/50 shadow-lg">
                          <div className="w-12 h-12 bg-amber-600/40 rounded-full flex items-center justify-center mb-2">
                            <svg className="w-7 h-7 text-amber-300" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          </div>
                          <span className="text-sm text-amber-300 font-bold">Bronze Learner</span>
                          <span className="text-xs text-amber-400 mt-1">1000-3000 poin</span>
                          {stats.totalQuizScore < 3001 && (
                            <div className="mt-2 text-xs text-gray-400">
                              {3001 - stats.totalQuizScore} poin lagi untuk Silver
                            </div>
                          )}
                        </div>
                      )}
                      
                      {/* Silver Achiever - 3001-7000 */}
                      {stats.totalQuizScore >= 3001 && (
                        <div className="flex flex-col items-center p-4 rounded-xl bg-gray-400/30 border border-gray-300/50 shadow-lg">
                          <div className="w-12 h-12 bg-gray-300/40 rounded-full flex items-center justify-center mb-2">
                            <svg className="w-7 h-7 text-gray-200" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          </div>
                          <span className="text-sm text-gray-200 font-bold">Silver Achiever</span>
                          <span className="text-xs text-gray-300 mt-1">3001-7000 poin</span>
                          {stats.totalQuizScore < 7001 && (
                            <div className="mt-2 text-xs text-gray-400">
                              {7001 - stats.totalQuizScore} poin lagi untuk Gold
                            </div>
                          )}
                        </div>
                      )}
                      
                      {/* Gold Master - 7001-10000 */}
                      {stats.totalQuizScore >= 7001 && (
                        <div className="flex flex-col items-center p-4 rounded-xl bg-yellow-500/30 border border-yellow-400/50 shadow-lg animate-pulse">
                          <div className="w-12 h-12 bg-yellow-400/40 rounded-full flex items-center justify-center mb-2">
                            <svg className="w-7 h-7 text-yellow-300" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          </div>
                          <span className="text-sm text-yellow-300 font-bold">Gold Master</span>
                          <span className="text-xs text-yellow-400 mt-1">7001-10000 poin</span>
                          {stats.totalQuizScore >= 10000 ? (
                            <div className="mt-2 text-xs text-yellow-300 font-semibold flex items-center gap-1">
                              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                              </svg>
                              Maksimal!
                            </div>
                          ) : (
                            <div className="mt-2 text-xs text-gray-400">
                              {10000 - stats.totalQuizScore} poin lagi untuk maksimal
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <div className="text-gray-400 text-sm mb-2">
                        Kumpulkan minimal 1000 poin untuk mendapatkan badge pertama!
                      </div>
                      <div className="text-yellow-400 font-bold text-lg">
                        {1000 - stats.totalQuizScore} poin lagi
                      </div>
                      <div className="mt-3 flex items-center justify-center gap-3 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <svg className="w-4 h-4 text-amber-600" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                          Bronze
                        </span>
                        <span>→</span>
                        <span className="flex items-center gap-1">
                          <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                          Silver
                        </span>
                        <span>→</span>
                        <span className="flex items-center gap-1">
                          <svg className="w-4 h-4 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                          Gold
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Enhanced Rekomendasi Kursus */}
            <div className="bg-gradient-to-br from-gray-800/70 to-gray-900/70 backdrop-blur-md rounded-3xl border border-gray-600/50 p-8 shadow-2xl">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-bold text-orange-400 flex items-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl flex items-center justify-center mr-4 shadow-lg">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                    </svg>
                  </div>
                  Rekomendasi Kursus Selanjutnya
                </h3>
                <div className="flex items-center space-x-2 text-sm text-gray-400">
                  <span className="w-2 h-2 bg-orange-400 rounded-full animate-pulse"></span>
                  <span>Dipersonalisasi</span>
                </div>
              </div>
              
              <div className="space-y-4">
                {recommendedCourses.length > 0 ? (
                  recommendedCourses.map((course, index) => (
                    <div key={course.id} className="group relative bg-gradient-to-r from-gray-700/50 to-gray-800/50 rounded-2xl p-6 border border-gray-600/30 hover:border-orange-400/60 transition-all duration-300 hover:shadow-xl hover:shadow-orange-500/20 hover:-translate-y-1">
                      {/* Recommendation rank */}
                      <div className="absolute -top-3 -left-3 w-8 h-8 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-lg">
                        {index + 1}
                      </div>
                      
                      <div className="flex items-start justify-between">
                        <div className="flex-1 pr-4">
                          <h4 className="font-bold text-white text-lg mb-2 group-hover:text-orange-300 transition-colors">{course.title}</h4>
                          <p className="text-gray-300 text-sm mb-4 leading-relaxed group-hover:text-gray-200 transition-colors">{course.description}</p>
                          
                          <div className="flex flex-wrap items-center gap-2 mb-4">
                            <span className="flex items-center px-3 py-1 bg-orange-500/20 text-orange-400 rounded-full border border-orange-500/30 text-sm">
                              <svg className="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                              </svg>
                              {getLevelLabel(course.level)}
                            </span>
                            <span className="flex items-center px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full border border-purple-500/30 text-sm">
                              <svg className="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                              </svg>
                              {course.category}
                            </span>
                            <span className="flex items-center px-3 py-1 bg-green-500/20 text-green-400 rounded-full border border-green-500/30 text-sm">
                              <svg className="w-3.5 h-3.5 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                              </svg>
                              Rekomendasi
                            </span>
                          </div>
                        </div>
                        
                        <div className="flex flex-col space-y-2">
                          <Link href={`/courses/${course.id}`}>
                            <button className="group/btn px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white text-sm font-semibold rounded-xl border border-orange-500/30 hover:from-orange-600 hover:to-red-600 hover:shadow-lg hover:shadow-orange-500/50 transition-all duration-300 transform hover:scale-105">
                              <span className="flex items-center space-x-2">
                                <svg className="w-4 h-4 group-hover/btn:animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                </svg>
                                <span>Lihat Detail</span>
                              </span>
                            </button>
                          </Link>
                        </div>
                      </div>
                      
                      {/* Match indicator */}
                      <div className="flex items-center justify-between text-xs text-gray-400 mt-4 pt-4 border-t border-gray-600/30">
                        <span className="flex items-center space-x-2">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                          </svg>
                          <span>Cocok dengan profil pembelajaran Anda</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <span>95% match</span>
                          <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12">
                    <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-orange-500/20 to-red-500/20 rounded-full flex items-center justify-center">
                      <svg className="w-10 h-10 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <h4 className="text-xl font-semibold text-gray-300 mb-3">Fantastic!</h4>
                    <p className="text-gray-400 text-sm max-w-md mx-auto mb-6">Anda telah mengikuti semua kursus yang tersedia. Tim kami sedang menyiapkan kursus-kursus baru yang menarik!</p>
                    <div className="flex items-center justify-center space-x-2 text-sm text-orange-400">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
                      </svg>
                      <span>Kami akan memberi tahu Anda ketika ada kursus baru</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
