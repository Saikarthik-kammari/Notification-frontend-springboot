'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';

export default function AuditLog() {
  const [logs, setLogs] = useState<any[]>([]);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    api.get('/api/audit').then(res => setLogs(res.data.logs || [])).catch(() => {});
  }, []);

  const filtered = logs.filter(l =>
    !filter || l.classification === filter
  );

  const colors: Record<string, string> = { NOW: 'bg-green-900/30 text-green-400', LATER: 'bg-yellow-900/30 text-yellow-400', NEVER: 'bg-red-900/30 text-red-400' };

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">Audit Log</h1>
      <div className="flex gap-2 mb-4">
        {['', 'NOW', 'LATER', 'NEVER'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition ${filter === f ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}>
            {f || 'All'}
          </button>
        ))}
      </div>
      <div className="space-y-3">
        {filtered.map((log: any) => (
          <div key={log.id} className="bg-gray-900 rounded-xl p-4 border border-gray-800">
            <div className="flex items-center justify-between mb-2">
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${colors[log.classification]}`}>{log.classification}</span>
              <span className="text-gray-500 text-xs">{new Date(log.createdAt).toLocaleString()}</span>
            </div>
            <p className="text-white text-sm font-medium">{log.eventType}</p>
            <p className="text-gray-400 text-xs mt-1">{log.reason}</p>
            <p className="text-gray-500 text-xs mt-1">User: {log.userId} {log.aiUsed && '· AI Used'} {log.dedupDetected && '· Duplicate'}</p>
          </div>
        ))}
        {filtered.length === 0 && <p className="text-gray-500">No logs found</p>}
      </div>
    </div>
  );
}