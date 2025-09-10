import React from 'react';
import Link from 'next/link';

export default function Header() {
  return (
    <header className="bg-blue-900 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center">
                <span className="text-blue-900 font-bold text-lg">T</span>
              </div>
            </div>
            <div className="ml-4">
              <h1 className="text-xl font-bold">CyberAware AU</h1>
              <p className="text-blue-200 text-sm">TNI Angkatan Udara</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <Link href="/login" className="text-blue-100 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors">
              Login
            </Link>
            <Link href="/register" className="bg-yellow-500 text-blue-900 hover:bg-yellow-400 px-4 py-2 rounded-md text-sm font-medium transition-colors">
              Register
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
