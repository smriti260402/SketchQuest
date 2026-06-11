import { useQuery } from '@tanstack/react-query';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts';
import * as adminApi from '../../services/adminService';
import LoadingSpinner from '../../components/LoadingSpinner';
import GameCard from '../../components/GameCard';

function KpiCard({ label, value, suffix = '' }) {
  return (
    <GameCard className="text-center">
      <p className="text-text/50 text-sm">{label}</p>
      <p className="text-2xl md:text-3xl font-bold text-primary mt-1">
        {value}{suffix}
      </p>
    </GameCard>
  );
}

export default function AdminDashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: adminApi.fetchDashboard,
  });

  if (isLoading) return <LoadingSpinner message="Loading dashboard..." />;

  const kpis = data?.kpis ?? {};

  return (
    <div className="space-y-8 max-w-6xl">
      <h1 className="font-display text-3xl font-bold text-gradient">Operations Dashboard</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Total Users" value={kpis.totalUsers ?? 0} />
        <KpiCard label="DAU" value={kpis.dau ?? 0} />
        <KpiCard label="MAU" value={kpis.mau ?? 0} />
        <KpiCard label="Retention (D7)" value={kpis.retention ?? 0} suffix="%" />
        <KpiCard label="Games Played" value={kpis.gamesPlayed ?? 0} />
        <KpiCard label="Levels Completed" value={kpis.levelsCompleted ?? 0} />
        <KpiCard label="Avg Accuracy" value={kpis.averageAccuracy ?? 0} suffix="%" />
        <KpiCard label="Avg Session" value={kpis.averageSessionDuration ?? 0} suffix="s" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <GameCard>
          <h2 className="font-bold mb-4">User Growth (14d)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={data?.charts?.userGrowth ?? []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff15" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="#888" />
              <YAxis tick={{ fontSize: 10 }} stroke="#888" />
              <Tooltip contentStyle={{ background: '#1a1a2e', border: 'none' }} />
              <Area type="monotone" dataKey="count" stroke="#8b5cf6" fill="#8b5cf633" />
            </AreaChart>
          </ResponsiveContainer>
        </GameCard>

        <GameCard>
          <h2 className="font-bold mb-4">Daily Active Users</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data?.charts?.dailyActiveUsers ?? []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff15" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="#888" />
              <YAxis tick={{ fontSize: 10 }} stroke="#888" />
              <Tooltip contentStyle={{ background: '#1a1a2e', border: 'none' }} />
              <Bar dataKey="dau" fill="#22c55e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GameCard>
      </div>

      <GameCard>
        <h2 className="font-bold mb-4">Recent Activity</h2>
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {(data?.recentActivity ?? []).map((a) => (
            <div key={a.id} className="flex justify-between text-sm rounded-xl bg-background/40 px-4 py-2">
              <span><span className="font-semibold">{a.username}</span> — {a.type.replace(/_/g, ' ')}</span>
              <span className="text-text/40">{new Date(a.createdAt).toLocaleString()}</span>
            </div>
          ))}
          {!(data?.recentActivity?.length) && <p className="text-text/50 text-sm">No events yet.</p>}
        </div>
      </GameCard>
    </div>
  );
}
