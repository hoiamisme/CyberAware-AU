// src/components/AdminHeader.tsx
import { useState } from 'react';
import { useRouter } from 'next/router';
import { isTokenValid } from '../utils/tokenUtils';

export default function AdminHeader() {
  const router = useRouter();
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('cyber_token');
    router.push('/auth/login');
  };

  const getUserInfo = () => {
    try {
      const token = localStorage.getItem('cyber_token');
      if (!token || !isTokenValid()) return null;
      
      const payload = JSON.parse(atob(token.split('.')[1]));
      return {
        email: payload.email,
        role: payload.role,
        name: payload.name || payload.email
      };
    } catch {
      return null;
    }
  };

  const userInfo = getUserInfo();

  return (
    <header className="bg-gray-800 border-b border-blue-500/30 px-6 py-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">CyberAware AU</h1>
          <p className="text-blue-400 text-sm">Admin Dashboard</p>
        </div>
        
        <div className="flex items-center gap-4">
          {/* User Info */}
          <div className="relative">
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center gap-3 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-xl transition-colors"
            >
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white font-semibold">
                  {userInfo?.name?.charAt(0).toUpperCase() || 'A'}
                </span>
              </div>
              <div className="text-left">
                <div className="text-white font-semibold text-sm">
                  {userInfo?.name || 'Admin'}
                </div>
                <div className="text-blue-400 text-xs">
                  {userInfo?.role || 'admin'}
                </div>
              </div>
              <span className="text-gray-400">▼</span>
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-gray-700 border border-blue-500/30 rounded-xl shadow-lg z-50">
                <div className="p-2">
                  <div className="px-3 py-2 text-gray-300 text-sm border-b border-gray-600">
                    {userInfo?.email}
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-3 py-2 text-red-400 hover:bg-gray-600 rounded-lg mt-1 transition-colors"
                  >
                    🚪 Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
