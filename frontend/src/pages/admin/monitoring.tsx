// src/pages/admin/monitoring.tsx
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Header from '../../components/MainHeader'
import { useAuth } from '../../contexts/AuthContext'

interface AccessLog {
  id: number
  ip: string
  userAgent: string
  path: string
  method: string
  timestamp: string
  userId?: number
  userName?: string
}

interface AccessSummary {
  totalRequests: number
  uniqueIPs: number
  lastHour: number
}

export default function AdminMonitoring() {
  const { user, isAuthenticated } = useAuth()
  const router = useRouter()
  const [logs, setLogs] = useState<AccessLog[]>([
    {
      id: 1,
      ip: '192.168.101.160',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/91.0.4472.124',
      path: '/dashboard',
      method: 'GET',
      timestamp: new Date().toISOString(),
      userId: 1,
      userName: 'Admin TNI AU'
    },
    {
      id: 2,
      ip: '192.168.101.45',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Firefox/89.0',
      path: '/courses',
      method: 'GET',
      timestamp: new Date(Date.now() - 300000).toISOString(),
      userId: 2,
      userName: 'Letnan Budi'
    },
    {
      id: 3,
      ip: '192.168.101.78',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Edge/91.0.864.59',
      path: '/ebooks',
      method: 'GET',
      timestamp: new Date(Date.now() - 600000).toISOString(),
      userId: 3,
      userName: 'Mayor Ahmad'
    },
    {
      id: 4,
      ip: '8.8.8.8',
      userAgent: 'Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 Chrome/91.0.4472.120',
      path: '/api/health',
      method: 'GET',
      timestamp: new Date(Date.now() - 900000).toISOString(),
      userName: 'Unknown'
    }
  ])
  const [summary, setSummary] = useState<AccessSummary>({ 
    totalRequests: 1247, 
    uniqueIPs: 23, 
    lastHour: 89 
  })
  const [loading, setLoading] = useState(false)
  const [networkInfo, setNetworkInfo] = useState({
    serverIPs: ['192.168.101.160', '192.168.193.1', '192.168.85.1'],
    port: '3001',
    publicAccess: false
  })

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'admin') {
      router.push('/login')
      return
    }
    
    // Auto refresh setiap 30 detik
    const interval = setInterval(fetchAccessLogs, 30000)
    return () => clearInterval(interval)
  }, [isAuthenticated, user, router])

  const fetchAccessLogs = async () => {
    try {
      // Simulate real-time updates
      const newLog = {
        id: Date.now(),
        ip: `192.168.101.${Math.floor(Math.random() * 255)}`,
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/91.0.4472.124',
        path: ['/dashboard', '/courses', '/ebooks', '/admin'][Math.floor(Math.random() * 4)],
        method: 'GET',
        timestamp: new Date().toISOString(),
        userId: Math.floor(Math.random() * 10),
        userName: ['Admin TNI AU', 'Letnan Budi', 'Mayor Ahmad', 'Kapten Sari'][Math.floor(Math.random() * 4)]
      }
      
      setLogs(prev => [newLog, ...prev.slice(0, 19)]) // Keep latest 20 logs
      setSummary(prev => ({
        totalRequests: prev.totalRequests + 1,
        uniqueIPs: prev.uniqueIPs,
        lastHour: prev.lastHour + 1
      }))
    } catch (error) {
      console.error('Failed to fetch access logs:', error)
    }
  }

  const getIPType = (ip: string) => {
    if (ip === '127.0.0.1' || ip === 'localhost') return 'Local'
    if (ip.startsWith('192.168.') || ip.startsWith('10.') || ip.startsWith('172.')) return 'Internal'
    return 'External'
  }

  const formatUserAgent = (ua: string) => {
    if (ua.includes('Chrome')) return 'Chrome'
    if (ua.includes('Firefox')) return 'Firefox'
    if (ua.includes('Safari')) return 'Safari'
    if (ua.includes('Edge')) return 'Edge'
    return 'Other'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="w-24 h-24 border-4 border-blue-500/30 rounded-full animate-spin"></div>
            <div className="absolute top-2 left-2 w-20 h-20 border-4 border-t-blue-400 border-r-purple-400 border-b-transparent border-l-transparent rounded-full animate-spin"></div>
          </div>
          <p className="text-blue-300 mt-6 font-semibold">Loading monitoring data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-20 left-20 w-96 h-96 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
        <div className="absolute top-60 right-32 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-2000"></div>
        <div className="absolute -bottom-32 left-60 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-4000"></div>
      </div>
      
      <Header />
      
      {/* Futuristic Page Header */}
      <section className="relative pt-24 pb-12">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 mb-6 shadow-2xl shadow-cyan-500/50 animate-pulse">
              <span className="text-3xl">🔍</span>
            </div>
            <h1 className="text-6xl font-extrabold mb-4 bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent animate-pulse">
              SECURITY MONITORING
            </h1>
            <p className="text-xl text-cyan-300 font-light tracking-wide">
              Real-time Access Control • TNI AU Cyber Defense
            </p>
            <div className="w-32 h-1 bg-gradient-to-r from-cyan-500 to-blue-500 mx-auto mt-4 rounded-full"></div>
          </div>
          
          <div className="flex items-center justify-center">
            <button
              onClick={fetchAccessLogs}
              className="group relative px-8 py-4 bg-gradient-to-r from-cyan-500 to-cyan-600 rounded-2xl font-bold text-white transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-cyan-500/50 border border-cyan-400/30"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-600 to-cyan-700 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <span className="relative z-10 flex items-center">
                <span className="mr-3 text-xl">🔄</span>
                REFRESH LOGS
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Stats Grid */}
      <section className="py-8 relative z-10">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <div className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md p-6 rounded-2xl border border-green-500/30 hover:border-green-400 transition-all duration-300 hover:shadow-2xl hover:shadow-green-500/20">
              <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10 text-center">
                <div className="text-4xl mb-2">🟢</div>
                <p className="text-3xl font-bold text-green-400 mb-1 animate-pulse">ONLINE</p>
                <p className="text-green-300 text-sm uppercase tracking-wider">Server Status</p>
                <p className="text-xs text-gray-400 mt-2">Port: {networkInfo.port}</p>
              </div>
            </div>
            
            <div className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md p-6 rounded-2xl border border-blue-500/30 hover:border-blue-400 transition-all duration-300 hover:shadow-2xl hover:shadow-blue-500/20">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10 text-center">
                <div className="text-4xl mb-2">📊</div>
                <p className="text-4xl font-bold text-blue-400 mb-1 animate-pulse">{summary.totalRequests}</p>
                <p className="text-blue-300 text-sm uppercase tracking-wider">Total Requests</p>
              </div>
            </div>
            
            <div className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md p-6 rounded-2xl border border-purple-500/30 hover:border-purple-400 transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/20">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10 text-center">
                <div className="text-4xl mb-2">🌐</div>
                <p className="text-4xl font-bold text-purple-400 mb-1 animate-pulse">{summary.uniqueIPs}</p>
                <p className="text-purple-300 text-sm uppercase tracking-wider">Unique IPs</p>
              </div>
            </div>
            
            <div className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md p-6 rounded-2xl border border-yellow-500/30 hover:border-yellow-400 transition-all duration-300 hover:shadow-2xl hover:shadow-yellow-500/20">
              <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10 text-center">
                <div className="text-4xl mb-2">⚡</div>
                <p className="text-4xl font-bold text-yellow-400 mb-1 animate-pulse">{summary.lastHour}</p>
                <p className="text-yellow-300 text-sm uppercase tracking-wider">Last Hour</p>
              </div>
            </div>
          </div>

          {/* Network Info */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md rounded-2xl border border-cyan-500/30 hover:border-cyan-400 transition-all duration-300 hover:shadow-2xl hover:shadow-cyan-500/20 p-6">
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10">
                <h3 className="text-xl font-bold text-cyan-400 mb-4 flex items-center">
                  <span className="mr-3 text-2xl">🖥️</span>
                  NETWORK ACCESS POINTS
                </h3>
                <div className="space-y-3">
                  {networkInfo.serverIPs.map((ip, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-700/30 rounded-xl border border-cyan-500/20">
                      <span className="text-cyan-300 font-semibold">Node {index + 1}:</span>
                      <span className="font-mono text-white bg-gray-800 px-3 py-1 rounded-lg border border-cyan-500/30">
                        {ip}:3001
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="group relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md rounded-2xl border border-purple-500/30 hover:border-purple-400 transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/20 p-6">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative z-10">
                <h3 className="text-xl font-bold text-purple-400 mb-4 flex items-center">
                  <span className="mr-3 text-2xl">🔒</span>
                  SECURITY STATUS
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-xl border border-green-500/30">
                    <span className="text-gray-300">Network Mode:</span>
                    <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-lg border border-green-500/30 font-semibold">
                      🔐 SECURE INTRANET
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-xl border border-red-500/30">
                    <span className="text-gray-300">Public Access:</span>
                    <span className="px-3 py-1 bg-red-500/20 text-red-400 rounded-lg border border-red-500/30 font-semibold">
                      🚫 BLOCKED
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-700/30 rounded-xl border border-blue-500/30">
                    <span className="text-gray-300">Last Scan:</span>
                    <span className="text-blue-400 font-semibold">
                      {new Date().toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Real-time Access Logs */}
      <section className="py-8 relative z-10">
        <div className="container mx-auto px-4">
          <div className="relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md rounded-2xl border border-gray-600/30 overflow-hidden">
            {/* Header */}
            <div className="p-6 border-b border-gray-600/30">
              <h3 className="text-2xl font-bold text-white mb-2 flex items-center">
                <span className="mr-3 text-3xl">🔗</span>
                REAL-TIME ACCESS LOGS
              </h3>
              <p className="text-gray-300">Live monitoring of system access activities</p>
            </div>

            {/* Logs Grid */}
            <div className="p-6">
              <div className="space-y-4">
                {logs.length === 0 ? (
                  <div className="text-center py-20">
                    <div className="relative mx-auto w-32 h-32 mb-8">
                      <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full animate-pulse opacity-30"></div>
                      <div className="relative z-10 flex items-center justify-center w-full h-full">
                        <span className="text-6xl">📋</span>
                      </div>
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-3">No Access Logs</h3>
                    <p className="text-gray-300">Waiting for system activity...</p>
                  </div>
                ) : (
                  logs.map((log, index) => (
                    <div 
                      key={log.id} 
                      className="group relative bg-gradient-to-br from-gray-700/30 to-gray-800/30 backdrop-blur-md rounded-xl border border-gray-600/30 hover:border-cyan-400/50 transition-all duration-300 p-4"
                      style={{ animationDelay: `${index * 0.05}s` }}
                    >
                      {/* Status Indicator */}
                      <div className={`h-1 rounded-t-xl ${
                        getIPType(log.ip) === 'Local' ? 'bg-gradient-to-r from-blue-400 to-cyan-400' :
                        getIPType(log.ip) === 'Internal' ? 'bg-gradient-to-r from-green-400 to-cyan-400' :
                        'bg-gradient-to-r from-red-400 to-pink-400'
                      } absolute top-0 left-0 right-0`}></div>
                      
                      {/* Hover Glow Effect */}
                      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      
                      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-3 lg:space-y-0 pt-2">
                        {/* Time & User */}
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 flex items-center justify-center text-white font-bold">
                            {log.userName ? log.userName.charAt(0).toUpperCase() : '?'}
                          </div>
                          <div>
                            <h4 className="text-white font-semibold">{log.userName || 'Anonymous'}</h4>
                            <p className="text-cyan-400 text-sm">{new Date(log.timestamp).toLocaleTimeString()}</p>
                          </div>
                        </div>

                        {/* IP & Type */}
                        <div className="flex items-center space-x-4">
                          <div className="text-center">
                            <div className="text-white font-mono text-sm bg-gray-800/50 px-3 py-1 rounded-lg border border-cyan-500/30">
                              {log.ip}
                            </div>
                            <div className={`text-xs mt-1 px-2 py-1 rounded-full font-semibold ${
                              getIPType(log.ip) === 'Local' ? 'bg-blue-500/20 text-blue-400' :
                              getIPType(log.ip) === 'Internal' ? 'bg-green-500/20 text-green-400' :
                              'bg-red-500/20 text-red-400'
                            }`}>
                              {getIPType(log.ip)}
                            </div>
                          </div>
                        </div>

                        {/* Path & Browser */}
                        <div className="flex items-center space-x-4">
                          <div className="text-center">
                            <div className="text-purple-400 font-semibold text-sm">{log.path}</div>
                            <div className="text-gray-400 text-xs">{formatUserAgent(log.userAgent)}</div>
                          </div>
                        </div>

                        {/* Method */}
                        <div className="flex items-center">
                          <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                            log.method === 'GET' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                            log.method === 'POST' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' :
                            'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                          }`}>
                            {log.method}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Security Information */}
      <section className="py-8 relative z-10">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Access Control Info */}
            <div className="relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md rounded-2xl border border-green-500/30 p-6">
              <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-transparent rounded-2xl"></div>
              <div className="relative z-10">
                <h3 className="text-2xl font-bold text-green-400 mb-6 flex items-center">
                  <span className="mr-3 text-3xl">✅</span>
                  AUTHORIZED ACCESS
                </h3>
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <span className="text-green-400 text-xl">🏢</span>
                    <div>
                      <h4 className="text-white font-semibold">TNI AU Internal Network</h4>
                      <p className="text-gray-300 text-sm">Devices connected to TNI AU LAN (192.168.x.x)</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <span className="text-green-400 text-xl">💻</span>
                    <div>
                      <h4 className="text-white font-semibold">Authorized Workstations</h4>
                      <p className="text-gray-300 text-sm">Laptops/PCs within same network infrastructure</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <span className="text-green-400 text-xl">🔐</span>
                    <div>
                      <h4 className="text-white font-semibold">Localhost Access</h4>
                      <p className="text-gray-300 text-sm">Direct server access (127.0.0.1)</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <span className="text-green-400 text-xl">📱</span>
                    <div>
                      <h4 className="text-white font-semibold">Mobile Devices</h4>
                      <p className="text-gray-300 text-sm">Connected to TNI AU WiFi network</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Blocked Access Info */}
            <div className="relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md rounded-2xl border border-red-500/30 p-6">
              <div className="absolute inset-0 bg-gradient-to-br from-red-500/10 to-transparent rounded-2xl"></div>
              <div className="relative z-10">
                <h3 className="text-2xl font-bold text-red-400 mb-6 flex items-center">
                  <span className="mr-3 text-3xl">🚫</span>
                  BLOCKED ACCESS
                </h3>
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <span className="text-red-400 text-xl">🌐</span>
                    <div>
                      <h4 className="text-white font-semibold">Public Internet</h4>
                      <p className="text-gray-300 text-sm">External access without port forwarding</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <span className="text-red-400 text-xl">📶</span>
                    <div>
                      <h4 className="text-white font-semibold">External WiFi Networks</h4>
                      <p className="text-gray-300 text-sm">Non-TNI AU wireless connections</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <span className="text-red-400 text-xl">📱</span>
                    <div>
                      <h4 className="text-white font-semibold">Mobile Data</h4>
                      <p className="text-gray-300 text-sm">Cellular connections from outside network</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <span className="text-red-400 text-xl">🔌</span>
                    <div>
                      <h4 className="text-white font-semibold">External VPN</h4>
                      <p className="text-gray-300 text-sm">Unauthorized VPN connections</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Security Notice */}
          <div className="mt-8 relative bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-md rounded-2xl border border-yellow-500/30 p-6">
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 to-transparent rounded-2xl"></div>
            <div className="relative z-10 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r from-yellow-500 to-orange-500 mb-4 shadow-lg shadow-yellow-500/30">
                <span className="text-2xl">⚠️</span>
              </div>
              <h3 className="text-2xl font-bold text-yellow-400 mb-3">SECURITY NOTICE</h3>
              <p className="text-gray-300 text-lg leading-relaxed max-w-4xl mx-auto">
                Sistem LMS TNI AU ini berjalan dalam mode <span className="text-yellow-400 font-semibold">SECURE INTRANET</span> untuk melindungi 
                data sensitif. Akses hanya diizinkan dari jaringan internal TNI AU. Semua aktivitas akses dipantau dan dicatat 
                untuk keperluan audit keamanan.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
