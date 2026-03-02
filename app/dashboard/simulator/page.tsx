'use client';
import { useState } from 'react';
import api from '@/lib/api';

export default function Simulator() {
  const [form, setForm] = useState({
    userId: 'user123', eventType: 'order_update',
    message: 'Your order has been shipped', source: 'ecommerce',
    priorityHint: 'medium', channel: 'in-app', dedupeKey: ''
  });
  const [result, setResult] = useState<{classification: string, reason: string, aiConfidence: number, notificationId: number} | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true);
    try {
      const res = await api.post('/api/notifications/submit', form);
      setResult(res.data);
    } catch { alert('Error submitting'); }
    finally { setLoading(false); }
  };

  const colorMap: Record<string, string> = { NOW: 'text-green-400 border-green-500', LATER: 'text-yellow-400 border-yellow-500', NEVER: 'text-red-400 border-red-500' };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-white mb-6">Event Simulator</h1>
      <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 space-y-4">
        {[
          { key: 'userId', label: 'User ID' },
          { key: 'eventType', label: 'Event Type' },
          { key: 'message', label: 'Message' },
          { key: 'source', label: 'Source' },
          { key: 'dedupeKey', label: 'Dedupe Key (optional)' },
        ].map(({ key, label }) => (
          <div key={key}>
            <label className="text-sm text-gray-400 mb-1 block">{label}</label>
            <input value={form[key as keyof typeof form]}
              onChange={e => setForm({ ...form, [key]: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500" />
          </div>
        ))}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-gray-400 mb-1 block">Priority</label>
            <select value={form.priorityHint} onChange={e => setForm({ ...form, priorityHint: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none">
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div>
            <label className="text-sm text-gray-400 mb-1 block">Channel</label>
            <select value={form.channel} onChange={e => setForm({ ...form, channel: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none">
              <option value="in-app">In-App</option>
              <option value="email">Email</option>
              <option value="sms">SMS</option>
            </select>
          </div>
        </div>
        <button onClick={submit} disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition disabled:opacity-50">
          {loading ? 'Processing...' : 'Submit Event'}
        </button>
      </div>

      {result && (
        <div className={`mt-6 bg-gray-900 rounded-2xl p-6 border-2 ${colorMap[result.classification] || 'border-gray-700'}`}>
          <p className="text-gray-400 text-sm mb-2">Classification Result</p>
          <p className={`text-4xl font-bold mb-3 ${colorMap[result.classification]?.split(' ')[0]}`}>{result.classification}</p>
          <p className="text-gray-300 text-sm mb-2">{result.reason}</p>
          <p className="text-gray-500 text-xs">Confidence: {(result.aiConfidence * 100).toFixed(0)}% | ID: #{result.notificationId}</p>
        </div>
      )}
    </div>
  );
}