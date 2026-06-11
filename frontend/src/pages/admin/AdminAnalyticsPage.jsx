import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import * as adminApi from '../../services/adminService';
import LoadingSpinner from '../../components/LoadingSpinner';
import GameCard from '../../components/GameCard';

export default function AdminAnalyticsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: adminApi.fetchAnalytics,
  });

  if (isLoading) return <LoadingSpinner message="Loading analytics..." />;

  const gameplay = data?.gameplay ?? {};
  const achievements = data?.achievements ?? [];

  return (
    <div className="space-y-6 max-w-6xl">
      <h1 className="font-display text-3xl font-bold text-gradient">Game Analytics</h1>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GameCard className="text-center"><p className="text-text/50 text-sm">Games Played</p><p className="text-3xl font-bold">{gameplay.gamesPlayed ?? 0}</p></GameCard>
        <GameCard className="text-center"><p className="text-text/50 text-sm">Pass Rate</p><p className="text-3xl font-bold text-success">{gameplay.passRate ?? 0}%</p></GameCard>
        <GameCard className="text-center"><p className="text-text/50 text-sm">Failure Rate</p><p className="text-3xl font-bold text-warning">{gameplay.failureRate ?? 0}%</p></GameCard>
        <GameCard className="text-center"><p className="text-text/50 text-sm">Completion Rate</p><p className="text-3xl font-bold">{gameplay.completionRate ?? 0}%</p></GameCard>
      </div>

      <GameCard>
        <h2 className="font-bold mb-4">Hint Usage</h2>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={gameplay.hintUsage ?? []}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff15" />
            <XAxis dataKey="type" tick={{ fontSize: 10 }} stroke="#888" />
            <YAxis tick={{ fontSize: 10 }} stroke="#888" />
            <Tooltip contentStyle={{ background: '#1a1a2e', border: 'none' }} />
            <Bar dataKey="count" fill="#f97316" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </GameCard>

      <GameCard>
        <h2 className="font-bold mb-4">Achievement Unlocks</h2>
        <div className="space-y-2">
          {achievements.slice(0, 10).map((a) => (
            <div key={a.achievement} className="flex justify-between text-sm rounded-xl bg-background/40 px-4 py-2">
              <span>{a.achievement}</span>
              <span className="font-bold">{a.unlocks} ({a.rate}%)</span>
            </div>
          ))}
        </div>
      </GameCard>
    </div>
  );
}
