'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<{name: string, role: string} | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (!token) { router.push('/'); return; }
    if (userData) setUser(JSON.parse(userData));
  }, []);

  const logout = () => {
    localStorage.clear();
    router.push('/');
  };

  const links = [
    { href: '/dashboard', label: '📊 Dashboard' },
    { href: '/dashboard/simulator', label: '🚀 Simulator' },
    { href: '/dashboard/audit', label: '📋 Audit Log' },
    { href: '/dashboard/later-queue', label: '⏳ Later Queue' },
    { href: '/dashboard/rules', label: '⚙️ Rules' },
    { href: '/dashboard/metrics', label: '📈 Metrics' },
  ];

  return (
    <div className="min-h-screen bg-gray-950 flex">
      <aside className="w-64 bg-gray-900 border-r border-gray-800 flex flex-col fixed h-full z-10 hidden md:flex">
        <div className="p-6 border-b border-gray-800">
          <h1 className="text-xl font-bold text-white">Cyepro</h1>
          <p className="text-xs text-gray-400 mt-1">Notification Engine</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {links.map(link => (
            <Link key={link.href} href={link.href}
              className={`block px-4 py-3 rounded-xl text-sm font-medium transition ${
                pathname === link.href
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-white'
              }`}>
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-800">
          <p className="text-sm text-white font-medium">{user?.name}</p>
          <p className="text-xs text-gray-400 capitalize">{user?.role}</p>
          <button onClick={logout} className="mt-3 w-full text-sm text-red-400 hover:text-red-300 text-left">Sign out</button>
        </div>
      </aside>

      {/* Mobile bottom nav */}
      <div className="fixed bottom-0 left-0 right-0 bg-gray-900 border-t border-gray-800 flex md:hidden z-10">
        {links.map(link => (
          <Link key={link.href} href={link.href}
            className={`flex-1 py-3 text-center text-xs ${pathname === link.href ? 'text-blue-400' : 'text-gray-500'}`}>
            {link.label.split(' ')[0]}
          </Link>
        ))}
      </div>

      <main className="flex-1 md:ml-64 p-4 md:p-8 pb-20 md:pb-8">
        {children}
      </main>
    </div>
  );
}