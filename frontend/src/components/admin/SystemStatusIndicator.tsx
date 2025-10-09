// src/components/admin/SystemStatusIndicator.tsx
import React, { useState, useEffect } from 'react';

interface SystemServices {
  database: { status: 'online' | 'offline' | 'degraded'; responseTime: number; };
  redis: { status: 'online' | 'offline' | 'degraded'; connections: number; };
  queue: { status: 'online' | 'offline' | 'degraded'; jobs: number; };
  monitoring: { status: 'online' | 'offline' | 'degraded'; lastUpdate: Date; };
}

const SystemStatusIndicator: React.FC = () => {
  const [services, setServices] = useState<SystemServices>({
    database: { status: 'online', responseTime: 12 },
    redis: { status: 'online', connections: 5 },
    queue: { status: 'online', jobs: 0 },
    monitoring: { status: 'online', lastUpdate: new Date() },
  });

  const [uptime, setUptime] = useState(0);

  useEffect(() => {
    // Mock service status checks
    const checkServices = () => {
      setServices(prev => ({
        database: {
          status: Math.random() > 0.95 ? 'degraded' : 'online',
          responseTime: Math.floor(Math.random() * 50) + 8,
        },
        redis: {
          status: Math.random() > 0.98 ? 'degraded' : 'online',
          connections: Math.floor(Math.random() * 10) + 3,
        },
        queue: {
          status: 'online',
          jobs: Math.floor(Math.random() * 5),
        },
        monitoring: {
          status: 'online',
          lastUpdate: new Date(),
        },
      }));
    };

    // Update uptime
    const updateUptime = () => {
      setUptime(prev => prev + 1);
    };

    checkServices();
    const servicesInterval = setInterval(checkServices, 10000); // Check every 10 seconds
    const uptimeInterval = setInterval(updateUptime, 1000); // Update every second

    return () => {
      clearInterval(servicesInterval);
      clearInterval(uptimeInterval);
    };
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'degraded': return 'bg-yellow-500';
      case 'offline': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'online': return 'Online';
      case 'degraded': return 'Degraded';
      case 'offline': return 'Offline';
      default: return 'Unknown';
    }
  };

  const formatUptime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const overallStatus = Object.values(services).every(s => s.status === 'online') ? 'online' : 
                       Object.values(services).some(s => s.status === 'offline') ? 'critical' : 'warning';

  return (
    <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h4 className="text-lg font-bold text-white flex items-center">
          <span className="mr-2">🔧</span>
          System Status
        </h4>
        <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
          overallStatus === 'online' ? 'bg-green-100 text-green-800' :
          overallStatus === 'warning' ? 'bg-yellow-100 text-yellow-800' :
          'bg-red-100 text-red-800'
        }`}>
          {overallStatus === 'online' ? '✅ All Systems Operational' :
           overallStatus === 'warning' ? '⚠️ Some Issues Detected' :
           '❌ Critical Issues'}
        </div>
      </div>

      {/* System Uptime */}
      <div className="mb-6 p-4 bg-slate-700 rounded-lg">
        <div className="flex items-center justify-between">
          <span className="text-slate-300">System Uptime</span>
          <span className="text-white font-mono text-lg">{formatUptime(uptime)}</span>
        </div>
        <div className="mt-2 bg-slate-600 rounded-full h-2">
          <div className="bg-gradient-to-r from-green-500 to-emerald-400 rounded-full h-2 w-full"></div>
        </div>
      </div>

      {/* Services Status */}
      <div className="space-y-3">
        <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
          <div className="flex items-center">
            <div className={`w-3 h-3 rounded-full mr-3 ${getStatusColor(services.database.status)} shadow-lg`}></div>
            <span className="text-white font-medium">Database</span>
          </div>
          <div className="text-right">
            <div className="text-slate-300 text-sm">{getStatusText(services.database.status)}</div>
            <div className="text-xs text-slate-400">{services.database.responseTime}ms</div>
          </div>
        </div>

        <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
          <div className="flex items-center">
            <div className={`w-3 h-3 rounded-full mr-3 ${getStatusColor(services.redis.status)} shadow-lg`}></div>
            <span className="text-white font-medium">Redis Cache</span>
          </div>
          <div className="text-right">
            <div className="text-slate-300 text-sm">{getStatusText(services.redis.status)}</div>
            <div className="text-xs text-slate-400">{services.redis.connections} connections</div>
          </div>
        </div>

        <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
          <div className="flex items-center">
            <div className={`w-3 h-3 rounded-full mr-3 ${getStatusColor(services.queue.status)} shadow-lg`}></div>
            <span className="text-white font-medium">Job Queue</span>
          </div>
          <div className="text-right">
            <div className="text-slate-300 text-sm">{getStatusText(services.queue.status)}</div>
            <div className="text-xs text-slate-400">{services.queue.jobs} jobs</div>
          </div>
        </div>

        <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
          <div className="flex items-center">
            <div className={`w-3 h-3 rounded-full mr-3 ${getStatusColor(services.monitoring.status)} shadow-lg`}></div>
            <span className="text-white font-medium">Monitoring</span>
          </div>
          <div className="text-right">
            <div className="text-slate-300 text-sm">{getStatusText(services.monitoring.status)}</div>
            <div className="text-xs text-slate-400">
              {services.monitoring.lastUpdate.toLocaleTimeString()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemStatusIndicator;