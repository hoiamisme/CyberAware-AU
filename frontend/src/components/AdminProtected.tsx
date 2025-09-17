// src/components/AdminProtected.tsx
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from 'next/router';
import { useEffect } from 'react';

interface AdminProtectedProps {
  children: React.ReactNode;
  redirectTo?: string;
}

export default function AdminProtected({ children, redirectTo = '/dashboard' }: AdminProtectedProps) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Don't redirect while still loading authentication
    if (isLoading) return;
    
    // Redirect if not authenticated or not admin
    if (!isAuthenticated || user?.role !== 'admin') {
      router.push(redirectTo);
    }
  }, [isAuthenticated, user, router, isLoading, redirectTo]);

  // Show loading spinner while checking auth
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render if not authenticated or not admin
  if (!isAuthenticated || user?.role !== 'admin') {
    return null;
  }

  return <>{children}</>;
}