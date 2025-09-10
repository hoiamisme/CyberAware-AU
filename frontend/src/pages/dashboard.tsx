import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import MainHeader from '../components/MainHeader'
import { useAuth } from '../contexts/AuthContext'

interface Stats {
  totalCourses: number
  completedCourses: number
  totalProgress: number
  totalEbooks: number
}

interface Infographic {
  id: number
  title: string
  description: string
  imageUrl: string
  category: string
}

interface CourseDetail {
  id: number
  title: string
  progress: number
  status: 'in-progress' | 'completed' | 'not-started'
  category: string
  estimatedTime: string
}

const Dashboard: React.FC = () => {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()
  
  const [stats, setStats] = useState<Stats>({
    totalCourses: 0,
    completedCourses: 0,
    totalProgress: 0,
    totalEbooks: 0
  })

  const [courseDetails, setCourseDetails] = useState<CourseDetail[]>([])

  const [infographics, setInfographics] = useState<Infographic[]>([])

  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
    
    // Load real data from database
    loadDashboardData()
  }, [isAuthenticated, router])

  const loadDashboardData = async () => {
    setIsLoading(true)
    try {
      const token = localStorage.getItem('cyber_token') // Fixed: use correct token key
      
      // Load user enrollments
      const enrollmentsResponse = await fetch('/api/enrollments/me', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      
      if (enrollmentsResponse.ok) {
        const enrollments = await enrollmentsResponse.json()
        
        // Transform enrollments to course details format
        const courseDetailsData: CourseDetail[] = enrollments.map((enrollment: any) => ({
          id: enrollment.courseId,
          title: enrollment.course.title,
          progress: enrollment.progressPct || 0,
          status: enrollment.progressPct === 100 ? 'completed' : 
                  enrollment.progressPct > 0 ? 'in-progress' : 'not-started',
          category: 'Cyber Security',
          estimatedTime: enrollment.course.duration || '2 jam'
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
          totalEbooks
        })
      } else {
        // If no enrollments or error, set empty data
        setCourseDetails([])
        setStats({
          totalCourses: 0,
          completedCourses: 0,
          totalProgress: 0,
          totalEbooks: 0
        })
      }
      
      // For now, keep infographics empty (will be implemented later)
      setInfographics([])
      
    } catch (error) {
      console.error('Error loading dashboard data:', error)
      // Set empty data on error
      setCourseDetails([])
      setStats({
        totalCourses: 0,
        completedCourses: 0,
        totalProgress: 0,
        totalEbooks: 0
      })
      setInfographics([])
    } finally {
      setIsLoading(false)
    }
  }

  // Check if user is admin
  const isAdmin = user?.role === 'admin'
  
  // Dynamic routing based on user role
  const getCoursesLink = () => isAdmin ? '/admin/courses' : '/courses'
  const getEbooksLink = () => isAdmin ? '/admin/ebooks' : '/ebooks'

  // Certificate download function
  const downloadCertificate = (courseId: number, courseTitle: string) => {
    // Create certificate content
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    if (!ctx) return;
    
    // Set canvas size
    canvas.width = 1200;
    canvas.height = 800;
    
    // Create futuristic cyber-themed certificate
    // Background gradient
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#0f172a'); // slate-900
    gradient.addColorStop(0.3, '#1e1b4b'); // indigo-900
    gradient.addColorStop(0.7, '#581c87'); // purple-900
    gradient.addColorStop(1, '#0f172a'); // slate-900
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Add glowing border
    ctx.strokeStyle = '#8b5cf6'; // purple-500
    ctx.lineWidth = 8;
    ctx.shadowColor = '#8b5cf6';
    ctx.shadowBlur = 20;
    ctx.strokeRect(40, 40, canvas.width - 80, canvas.height - 80);
    
    // Reset shadow
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    
    // TNI AU Logo area (placeholder)
    ctx.fillStyle = '#fbbf24'; // amber-400
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('🛡️ TNI AU CYBER AWARE', canvas.width / 2, 150);
    
    // Certificate title
    ctx.fillStyle = '#e2e8f0'; // slate-200
    ctx.font = 'bold 48px Arial';
    ctx.fillText('SERTIFIKAT KELULUSAN', canvas.width / 2, 220);
    
    // Subtitle
    ctx.fillStyle = '#94a3b8'; // slate-400
    ctx.font = '24px Arial';
    ctx.fillText('Certificate of Completion', canvas.width / 2, 260);
    
    // Divider line
    ctx.strokeStyle = '#8b5cf6'; // purple-500
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(300, 300);
    ctx.lineTo(900, 300);
    ctx.stroke();
    
    // Main text
    ctx.fillStyle = '#f1f5f9'; // slate-100
    ctx.font = '28px Arial';
    ctx.fillText('Dengan ini menyatakan bahwa', canvas.width / 2, 360);
    
    // User name
    ctx.fillStyle = '#fbbf24'; // amber-400
    ctx.font = 'bold 36px Arial';
    const userName = user?.name || 'Demo User TNI AU';
    const userRank = user?.rank || 'Letnan';
    ctx.fillText(`${userRank} ${userName}`, canvas.width / 2, 420);
    
    // Course completion text
    ctx.fillStyle = '#f1f5f9'; // slate-100
    ctx.font = '24px Arial';
    ctx.fillText('telah berhasil menyelesaikan kursus', canvas.width / 2, 470);
    
    // Course title
    ctx.fillStyle = '#8b5cf6'; // purple-500
    ctx.font = 'bold 32px Arial';
    ctx.fillText(`"${courseTitle}"`, canvas.width / 2, 520);
    
    // Date
    ctx.fillStyle = '#94a3b8'; // slate-400
    ctx.font = '20px Arial';
    const currentDate = new Date().toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    ctx.fillText(`Jakarta, ${currentDate}`, canvas.width / 2, 580);
    
    // Signature area
    ctx.fillStyle = '#f1f5f9'; // slate-100
    ctx.font = '18px Arial';
    ctx.fillText('Komandan Pangkalan TNI AU', canvas.width / 2, 650);
    
    // Digital signature placeholder
    ctx.fillStyle = '#8b5cf6'; // purple-500
    ctx.font = 'bold 20px Arial';
    ctx.fillText('( Digital Signature )', canvas.width / 2, 690);
    
    // Certificate ID
    ctx.fillStyle = '#64748b'; // slate-500
    ctx.font = '14px Arial';
    ctx.textAlign = 'right';
    const certId = `CERT-${courseId}-${Date.now().toString().slice(-6)}`;
    ctx.fillText(`Certificate ID: ${certId}`, canvas.width - 60, canvas.height - 60);
    
    // Convert to image and download
    canvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Sertifikat_${courseTitle.replace(/\s+/g, '_')}_${userName.replace(/\s+/g, '_')}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }
    }, 'image/png');
  };

  if (!isAuthenticated) {
    return <div>Loading...</div>
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-20 left-20 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
        <div className="absolute top-60 right-10 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-2000"></div>
        <div className="absolute -bottom-32 left-60 w-96 h-96 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-4000"></div>
      </div>
      
      <MainHeader />
      
      <div className="container mx-auto px-6 pt-24 pb-16 relative z-10">
        {/* Welcome Section */}
        <div className="text-center mb-12 relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md text-white py-16 rounded-2xl border border-blue-500/30 shadow-2xl shadow-blue-500/20">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-2xl"></div>
          <div className="relative z-10">
            <h1 className="text-4xl md:text-5xl font-extrabold mb-4 bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
              👋 Selamat Datang, {user?.rank || 'Letnan'} {user?.name || 'Demo User TNI AU'}!
            </h1>
            <h2 className="text-xl md:text-2xl mb-6 text-blue-300">
              Dashboard Pembelajaran Cyber-Aware TNI AU
            </h2>
            <div className="text-lg italic text-yellow-300 font-semibold animate-pulse">
              &ldquo;Swa Bhuwana Paksa&rdquo;
            </div>
            
            {user?.unit && (
              <div className="mt-6 flex justify-center space-x-8">
                <div className="text-sm px-4 py-2 bg-blue-500/20 rounded-xl border border-blue-500/30">
                  <span className="text-blue-300">Unit: </span>
                  <span className="font-bold text-yellow-300">{user.unit}</span>
                </div>
                <div className="text-sm px-4 py-2 bg-purple-500/20 rounded-xl border border-purple-500/30">
                  <span className="text-purple-300">Role: </span>
                  <span className="font-bold text-yellow-300 capitalize">{user.role}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {/* Kursus Diikuti */}
          <Link href={getCoursesLink()}>
            <div className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md p-6 rounded-2xl border border-blue-500/30 hover:border-blue-400 transition-all duration-300 hover:shadow-2xl hover:shadow-blue-500/20 cursor-pointer">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-blue-300 mb-2">Kursus Diikuti</h3>
                  <p className="text-4xl font-bold text-blue-400 animate-pulse">{stats.totalCourses}</p>
                </div>
                <div className="text-4xl">📚</div>
              </div>
            </div>
          </Link>

          {/* Kursus Selesai */}
          <div className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md p-6 rounded-2xl border border-green-500/30 hover:border-green-400 transition-all duration-300 hover:shadow-2xl hover:shadow-green-500/20">
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative z-10 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-green-300 mb-2">Kursus Selesai</h3>
                <p className="text-4xl font-bold text-green-400 animate-pulse">{stats.completedCourses}</p>
              </div>
              <div className="text-4xl">🏆</div>
            </div>
          </div>

          {/* Progress Rata-rata */}
          <div className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md p-6 rounded-2xl border border-yellow-500/30 hover:border-yellow-400 transition-all duration-300 hover:shadow-2xl hover:shadow-yellow-500/20">
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative z-10 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-yellow-300 mb-2">Progress Rata-rata</h3>
                <p className="text-4xl font-bold text-yellow-400 animate-pulse">{stats.totalProgress}%</p>
              </div>
              <div className="text-4xl">📊</div>
            </div>
          </div>

          {/* E-books Tersedia */}
          <Link href={getEbooksLink()}>
            <div className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md p-6 rounded-2xl border border-purple-500/30 hover:border-purple-400 transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/20 cursor-pointer">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-purple-300 mb-2">E-books Tersedia</h3>
                  <p className="text-4xl font-bold text-purple-400 animate-pulse">{stats.totalEbooks}</p>
                </div>
                <div className="text-4xl">📖</div>
              </div>
            </div>
          </Link>
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-2 gap-8">
          
          {/* Left Column - Detail Kursus, Ancaman Cyber, Waktu Belajar, Galeri Infografis */}
          <div className="space-y-6">
            
            {/* Detail Kursus yang Diikuti */}
            <div className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md rounded-2xl border border-cyan-500/30 hover:border-cyan-400 transition-all duration-300 hover:shadow-2xl hover:shadow-cyan-500/20 p-6">
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10">
                <h3 className="text-xl font-bold text-cyan-400 mb-6 flex items-center">
                  <span className="mr-3 text-2xl">📚</span>
                  Detail Kursus yang Diikuti
                </h3>
                <div className="space-y-4 max-h-80 overflow-y-auto">
                  {courseDetails.map((course, index) => (
                    <div 
                      key={course.id} 
                      className="bg-gray-700/30 rounded-xl p-4 border border-gray-600/30 hover:border-cyan-400/50 transition-all duration-300"
                      style={{ animationDelay: `${index * 0.1}s` }}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h4 className="font-semibold text-white text-sm mb-1">{course.title}</h4>
                          <div className="flex items-center space-x-3 text-xs">
                            <span className="text-cyan-400">📂 {course.category}</span>
                            <span className="text-purple-400">⏱️ {course.estimatedTime}</span>
                          </div>
                        </div>
                        <div className={`px-2 py-1 text-xs font-semibold rounded-full border ${
                          course.status === 'completed' ? 'bg-green-500/20 text-green-400 border-green-500/30' :
                          course.status === 'in-progress' ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' :
                          'bg-gray-500/20 text-gray-400 border-gray-500/30'
                        }`}>
                          {course.status === 'completed' ? '✅ Selesai' :
                           course.status === 'in-progress' ? '📚 Berlangsung' : '⏳ Belum Mulai'}
                        </div>
                      </div>
                      <div className="w-full bg-gray-600/50 rounded-full h-2 mb-2">
                        <div 
                          className={`h-2 rounded-full transition-all duration-500 ${
                            course.status === 'completed' ? 'bg-gradient-to-r from-green-400 to-green-500' :
                            course.status === 'in-progress' ? 'bg-gradient-to-r from-yellow-400 to-yellow-500' :
                            'bg-gray-500/50'
                          }`}
                          style={{ width: `${course.progress}%` }}
                        ></div>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="text-xs text-gray-400">
                          Progress: {course.progress}%
                        </div>
                        {course.status === 'completed' && (
                          <button 
                            onClick={() => downloadCertificate(course.id, course.title)}
                            className="px-3 py-1 bg-gradient-to-r from-purple-500/20 to-violet-600/30 text-purple-400 text-xs font-semibold rounded-full border border-purple-500/30 hover:bg-purple-500/30 hover:text-white transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/20 flex items-center space-x-1"
                          >
                            <span>📜</span>
                            <span>Sertifikat</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Ancaman Cyber Terkini */}
            <div className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md rounded-2xl border border-red-500/30 hover:border-red-400 transition-all duration-300 hover:shadow-2xl hover:shadow-red-500/20 p-6">
              <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10">
                <h3 className="text-xl font-bold text-red-400 mb-4 flex items-center">
                  <span className="mr-3 text-2xl">🚨</span>
                  Ancaman Cyber Terkini
                </h3>
                <div className="text-red-300">
                  <p className="text-sm">Loading threat intelligence...</p>
                  <div className="mt-3 text-xs text-red-400 flex items-center">
                    <span className="w-2 h-2 bg-red-400 rounded-full animate-pulse mr-2"></span>
                    Update real-time dari Cyber Command
                  </div>
                </div>
              </div>
            </div>

            {/* Waktu Belajar */}
            <div className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md rounded-2xl border border-purple-500/30 hover:border-purple-400 transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/20 p-6">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10">
                <h3 className="text-xl font-bold text-purple-400 mb-4 flex items-center">
                  <span className="mr-3 text-2xl">🕐</span>
                  Waktu Belajar
                </h3>
                <div className="text-center">
                  <div className="text-4xl font-bold text-purple-400 mb-2 animate-pulse">
                    0<span className="text-lg font-normal">menit</span>
                  </div>
                  <p className="text-purple-300 text-sm mb-3">Rata-rata per hari</p>
                  <div className="text-xs text-purple-400 bg-purple-500/20 px-3 py-1 rounded-full border border-purple-500/30">
                    Target: 120 menit/hari
                  </div>
                </div>
              </div>
            </div>

            {/* Galeri Infografis */}
            <div className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md rounded-2xl border border-gray-600/30 hover:border-pink-400/50 transition-all duration-300 hover:shadow-2xl hover:shadow-pink-500/20 p-6">
              <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10">
                <h3 className="text-xl font-bold text-pink-400 mb-6 flex items-center">
                  <span className="text-2xl mr-3">🖼️</span>
                  Galeri Infografis Keamanan Siber
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {infographics.slice(0, 4).map((infographic, index) => (
                    <div 
                      key={infographic.id} 
                      className="group cursor-pointer"
                      style={{ animationDelay: `${index * 0.1}s` }}
                    >
                      <div className="bg-gradient-to-br from-gray-700/30 to-gray-800/30 p-4 rounded-xl border border-gray-600/30 hover:border-pink-400/50 hover:shadow-lg hover:shadow-pink-500/20 transition-all duration-300">
                        <div className="w-full h-32 bg-gradient-to-br from-gray-600/50 to-gray-700/50 rounded-lg mb-3 flex items-center justify-center group-hover:from-pink-500/20 group-hover:to-purple-500/20 transition-all duration-300">
                          <span className="text-4xl">📊</span>
                        </div>
                        <h4 className="font-semibold text-white text-sm mb-2 group-hover:text-pink-300 transition-colors">
                          {infographic.title}
                        </h4>
                        <p className="text-xs text-gray-300 mb-2 leading-relaxed">
                          {infographic.description}
                        </p>
                        <span className="text-xs bg-pink-500/20 text-pink-400 px-2 py-1 rounded-full border border-pink-500/30">
                          {infographic.category}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-6 text-center">
                  <Link href="/infographics">
                    <button className="bg-gradient-to-r from-pink-500 to-purple-500 text-white px-6 py-3 rounded-xl font-semibold hover:from-pink-600 hover:to-purple-600 transition-all duration-300 transform hover:scale-105 shadow-lg shadow-pink-500/30 border border-pink-400/30">
                      Lihat Semua Infografis
                    </button>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Tips Keamanan & Status Keaktifan */}
          <div className="space-y-6">
            
            {/* Tips Keamanan Hari Ini */}
            <div className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md rounded-2xl border border-blue-500/30 hover:border-blue-400 transition-all duration-300 hover:shadow-2xl hover:shadow-blue-500/20 p-6">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10">
                <h3 className="text-xl font-bold text-blue-400 mb-4 flex items-center">
                  <span className="mr-3 text-2xl">💡</span>
                  Tips Keamanan Hari Ini
                </h3>
                <div className="text-blue-300">
                  <p className="text-sm leading-relaxed">Loading tip...</p>
                  <div className="mt-3 text-xs text-blue-400 flex items-center">
                    <span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse mr-2"></span>
                    Tips diperbarui setiap hari • 1/9/2025
                  </div>
                </div>
              </div>
            </div>

            {/* Status Keaktifan */}
            <div className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md rounded-2xl border border-green-500/30 hover:border-green-400 transition-all duration-300 hover:shadow-2xl hover:shadow-green-500/20 p-6">
              <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10">
                <h3 className="text-xl font-bold text-green-400 mb-6 flex items-center">
                  <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse mr-3"></div>
                  <span className="mr-3 text-2xl">📊</span>
                  Status Keaktifan Pembelajaran
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-gray-700/30 rounded-xl border border-green-500/20">
                    <span className="text-green-300">Status:</span>
                    <span className="text-green-400 font-semibold flex items-center">
                      <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse mr-2"></span>
                      Sedang Aktif
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-700/30 rounded-xl border border-blue-500/20">
                    <span className="text-blue-300">Terakhir login:</span>
                    <span className="text-blue-400 font-semibold">1/9/2025</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-700/30 rounded-xl border border-purple-500/20">
                    <span className="text-purple-300">Rata-rata belajar:</span>
                    <span className="text-purple-400 font-semibold">0 menit/hari</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-700/30 rounded-xl border border-yellow-500/20">
                    <span className="text-yellow-300">Kursus aktif:</span>
                    <span className="text-yellow-400 font-semibold">1 dari 5</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
