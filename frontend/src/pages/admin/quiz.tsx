// src/pages/admin/quiz.tsx
import { useEffect } from 'react';
import { useRouter } from 'next/router';

export default function AdminQuizRedirect() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to new quizzes page
    router.replace('/admin/quizzes');
  }, [router]);

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <div className="text-center">
        <div className="text-blue-400 text-2xl mb-4">🔄</div>
        <div className="text-white">Mengalihkan ke halaman kelola quiz...</div>
      </div>
    </div>
  );
}
