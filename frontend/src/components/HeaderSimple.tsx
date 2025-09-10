// src/components/HeaderSimple.tsx
import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

interface HeaderProps {
  showNavigation?: boolean;
}

export default function HeaderSimple({ showNavigation = true }: HeaderProps) {
  const { user, isAuthenticated, logout } = useAuth();
  const { toggleTheme, isDark } = useTheme();

  return (
    <header className="bg-gradient-to-r from-tni-blue-600 to-tni-blue-700 dark:from-tni-blue-800 dark:to-tni-blue-900 text-white shadow-xl transition-all duration-300">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo & Title */}
          <Link href="/" className="flex items-center space-x-3 hover:opacity-80 transition-all duration-200">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center p-1 shadow-lg">
              <Image 
                src="/logo-tni-au.jpg" 
                alt="Logo TNI AU" 
                width={48}
                height={48}
                className="w-full h-full object-cover rounded-full"
              />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-white to-tni-gold-300 bg-clip-text text-transparent">
                CYBER-AWARE TNI AU
              </h1>
              <p className="text-tni-blue-200 dark:text-tni-blue-300 text-sm">Learning Management System</p>
            </div>
          </Link>

          {/* Right Side */}
          <div className="flex items-center space-x-4">
            {/* Dark Mode Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-tni-blue-500/20 hover:bg-tni-blue-500/30 transition-all duration-200"
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDark ? '☀️' : '🌙'}
            </button>

            {/* User Info */}
            {isAuthenticated && user && (
              <span className="text-tni-blue-200">👋 {user.name}</span>
            )}

            {/* Logout */}
            {isAuthenticated && (
              <button 
                onClick={logout}
                className="bg-danger-500 hover:bg-danger-600 text-white px-4 py-2 rounded-lg font-bold transition-all duration-200"
              >
                Keluar
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
