'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';

export default function LaterQueue() {
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    api.get('/api/later-queue').then(res => setItems(res.data.items || [])).catch(() => {});
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">Later Queue</h1>
      <div className="space-y-3">
        {items.map((item: any) => (
          <div key={item.id} className="bg-gray-900 rounded-xl p-4 border border-gray-800">
            <div className="flex justify-between items-start mb-2">
              <span className="bg-yellow-900/30 text-yellow-400 px-3 py-1 rounded-full text-xs font-bold">LATER</span>
              <span className="text-gray-500 text-xs">{item.laterAttempts || 0} attempts</span>
            </div>
            <p className="text-white text-sm font-medium">{item.eventType}</p>
            <p className="text-gray-400 text-xs mt-1">{item.message}</p>
            <p className="text-gray-500 text-xs mt-1">User: {item.userId} · {item.source}</p>
            {item.laterProcessAfter && (
              <p className="text-gray-500 text-xs mt-1">Process after: {new Date(item.laterProcessAfter).toLocaleString()}</p>
            )}
          </div>
        ))}
        {items.length === 0 && <p className="text-gray-500">No deferred items in queue</p>}
      </div>
    </div>
  );
}