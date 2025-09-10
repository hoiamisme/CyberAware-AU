import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { MainHeader } from '@/components';
import { useAuth } from '@/contexts/AuthContext';
import { getToken } from '@/utils/tokenUtils';

export default function InfographicCategoriesPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated || !user?.role?.includes('admin')) {
      router.push('/auth/login');
      return;
    }
  }, [isAuthenticated, user, router]);

  return (
    <div className="min-h-screen bg-gray-900">
      <MainHeader />
      <main className="p-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-bold text-white mb-8">Kategori Infografis</h1>
          <div className="bg-gray-800 rounded-lg p-6">
            <p className="text-gray-400">Halaman kategori infografis akan segera tersedia.</p>
          </div>
        </div>
      </main>
    </div>
  );
}