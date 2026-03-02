'use client';
import { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import api from '@/lib/api';

export default function Metrics() {
  const [data, setData] = useState({ total: 0, now: 0, later: 0, never: 0 });

  useEffect(() => {
    api.get('/api/metrics').then(res => setData(res.data)).catch(() => {});
  }, []);

  const pieData = [
    { name: 'NOW', value: data.now, color: '#4ade80' },
    { name: 'LATER', value: data.later, color: '#facc15' },
    { name: 'NEVER', value: data.never, color: '#f87171' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">Metrics</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
          <h2 className="text-lg font-semibold text-white mb-4">Classification Distribution</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                {pieData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', color: '#fff' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
          <h2 className="text-lg font-semibold text-white mb-4">Summary</h2>
          <div className="space-y-4">
            {[
              { label: 'Total Processed', value: data.total, color: 'text-white' },
              { label: 'Sent NOW', value: data.now, color: 'text-green-400' },
              { label: 'Deferred LATER', value: data.later, color: 'text-yellow-400' },
              { label: 'Dropped NEVER', value: data.never, color: 'text-red-400' },
            ].map(item => (
              <div key={item.label} className="flex justify-between items-center">
                <span className="text-gray-400 text-sm">{item.label}</span>
                <span className={`text-2xl font-bold ${item.color}`}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}