import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Lead } from '../types';

interface Stats {
  total: number;
  new: number;
  contacted: number;
  qualified: number;
  lost: number;
}

const StatCard = ({ label, value, color }: { label: string; value: number; color: string }) => (
  <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{label}</p>
    <p className={`text-2xl font-semibold ${color}`}>{value}</p>
  </div>
);

export const DashboardPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats>({ total: 0, new: 0, contacted: 0, qualified: 0, lost: 0 });
  const [recent, setRecent] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get('/leads?limit=5&sort=latest');
        const leads: Lead[] = res.data.data ?? [];
        const total: number = res.data.meta?.total ?? 0;
        setRecent(leads);

        const allRes = await api.get('/leads?limit=1000');
        const all: Lead[] = allRes.data.data ?? [];
        setStats({
          total,
          new: all.filter((l) => l.status === 'New').length,
          contacted: all.filter((l) => l.status === 'Contacted').length,
          qualified: all.filter((l) => l.status === 'Qualified').length,
          lost: all.filter((l) => l.status === 'Lost').length,
        });
      } finally {
        setLoading(false);
      }
    };
    void fetch();
  }, []);

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
          Welcome back, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Here's what's happening with your leads</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-20 bg-gray-100 dark:bg-gray-800 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard label="Total Leads" value={stats.total} color="text-gray-900 dark:text-white" />
          <StatCard label="Qualified" value={stats.qualified} color="text-green-600" />
          <StatCard label="Contacted" value={stats.contacted} color="text-amber-600" />
          <StatCard label="Lost" value={stats.lost} color="text-red-500" />
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-sm font-medium text-gray-700 dark:text-gray-300">Recent Leads</h2>
          <Link to="/leads" className="text-xs text-blue-600 hover:underline">View all →</Link>
        </div>
        {loading ? (
          <div className="p-4 space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-10 bg-gray-100 dark:bg-gray-700 rounded animate-pulse" />
            ))}
          </div>
        ) : recent.length === 0 ? (
          <div className="p-8 text-center text-sm text-gray-400">No leads yet. <Link to="/leads" className="text-blue-600">Add your first lead →</Link></div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {recent.map((lead) => (
              <div key={lead._id} className="flex items-center justify-between px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{lead.name}</p>
                  <p className="text-xs text-gray-400">{lead.email}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  lead.status === 'Qualified' ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' :
                  lead.status === 'New' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300' :
                  lead.status === 'Contacted' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300' :
                  'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'
                }`}>{lead.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
