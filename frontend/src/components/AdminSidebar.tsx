// src/components/AdminSidebar.tsx
import Link from 'next/link';
import { useRouter } from 'next/router';

export default function AdminSidebar() {
  const router = useRouter();

  const menuItems = [
    {
      name: 'Dashboard',
      href: '/admin/dashboard',
      icon: '📊'
    },
    {
      name: 'Kelola Kursus',
      href: '/admin/courses',
      icon: '📚'
    },
    {
      name: 'Kelola Quiz',
      href: '/admin/quizzes',
      icon: '🧩'
    },
    {
      name: 'Kelola E-book',
      href: '/admin/ebooks',
      icon: '📖'
    },
    {
      name: 'Kelola User',
      href: '/admin/users',
      icon: '👥'
    },
  ];

  return (
    <aside className="w-64 bg-gray-800 border-r border-blue-500/30 min-h-screen">
      <div className="p-6">
        <h2 className="text-xl font-bold text-white mb-6">Admin Panel</h2>
        
        <nav className="space-y-2">
          {menuItems.map((item) => {
            const isActive = router.pathname === item.href || 
                           (item.href !== '/admin/dashboard' && router.pathname.startsWith(item.href));
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all duration-300 ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
