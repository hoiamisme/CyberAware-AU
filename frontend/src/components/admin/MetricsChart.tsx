// src/components/admin/MetricsChart.tsx
import React, { useState, useEffect } from 'react';

interface ChartData {
  timestamp: string;
  responseTime: number;
  activeUsers: number;
  errors: number;
}

const MetricsChart: React.FC = () => {
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [maxPoints] = useState(20); // Keep last 20 data points

  useEffect(() => {
    // Mock real-time data - dalam production, ini akan datang dari API
    const interval = setInterval(() => {
      const now = new Date().toLocaleTimeString();
      const newDataPoint: ChartData = {
        timestamp: now,
        responseTime: Math.floor(Math.random() * 200) + 50,
        activeUsers: Math.floor(Math.random() * 10) + 1,
        errors: Math.random() > 0.9 ? Math.floor(Math.random() * 3) : 0,
      };

      setChartData(prev => {
        const updated = [...prev, newDataPoint];
        return updated.length > maxPoints ? updated.slice(-maxPoints) : updated;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [maxPoints]);

  const maxResponseTime = Math.max(...chartData.map(d => d.responseTime), 100);
  const maxUsers = Math.max(...chartData.map(d => d.activeUsers), 5);

  return (
    <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl shadow-lg p-6 mt-6">
      <h4 className="text-lg font-bold text-white mb-4 flex items-center">
        <span className="mr-2">�</span>
        Learning Activity Monitor
      </h4>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Platform Response Chart */}
        <div className="bg-slate-700 rounded-lg p-4">
          <h5 className="text-white font-semibold mb-3 flex items-center">
            <span className="w-3 h-3 bg-blue-400 rounded-full mr-2"></span>
            Platform Speed (ms)
          </h5>
          <div className="h-32 flex items-end space-x-1">
            {chartData.map((data, index) => (
              <div
                key={index}
                className="bg-gradient-to-t from-blue-600 to-blue-400 rounded-t flex-1 transition-all duration-500"
                style={{ 
                  height: `${(data.responseTime / maxResponseTime) * 100}%`,
                  minHeight: '4px'
                }}
                title={`${data.timestamp}: ${data.responseTime}ms`}
              />
            ))}
          </div>
          <div className="text-xs text-gray-400 mt-2 flex justify-between">
            <span>0ms</span>
            <span>{maxResponseTime}ms</span>
          </div>
        </div>

        {/* Students Online Chart */}
        <div className="bg-slate-700 rounded-lg p-4">
          <h5 className="text-white font-semibold mb-3 flex items-center">
            <span className="w-3 h-3 bg-green-400 rounded-full mr-2"></span>
            Students Online
          </h5>
          <div className="h-32 flex items-end space-x-1">
            {chartData.map((data, index) => (
              <div
                key={index}
                className="bg-gradient-to-t from-green-600 to-green-400 rounded-t flex-1 transition-all duration-500"
                style={{ 
                  height: `${(data.activeUsers / maxUsers) * 100}%`,
                  minHeight: '4px'
                }}
                title={`${data.timestamp}: ${data.activeUsers} students online`}
              />
            ))}
          </div>
          <div className="text-xs text-gray-400 mt-2 flex justify-between">
            <span>0</span>
            <span>{maxUsers} students</span>
          </div>
        </div>
      </div>

      {/* Error Timeline */}
      {chartData.some(d => d.errors > 0) && (
        <div className="mt-4 bg-slate-700 rounded-lg p-4">
          <h5 className="text-white font-semibold mb-3 flex items-center">
            <span className="w-3 h-3 bg-red-400 rounded-full mr-2"></span>
            System Issues
          </h5>
          <div className="flex space-x-1">
            {chartData.map((data, index) => (
              <div
                key={index}
                className={`h-2 flex-1 rounded transition-all duration-300 ${
                  data.errors > 0 
                    ? 'bg-red-500' 
                    : 'bg-slate-600'
                }`}
                title={data.errors > 0 ? `${data.timestamp}: ${data.errors} errors` : `${data.timestamp}: No errors`}
              />
            ))}
          </div>
        </div>
      )}

      <div className="mt-4 text-xs text-gray-400 text-center">
        <span className="inline-flex items-center">
          <span className="w-2 h-2 bg-blue-400 rounded-full mr-1 animate-pulse"></span>
          Live learning activity • Updates every 5 seconds
        </span>
      </div>
    </div>
  );
};

export default MetricsChart;