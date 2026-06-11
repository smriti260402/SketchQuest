import { useQuery } from '@tanstack/react-query';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import * as adminApi from '../../services/adminService';
import LoadingSpinner from '../../components/LoadingSpinner';
import GameCard from '../../components/GameCard';

export default function AdminRetentionPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-retention'],
    queryFn: adminApi.fetchRetention,
  });

  if (isLoading) return <LoadingSpinner message="Loading retention..." />;

  const retention = data?.retention ?? {};

  return (
    <div className="space-y-6 max-w-6xl">
      <h1 className="font-display text-3xl font-bold text-gradient">Retention Analytics</h1>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GameCard className="text-center"><p className="text-text/50 text-sm">DAU</p><p className="text-3xl font-bold text-primary">{data?.dau ?? 0}</p></GameCard>
        <GameCard className="text-center"><p className="text-text/50 text-sm">MAU</p><p className="text-3xl font-bold">{data?.mau ?? 0}</p></GameCard>
        <GameCard className="text-center"><p className="text-text/50 text-sm">DAU/MAU</p><p className="text-3xl font-bold">{data?.dauMauRatio ?? 0}%</p></GameCard>
        <GameCard className="text-center"><p className="text-text/50 text-sm">Churn (D7)</p><p className="text-3xl font-bold text-warning">{data?.churnRate ?? 0}%</p></GameCard>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <GameCard className="text-center"><p className="text-text/50 text-sm">Day 1 Retention</p><p className="text-3xl font-bold text-success">{retention.day1 ?? 0}%</p></GameCard>
        <GameCard className="text-center"><p className="text-text/50 text-sm">Day 7 Retention</p><p className="text-3xl font-bold">{retention.day7 ?? 0}%</p></GameCard>
        <GameCard className="text-center"><p className="text-text/50 text-sm">Day 30 Retention</p><p className="text-3xl font-bold">{retention.day30 ?? 0}%</p></GameCard>
      </div>

      <GameCard>
        <h2 className="font-bold mb-4">DAU Trend (30d)</h2>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={data?.dauTrend ?? []}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff15" />
            <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="#888" />
            <YAxis tick={{ fontSize: 10 }} stroke="#888" />
            <Tooltip contentStyle={{ background: '#1a1a2e', border: 'none' }} />
            <Line type="monotone" dataKey="dau" stroke="#8b5cf6" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </GameCard>
    </div>
  );
}
