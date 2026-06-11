import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import * as adminApi from '../../services/adminService';
import LoadingSpinner from '../../components/LoadingSpinner';
import GameCard from '../../components/GameCard';

export default function AdminAiPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-ai'],
    queryFn: adminApi.fetchAiAnalytics,
  });

  if (isLoading) return <LoadingSpinner message="Loading AI analytics..." />;

  const rec = data?.recognition ?? {};

  return (
    <div className="space-y-6 max-w-6xl">
      <h1 className="font-display text-3xl font-bold text-gradient">AI Recognition Analytics</h1>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GameCard className="text-center"><p className="text-text/50 text-sm">Submissions</p><p className="text-3xl font-bold">{rec.totalSubmissions ?? 0}</p></GameCard>
        <GameCard className="text-center"><p className="text-text/50 text-sm">Pass Rate</p><p className="text-3xl font-bold text-success">{rec.passRate ?? 0}%</p></GameCard>
        <GameCard className="text-center"><p className="text-text/50 text-sm">Avg Confidence</p><p className="text-3xl font-bold">{rec.averageConfidence ?? 0}%</p></GameCard>
        <GameCard className="text-center">
          <p className="text-text/50 text-sm">CNN Model</p>
          <p className={`text-3xl font-bold ${rec.modelStatus?.model_loaded ? 'text-success' : 'text-warning'}`}>
            {rec.modelStatus?.model_loaded ? 'Loaded' : 'Fallback'}
          </p>
        </GameCard>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <GameCard>
          <h2 className="font-bold mb-4">Most Failed Words</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={(rec.mostFailedWords ?? []).map((w) => ({ word: w.word, count: w.failures }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff15" />
              <XAxis dataKey="word" tick={{ fontSize: 10 }} stroke="#888" />
              <YAxis tick={{ fontSize: 10 }} stroke="#888" />
              <Tooltip contentStyle={{ background: '#1a1a2e', border: 'none' }} />
              <Bar dataKey="count" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GameCard>

        <GameCard>
          <h2 className="font-bold mb-4">Prediction Distribution</h2>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {(rec.predictionDistribution ?? []).map((p) => (
              <div key={p.prediction} className="flex justify-between text-sm rounded-xl bg-background/40 px-4 py-2 capitalize">
                <span>{p.prediction}</span>
                <span className="font-bold">{p.count}</span>
              </div>
            ))}
          </div>
        </GameCard>
      </div>
    </div>
  );
}
