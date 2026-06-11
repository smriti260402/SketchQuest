import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import GameCard from '../components/GameCard';
import LoadingSpinner from '../components/LoadingSpinner';
import * as gameService from '../services/gameService';

export default function RecognitionAnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    gameService.fetchRecognitionAdmin().then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner message="Loading recognition analytics..." />;

  const modelLoaded = data?.modelStatus?.model_loaded;

  return (
    <div className="space-y-6 animate-slide-up max-w-4xl mx-auto">
      <div className="flex items-center gap-4 flex-wrap">
        <Link to="/dashboard" className="text-text/50 hover:text-text text-sm font-semibold">
          ← Dashboard
        </Link>
        <h1 className="font-display text-3xl font-bold text-gradient">AI Recognition Analytics</h1>
        <div className="flex gap-3 ml-auto text-sm">
          <Link to="/admin/adaptive" className="text-primary hover:underline">
            Adaptive →
          </Link>
          <Link to="/admin/ai-challenges" className="text-primary hover:underline">
            Challenges →
          </Link>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GameCard className="text-center">
          <p className="text-text/50 text-sm">Total Submissions</p>
          <p className="text-3xl font-bold text-primary">{data?.totalSubmissions ?? 0}</p>
        </GameCard>
        <GameCard className="text-center">
          <p className="text-text/50 text-sm">Pass Rate</p>
          <p className="text-3xl font-bold text-success">{data?.passRate ?? 0}%</p>
        </GameCard>
        <GameCard className="text-center">
          <p className="text-text/50 text-sm">Avg Confidence</p>
          <p className="text-3xl font-bold text-reward">{data?.averageConfidence ?? 0}%</p>
        </GameCard>
        <GameCard className="text-center">
          <p className="text-text/50 text-sm">CNN Model</p>
          <p className={`text-3xl font-bold ${modelLoaded ? 'text-success' : 'text-warning'}`}>
            {modelLoaded ? 'Loaded' : 'Fallback'}
          </p>
        </GameCard>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <GameCard>
          <h2 className="font-bold mb-4">Most Attempted Words</h2>
          <div className="space-y-2">
            {(data?.mostAttemptedWords ?? []).map((w) => (
              <div
                key={w.word}
                className="flex justify-between text-sm rounded-xl bg-background/40 px-4 py-2"
              >
                <span className="capitalize">{w.word}</span>
                <span className="font-bold">
                  {w.count} · {w.avgConfidence}% avg
                </span>
              </div>
            ))}
            {!(data?.mostAttemptedWords?.length) && (
              <p className="text-text/50 text-sm">No submissions yet.</p>
            )}
          </div>
        </GameCard>

        <GameCard>
          <h2 className="font-bold mb-4">Most Failed Words</h2>
          <div className="space-y-2">
            {(data?.mostFailedWords ?? []).map((w) => (
              <div
                key={w.word}
                className="flex justify-between text-sm rounded-xl bg-background/40 px-4 py-2"
              >
                <span className="capitalize">{w.word}</span>
                <span className="font-bold text-warning">{w.failures} fails</span>
              </div>
            ))}
            {!(data?.mostFailedWords?.length) && (
              <p className="text-text/50 text-sm">No failures recorded yet.</p>
            )}
          </div>
        </GameCard>
      </div>

      <GameCard>
        <h2 className="font-bold mb-4">Prediction Distribution</h2>
        <div className="grid sm:grid-cols-2 gap-2">
          {(data?.predictionDistribution ?? []).map((p) => (
            <div
              key={p.prediction}
              className="flex justify-between text-sm rounded-xl bg-background/40 px-4 py-2"
            >
              <span className="capitalize">{p.prediction}</span>
              <span className="font-bold">{p.count}</span>
            </div>
          ))}
        </div>
      </GameCard>

      <GameCard>
        <h2 className="font-bold mb-4">Recent Submissions</h2>
        <div className="space-y-2 max-h-80 overflow-y-auto">
          {(data?.recentSubmissions ?? []).map((s, i) => (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
              className="flex flex-wrap justify-between gap-2 text-sm rounded-xl bg-background/40 px-4 py-3"
            >
              <span className="font-semibold">{s.user?.username ?? 'Player'}</span>
              <span className="capitalize">
                {s.expectedWord} → {s.prediction}
              </span>
              <span className={s.passed ? 'text-success font-bold' : 'text-warning font-bold'}>
                {Math.round(s.confidence * 100)}% · {s.passed ? 'PASS' : 'FAIL'}
              </span>
            </motion.div>
          ))}
          {!(data?.recentSubmissions?.length) && (
            <p className="text-text/50 text-sm">No recent submissions.</p>
          )}
        </div>
      </GameCard>
    </div>
  );
}
