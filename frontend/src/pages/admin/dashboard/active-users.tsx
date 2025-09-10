// src/pages/admin/dashboard/active-users.tsx
import { useState, useEffect } from 'react';
import MainHeader from '../../../components/MainHeader';
import { useAuth } from '../../../contexts/AuthContext';
import { useRouter } from 'next/router';
import Link from 'next/link';

interface ActiveUser {
  id: number;
  name: string;
  rank: string;
  unit: string;
  currentSession: string;
  lastActivity: string;
  currentCourse?: string;
  sessionDuration: string;
  location: string;
  device: string;
  status: 'online' | 'away' | 'busy';
}

export default function AdminActiveUsersDetail() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  
  const [activeUsers, setActiveUsers] = useState<ActiveUser[]>([
    {
      id: 1,
      name: "Letnan Budi Santoso",
      rank: "Letnan",
      unit: "Skadron 11",
      currentSession: "Learning Module",
      lastActivity: "2 minutes ago",
      currentCourse: "Network Security Essentials",
      sessionDuration: "45 minutes",
      location: "Jakarta",
      device: "Desktop",
      status: "online"
    },
    {
      id: 2,
      name: "Mayor Ahmad Rahman",
      rank: "Mayor",
      unit: "Skadron 14",
      currentSession: "Assessment",
      lastActivity: "1 minute ago",
      currentCourse: "Digital Forensics Analysis",
      sessionDuration: "32 minutes",
      location: "Surabaya",
      device: "Laptop",
      status: "busy"
    },
    {
      id: 3,
      name: "Kapten Sari Dewi",
      rank: "Kapten",
      unit: "Skadron 12",
      currentSession: "Dashboard",
      lastActivity: "5 minutes ago",
      sessionDuration: "18 minutes",
      location: "Bandung",
      device: "Mobile",
      status: "away"
    },
    {
      id: 4,
      name: "Kolonel Hendra Kusuma",
      rank: "Kolonel",
      unit: "Komando",
      currentSession: "Admin Panel",
      lastActivity: "30 seconds ago",
      sessionDuration: "2 hours 15 minutes",
      location: "Jakarta",
      device: "Desktop",
      status: "online"
    },
    {
      id: 5,
      name: "Letda Eko Prasetyo",
      rank: "Letda",
      unit: "Skadron 15",
      currentSession: "Learning Module",
      lastActivity: "3 minutes ago",
      currentCourse: "Cyber Security Fundamentals",
      sessionDuration: "28 minutes",
      location: "Yogyakarta",
      device: "Tablet",
      status: "online"
    }
  ]);

  const [stats, setStats] = useState({
    totalActive: 89,
    onlineNow: 67,
    awayUsers: 15,
    busyUsers: 7,
    avgSessionTime: "42 minutes",
    peakHours: "09:00 - 11:00"
  });

  // Redirect if not admin
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      router.push('/dashboard');
    }
  }, [isAuthenticated, user, router]);

  if (!isAuthenticated || user?.role !== 'admin') {
    return null;
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'away': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'busy': return 'bg-red-500/20 text-red-400 border-red-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online': return '🟢';
      case 'away': return '🟡';
      case 'busy': return '🔴';
      default: return '⚫';
    }
  };

  return (
    <>
      <MainHeader />
      
      <section className="relative min-h-screen bg-gradient-to-br from-slate-900 via-amber-900 to-slate-800 text-white overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-4 h-4 bg-amber-400 rounded-full animate-ping opacity-70"></div>
          <div className="absolute top-40 right-32 w-6 h-6 bg-yellow-400 rounded-full animate-pulse opacity-50"></div>
          <div className="absolute bottom-40 left-16 w-3 h-3 bg-orange-400 rounded-full animate-bounce opacity-60"></div>
        </div>
        
        <div className="container mx-auto px-6 pt-32 pb-16 relative z-10">
          {/* Header */}
          <div className="mb-12">
            <div className="flex items-center justify-between mb-8">
              <div>
                <Link href="/admin/dashboard" className="inline-flex items-center text-amber-400 hover:text-amber-300 transition-colors mb-4">
                  <span className="mr-2">←</span>
                  Back to Dashboard
                </Link>
                <h1 className="text-5xl font-black bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400 bg-clip-text text-transparent">
                  Active Users Monitor
                </h1>
                <p className="text-xl text-amber-300 mt-2">Real-time User Activity & Session Management</p>
              </div>
              <div className="text-right">
                <div className="text-6xl font-black text-amber-400">{stats.totalActive}</div>
                <div className="text-amber-300">Active Users</div>
                <div className="flex items-center justify-end mt-2">
                  <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse mr-2"></div>
                  <span className="text-green-400 text-sm">Live Monitoring</span>
                </div>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid md:grid-cols-4 gap-6 mb-8">
              <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/30 backdrop-blur-xl rounded-2xl p-6 border border-green-500/30">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-green-300">Online Now</h3>
                    <p className="text-3xl font-black text-white">{stats.onlineNow}</p>
                  </div>
                  <div className="w-12 h-12 bg-green-500/30 rounded-xl flex items-center justify-center">
                    <span className="text-2xl">🟢</span>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-yellow-500/20 to-amber-600/30 backdrop-blur-xl rounded-2xl p-6 border border-yellow-500/30">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-yellow-300">Away</h3>
                    <p className="text-3xl font-black text-white">{stats.awayUsers}</p>
                  </div>
                  <div className="w-12 h-12 bg-yellow-500/30 rounded-xl flex items-center justify-center">
                    <span className="text-2xl">🟡</span>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-red-500/20 to-red-600/30 backdrop-blur-xl rounded-2xl p-6 border border-red-500/30">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-red-300">Busy</h3>
                    <p className="text-3xl font-black text-white">{stats.busyUsers}</p>
                  </div>
                  <div className="w-12 h-12 bg-red-500/30 rounded-xl flex items-center justify-center">
                    <span className="text-2xl">🔴</span>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-blue-500/20 to-cyan-600/30 backdrop-blur-xl rounded-2xl p-6 border border-blue-500/30">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-blue-300">Avg Session</h3>
                    <p className="text-xl font-black text-white">{stats.avgSessionTime}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-500/30 rounded-xl flex items-center justify-center">
                    <span className="text-2xl">⏱️</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Real-time Activity Monitor */}
          <div className="grid lg:grid-cols-3 gap-6 mb-8">
            {/* Live Activity Feed */}
            <div className="lg:col-span-2 bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-xl rounded-2xl border border-gray-600/30">
              <div className="p-6 border-b border-gray-600/30">
                <h2 className="text-2xl font-bold text-white flex items-center">
                  <span className="mr-3 text-3xl">⚡</span>
                  Live Activity Feed
                  <div className="ml-4 flex items-center">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse mr-2"></div>
                    <span className="text-green-400 text-sm">Real-time</span>
                  </div>
                </h2>
              </div>

              <div className="p-6">
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {activeUsers.map((user, index) => (
                    <div key={user.id} className="flex items-center p-4 bg-gray-700/30 rounded-xl border border-gray-600/30 hover:border-amber-400/50 transition-colors" style={{ animationDelay: `${index * 0.1}s` }}>
                      <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center mr-4">
                        <span className="text-white font-bold">{user.name.split(' ')[0][0]}{user.name.split(' ')[1][0]}</span>
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-1">
                          <span className="text-white font-semibold">{user.name}</span>
                          <span className="text-amber-400 text-sm">({user.rank})</span>
                          <span className={`px-2 py-1 text-xs font-semibold rounded-full border ${getStatusColor(user.status)}`}>
                            {getStatusIcon(user.status)} {user.status.toUpperCase()}
                          </span>
                        </div>
                        <div className="text-gray-300 text-sm">
                          {user.currentCourse ? `📚 ${user.currentCourse}` : `🖥️ ${user.currentSession}`}
                        </div>
                        <div className="text-gray-400 text-xs">
                          {user.unit} • {user.location} • {user.device} • {user.sessionDuration}
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <div className="text-gray-400 text-xs">{user.lastActivity}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Session Statistics */}
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-blue-500/20 to-cyan-600/30 backdrop-blur-xl rounded-2xl p-6 border border-blue-500/30">
                <h3 className="text-xl font-bold text-blue-300 mb-4 flex items-center">
                  <span className="mr-3 text-2xl">📊</span>
                  Session Analytics
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-blue-900/20 rounded-lg">
                    <span className="text-blue-200">Peak Hours</span>
                    <span className="text-blue-400 font-bold">{stats.peakHours}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-blue-900/20 rounded-lg">
                    <span className="text-blue-200">Avg Session</span>
                    <span className="text-blue-400 font-bold">{stats.avgSessionTime}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-blue-900/20 rounded-lg">
                    <span className="text-blue-200">Total Active</span>
                    <span className="text-blue-400 font-bold">{stats.totalActive}</span>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-purple-500/20 to-violet-600/30 backdrop-blur-xl rounded-2xl p-6 border border-purple-500/30">
                <h3 className="text-xl font-bold text-purple-300 mb-4 flex items-center">
                  <span className="mr-3 text-2xl">🌍</span>
                  Location Distribution
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-purple-200">Jakarta</span>
                    <div className="flex items-center">
                      <div className="w-20 bg-purple-900/50 rounded-full h-2 mr-2">
                        <div className="bg-gradient-to-r from-purple-400 to-violet-500 h-2 rounded-full" style={{ width: '60%' }}></div>
                      </div>
                      <span className="text-purple-400 text-sm">35</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-purple-200">Surabaya</span>
                    <div className="flex items-center">
                      <div className="w-20 bg-purple-900/50 rounded-full h-2 mr-2">
                        <div className="bg-gradient-to-r from-purple-400 to-violet-500 h-2 rounded-full" style={{ width: '40%' }}></div>
                      </div>
                      <span className="text-purple-400 text-sm">22</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-purple-200">Bandung</span>
                    <div className="flex items-center">
                      <div className="w-20 bg-purple-900/50 rounded-full h-2 mr-2">
                        <div className="bg-gradient-to-r from-purple-400 to-violet-500 h-2 rounded-full" style={{ width: '30%' }}></div>
                      </div>
                      <span className="text-purple-400 text-sm">18</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-purple-200">Others</span>
                    <div className="flex items-center">
                      <div className="w-20 bg-purple-900/50 rounded-full h-2 mr-2">
                        <div className="bg-gradient-to-r from-purple-400 to-violet-500 h-2 rounded-full" style={{ width: '20%' }}></div>
                      </div>
                      <span className="text-purple-400 text-sm">14</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
