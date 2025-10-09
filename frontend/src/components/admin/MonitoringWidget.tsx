// src/components/admin/MonitoringWidget.tsx
import React, { useState, useEffect } from 'react';
import { getValidToken } from '../../utils/tokenUtils';

interface MetricsData {
  activeUsers: number;
  todayRegistrations: number;
  todayEnrollments: number;
  avgResponseTime: number;
  systemHealth: 'healthy' | 'warning' | 'error';
  queueJobs: number;
  errorCount: number;
}

const MonitoringWidget: React.FC = () => {
  const [metrics, setMetrics] = useState<MetricsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        // Get token using the same utility as dashboard
        const token = getValidToken();
        
        if (!token) {
          console.error('No valid admin token found');
          setLoading(false);
          return;
        }

        console.log('Fetching monitoring metrics with token:', token.substring(0, 10) + '...');
        
        const response = await fetch('/api/admin/monitoring/summary', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        
        console.log('Monitoring API response status:', response.status);
        
        if (response.ok) {
          const data = await response.json();
          console.log('Monitoring data received:', data);
          setMetrics(data);
        } else {
          const errorText = await response.text();
          console.error('Failed to fetch metrics:', response.status, errorText);
        }
      } catch (error) {
        console.error('Failed to fetch metrics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMetrics();
    const interval = setInterval(fetchMetrics, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold mb-4 text-white flex items-center">
          <span className="mr-2">📊</span>
          System Monitoring
        </h3>
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400"></div>
          <span className="ml-3 text-gray-300">Loading metrics...</span>
        </div>
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold mb-4 text-white flex items-center">
          <span className="mr-2">📊</span>
          System Monitoring
        </h3>
        <div className="flex items-center justify-center h-32">
          <div className="text-center">
            <div className="text-red-400 text-2xl mb-2">⚠️</div>
            <div className="text-red-400 font-semibold">Failed to load metrics</div>
            <div className="text-gray-400 text-sm mt-1">Please check system connection</div>
          </div>
        </div>
      </div>
    );
  }

  const getHealthColor = (health: string) => {
    switch (health) {
      case 'healthy': return 'text-green-600 bg-green-100';
      case 'warning': return 'text-yellow-600 bg-yellow-100';
      case 'error': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getHealthCardStyle = (health: string) => {
    switch (health) {
      case 'healthy': return 'bg-gradient-to-br from-green-600 to-green-700 text-white';
      case 'warning': return 'bg-gradient-to-br from-yellow-600 to-yellow-700 text-white';
      case 'error': return 'bg-gradient-to-br from-red-600 to-red-700 text-white';
      default: return 'bg-gradient-to-br from-gray-600 to-gray-700 text-white';
    }
  };

  const getHealthIcon = (health: string) => {
    switch (health) {
      case 'healthy': return '✅';
      case 'warning': return '⚠️';
      case 'error': return '❌';
      default: return '❓';
    }
  };

  return (
    <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl shadow-lg p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-white flex items-center">
          <span className="mr-2">📊</span>
          System Monitoring
        </h3>
        <a 
          href="http://localhost:3002/login" 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-sm text-blue-400 hover:text-blue-300 transition-colors duration-200 flex items-center"
          title="Login: admin / Password: cyberaware2025"
        >
          <span className="mr-1">🔍</span>
          Full Dashboard →
        </a>
      </div>
      
      {/* Main Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-white">{metrics.activeUsers}</div>
          <div className="text-xs text-blue-100 flex items-center justify-center">
            <span className="mr-1">👥</span>
            Active Users
          </div>
        </div>
        <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-white">{metrics.todayRegistrations}</div>
          <div className="text-xs text-green-100 flex items-center justify-center">
            <span className="mr-1">📝</span>
            New Students
          </div>
        </div>
        <div className="bg-gradient-to-br from-purple-600 to-purple-700 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-white">{metrics.todayEnrollments}</div>
          <div className="text-xs text-purple-100 flex items-center justify-center">
            <span className="mr-1">📚</span>
            Enrollments
          </div>
        </div>
        <div className="bg-gradient-to-br from-orange-600 to-orange-700 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-white">{metrics.avgResponseTime}ms</div>
          <div className="text-xs text-orange-100 flex items-center justify-center">
            <span className="mr-1">⚡</span>
            Response Time
          </div>
        </div>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className={`p-4 rounded-lg ${getHealthCardStyle(metrics.systemHealth)}`}>
          <div className="flex items-center">
            <span className="text-2xl mr-3">{getHealthIcon(metrics.systemHealth)}</span>
            <div>
              <div className="font-bold text-sm">System Health</div>
              <div className="text-xs capitalize opacity-90">{metrics.systemHealth}</div>
            </div>
          </div>
        </div>

        <div className="p-4 rounded-lg bg-gradient-to-br from-indigo-600 to-indigo-700 text-white">
          <div className="flex items-center">
            <span className="text-2xl mr-3">📋</span>
            <div>
              <div className="font-bold text-sm">Queue Jobs</div>
              <div className="text-xs opacity-90">{metrics.queueJobs} pending</div>
            </div>
          </div>
        </div>

        <div className={`p-4 rounded-lg ${metrics.errorCount > 0 ? 'bg-gradient-to-br from-red-600 to-red-700 text-white' : 'bg-gradient-to-br from-emerald-600 to-emerald-700 text-white'}`}>
          <div className="flex items-center">
            <span className="text-2xl mr-3">{metrics.errorCount > 0 ? '⚠️' : '✅'}</span>
            <div>
              <div className="font-bold text-sm">System Errors</div>
              <div className="text-xs opacity-90">{metrics.errorCount} in last hour</div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="pt-4 border-t border-slate-700">
        <div className="flex justify-between items-center text-sm text-gray-400">
          <div className="flex items-center">
            <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
            <span>Last updated: {new Date().toLocaleTimeString()}</span>
          </div>
          <div className="flex space-x-4">
            <a 
              href="http://localhost:3002/login" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-blue-400 hover:text-blue-300 transition-colors duration-200 flex items-center"
              title="Admin login: admin / cyberaware2025"
            >
              <span className="mr-1">📊</span>
              Grafana
            </a>
            <a 
              href="http://localhost:9090" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-blue-400 hover:text-blue-300 transition-colors duration-200 flex items-center"
            >
              <span className="mr-1">🎯</span>
              Prometheus
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MonitoringWidget;