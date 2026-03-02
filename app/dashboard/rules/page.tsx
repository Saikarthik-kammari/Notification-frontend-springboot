'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';

export default function Rules() {
  const [rules, setRules] = useState<any[]>([]);
  const [form, setForm] = useState({ name: '', description: '', action: 'NOW', priority: 50, field: 'event_type', operator: 'contains', value: '' });
  const [loading, setLoading] = useState(false);
  const [threshold, setThreshold] = useState(10);
  const [thresholdSaved, setThresholdSaved] = useState(false);

  const fetchRules = () => api.get('/api/rules').then(res => setRules(res.data)).catch(() => {});

  useEffect(() => {
    fetchRules();
    api.get('/api/settings').then(res => setThreshold(res.data.fatigue_threshold)).catch(() => {});
  }, []);

  const saveThreshold = async () => {
    await api.post('/api/settings', { fatigue_threshold: threshold });
    setThresholdSaved(true);
    setTimeout(() => setThresholdSaved(false), 2000);
  };

  const createRule = async () => {
    setLoading(true);
    try {
      await api.post('/api/rules', {
        name: form.name, description: form.description,
        action: form.action, priority: form.priority,
        conditions: [{ field: form.field, operator: form.operator, value: form.value }]
      });
      await fetchRules();
      setForm({ name: '', description: '', action: 'NOW', priority: 50, field: 'event_type', operator: 'contains', value: '' });
    } catch { alert('Error creating rule'); }
    finally { setLoading(false); }
  };

  const toggleRule = async (id: number) => {
    await api.patch(`/api/rules/${id}/toggle`);
    fetchRules();
  };

  const deleteRule = async (id: number) => {
    await api.delete(`/api/rules/${id}`);
    fetchRules();
  };

  const actionColors: Record<string, string> = { NOW: 'text-green-400', LATER: 'text-yellow-400', NEVER: 'text-red-400' };

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">Rules Manager</h1>

      {/* Fatigue Settings */}
      <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 mb-6">
        <h2 className="text-lg font-semibold text-white mb-2">Fatigue Settings</h2>
        <p className="text-gray-400 text-sm mb-4">Max notifications per user per hour before deferring to LATER</p>
        <div className="flex gap-4 items-center">
          <input type="number" value={threshold}
            onChange={e => setThreshold(Number(e.target.value))}
            className="w-32 bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500" />
          <button onClick={saveThreshold}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-xl transition">
            {thresholdSaved ? '✅ Saved!' : 'Save'}
          </button>
        </div>
      </div>

      {/* Create Rule */}
      <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 mb-6">
        <h2 className="text-lg font-semibold text-white mb-4">Create Rule</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[{ key: 'name', label: 'Rule Name' }, { key: 'description', label: 'Description' }, { key: 'value', label: 'Condition Value' }].map(({ key, label }) => (
            <div key={key}>
              <label className="text-sm text-gray-400 mb-1 block">{label}</label>
              <input value={form[key as keyof typeof form] as string}
                onChange={e => setForm({ ...form, [key]: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500" />
            </div>
          ))}
          <div>
            <label className="text-sm text-gray-400 mb-1 block">Action</label>
            <select value={form.action} onChange={e => setForm({ ...form, action: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none">
              <option>NOW</option><option>LATER</option><option>NEVER</option>
            </select>
          </div>
          <div>
            <label className="text-sm text-gray-400 mb-1 block">Field</label>
            <select value={form.field} onChange={e => setForm({ ...form, field: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none">
              <option value="event_type">Event Type</option>
              <option value="priority_hint">Priority</option>
              <option value="source">Source</option>
              <option value="message">Message</option>
            </select>
          </div>
          <div>
            <label className="text-sm text-gray-400 mb-1 block">Operator</label>
            <select value={form.operator} onChange={e => setForm({ ...form, operator: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none">
              <option value="contains">Contains</option>
              <option value="equals">Equals</option>
              <option value="starts_with">Starts With</option>
            </select>
          </div>
        </div>
        <button onClick={createRule} disabled={loading}
          className="mt-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-xl transition disabled:opacity-50">
          {loading ? 'Creating...' : 'Create Rule'}
        </button>
      </div>

      {/* Rules List */}
      <div className="space-y-3">
        {rules.map((rule: any) => (
          <div key={rule.id} className="bg-gray-900 rounded-xl p-4 border border-gray-800">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <span className="text-white font-medium">{rule.name}</span>
                  <span className={`text-sm font-bold ${actionColors[rule.action]}`}>{rule.action}</span>
                  <span className="text-gray-500 text-xs">Priority: {rule.priority}</span>
                </div>
                <p className="text-gray-400 text-xs">{rule.description}</p>
              </div>
              <div className="flex gap-2 ml-4">
                <button onClick={() => toggleRule(rule.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium ${rule.isActive ? 'bg-green-900/30 text-green-400' : 'bg-gray-800 text-gray-400'}`}>
                  {rule.isActive ? 'Active' : 'Inactive'}
                </button>
                <button onClick={() => deleteRule(rule.id)}
                  className="px-3 py-1 rounded-lg text-xs font-medium bg-red-900/30 text-red-400">
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}