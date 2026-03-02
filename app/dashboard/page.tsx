'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';

export default function Dashboard() {
  const [stats, setStats] = useState({ total: 0, now: 0, later: 0, never: 0, pending: 0 });

  const fetchStats = async () => {
    try {
      const res = await api.get('/api/dashboard/stats');
      setStats(res.data);
    } catch {}
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 5000);
    return () => clearInterval(interval);
  }, []);

  const cards = [
    { label: 'Total', value: stats.total, color: 'text-white', bg: 'bg-gray-800' },
    { label: 'NOW', value: stats.now, color: 'text-green-400', bg: 'bg-green-900/20' },
    { label: 'LATER', value: stats.later, color: 'text-yellow-400', bg: 'bg-yellow-900/20' },
    { label: 'NEVER', value: stats.never, color: 'text-red-400', bg: 'bg-red-900/20' },
    { label: 'Pending', value: stats.pending, color: 'text-blue-400', bg: 'bg-blue-900/20' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">Dashboard</h1>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        {cards.map(card => (
          <div key={card.label} className={`${card.bg} rounded-2xl p-6 border border-gray-800`}>
            <p className="text-gray-400 text-sm">{card.label}</p>
            <p className={`text-3xl font-bold mt-1 ${card.color}`}>{card.value}</p>
          </div>
        ))}
      </div>
      <p className="text-gray-500 text-sm">Auto-refreshes every 5 seconds</p>
    </div>
  );
}