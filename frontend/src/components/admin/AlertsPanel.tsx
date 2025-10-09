// src/components/admin/AlertsPanel.tsx
import React, { useState, useEffect } from 'react';

interface Alert {
  id: string;
  type: 'info' | 'warning' | 'error' | 'success';
  title: string;
  message: string;
  timestamp: Date;
  dismissed: boolean;
}

const AlertsPanel: React.FC = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [showDismissed, setShowDismissed] = useState(false);

  useEffect(() => {
    // Simulate alert generation
    const generateAlert = () => {
      const messages = [
        { type: 'info' as const, title: 'System Update', message: 'New monitoring features are now available' },
        { type: 'success' as const, title: 'Backup Completed', message: 'Daily system backup completed successfully' },
        { type: 'warning' as const, title: 'High Memory Usage', message: 'Memory usage is approaching 85% threshold' },
        { type: 'error' as const, title: 'Service Degraded', message: 'Database response time is above normal' },
        { type: 'info' as const, title: 'New User Registration', message: 'User enrollment increased by 15% today' },
        { type: 'success' as const, title: 'Security Scan', message: 'Weekly security scan completed - no threats detected' },
      ];

      const randomMessage = messages[Math.floor(Math.random() * messages.length)];
      
      const newAlert: Alert = {
        id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        type: randomMessage.type,
        title: randomMessage.title,
        message: randomMessage.message,
        timestamp: new Date(),
        dismissed: false,
      };

      setAlerts(prev => [newAlert, ...prev]);
    };

    // Generate initial alerts
    generateAlert();
    
    // Generate alerts periodically (untuk demo - setiap 30 detik)
    const interval = setInterval(() => {
      if (Math.random() > 0.7) { // 30% chance setiap check
        generateAlert();
      }
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const dismissAlert = (id: string) => {
    setAlerts(prev => 
      prev.map(alert => 
        alert.id === id ? { ...alert, dismissed: true } : alert
      )
    );
  };

  const clearAllAlerts = () => {
    setAlerts(prev => prev.map(alert => ({ ...alert, dismissed: true })));
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'info': return '💡';
      case 'warning': return '⚠️';
      case 'error': return '🚨';
      case 'success': return '✅';
      default: return '📢';
    }
  };

  const getAlertStyle = (type: string) => {
    switch (type) {
      case 'info': return 'bg-gradient-to-r from-blue-600 to-blue-700 border-blue-500';
      case 'warning': return 'bg-gradient-to-r from-yellow-600 to-yellow-700 border-yellow-500';
      case 'error': return 'bg-gradient-to-r from-red-600 to-red-700 border-red-500';
      case 'success': return 'bg-gradient-to-r from-green-600 to-green-700 border-green-500';
      default: return 'bg-gradient-to-r from-gray-600 to-gray-700 border-gray-500';
    }
  };

  const activeAlerts = alerts.filter(alert => !alert.dismissed);
  const dismissedAlerts = alerts.filter(alert => alert.dismissed);
  const displayAlerts = showDismissed ? dismissedAlerts : activeAlerts;

  return (
    <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h4 className="text-lg font-bold text-white flex items-center">
          <span className="mr-2">🔔</span>
          System Alerts
          {activeAlerts.length > 0 && (
            <span className="ml-2 px-2 py-1 bg-red-500 text-white text-xs rounded-full">
              {activeAlerts.length}
            </span>
          )}
        </h4>
        
        <div className="flex space-x-2">
          <button
            onClick={() => setShowDismissed(!showDismissed)}
            className="px-3 py-1 text-xs font-medium text-slate-300 hover:text-white bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors duration-200"
          >
            {showDismissed ? 'Show Active' : 'Show History'}
          </button>
          
          {activeAlerts.length > 0 && (
            <button
              onClick={clearAllAlerts}
              className="px-3 py-1 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors duration-200"
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto">
        {displayAlerts.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-4xl mb-2">🎉</div>
            <div className="text-slate-300 font-medium">
              {showDismissed ? 'No dismissed alerts' : 'No active alerts'}
            </div>
            <div className="text-slate-400 text-sm">
              {showDismissed ? 'All clear!' : 'System is running smoothly'}
            </div>
          </div>
        ) : (
          displayAlerts.map((alert) => (
            <div
              key={alert.id}
              className={`p-4 rounded-lg border-l-4 ${getAlertStyle(alert.type)} ${
                alert.dismissed ? 'opacity-60' : ''
              } transition-all duration-300`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3">
                  <span className="text-2xl">{getAlertIcon(alert.type)}</span>
                  <div>
                    <h5 className="text-white font-semibold text-sm">{alert.title}</h5>
                    <p className="text-slate-200 text-sm mt-1 leading-relaxed">{alert.message}</p>
                    <div className="text-slate-300 text-xs mt-2">
                      {alert.timestamp.toLocaleString()}
                    </div>
                  </div>
                </div>
                
                {!alert.dismissed && (
                  <button
                    onClick={() => dismissAlert(alert.id)}
                    className="text-slate-300 hover:text-white transition-colors duration-200 ml-2"
                    title="Dismiss alert"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {alerts.length > 0 && (
        <div className="mt-4 pt-4 border-t border-slate-700">
          <div className="flex justify-between text-xs text-slate-400">
            <span>Total alerts: {alerts.length}</span>
            <span>Active: {activeAlerts.length} • Dismissed: {dismissedAlerts.length}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default AlertsPanel;