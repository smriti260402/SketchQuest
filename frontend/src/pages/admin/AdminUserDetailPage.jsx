import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import * as adminApi from '../../services/adminService';
import LoadingSpinner from '../../components/LoadingSpinner';
import GameCard from '../../components/GameCard';

export default function AdminUserDetailPage() {
  const { userId } = useParams();
  const { data, isLoading } = useQuery({
    queryKey: ['admin-user', userId],
    queryFn: () => adminApi.fetchUser(userId),
  });

  if (isLoading) return <LoadingSpinner message="Loading user..." />;
  if (!data) return <p>User not found</p>;

  return (
    <div className="space-y-6 max-w-4xl">
      <Link to="/admin/users" className="text-sm text-text/50 hover:text-text">← Users</Link>
      <h1 className="font-display text-3xl font-bold">{data.username}</h1>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GameCard className="text-center"><p className="text-text/50 text-sm">Level</p><p className="text-2xl font-bold">{data.playerLevel}</p></GameCard>
        <GameCard className="text-center"><p className="text-text/50 text-sm">XP</p><p className="text-2xl font-bold">{data.xp}</p></GameCard>
        <GameCard className="text-center"><p className="text-text/50 text-sm">Coins</p><p className="text-2xl font-bold text-reward">{data.coins}</p></GameCard>
        <GameCard className="text-center"><p className="text-text/50 text-sm">Friends</p><p className="text-2xl font-bold">{data.friendCount}</p></GameCard>
      </div>

      <GameCard>
        <h2 className="font-bold mb-3">Profile</h2>
        <p className="text-sm text-text/70">Email: {data.email}</p>
        <p className="text-sm text-text/70">Role: {data.role} · Status: {data.status}</p>
        <p className="text-sm text-text/70">Joined: {new Date(data.createdAt).toLocaleDateString()}</p>
      </GameCard>

      <GameCard>
        <h2 className="font-bold mb-3">Recent Games</h2>
        <div className="space-y-2">
          {(data.gameSessions ?? []).map((s) => (
            <div key={s.startedAt + s.word} className="flex justify-between text-sm rounded-xl bg-background/40 px-4 py-2">
              <span className="capitalize">{s.word}</span>
              <span className={s.result === 'PASSED' ? 'text-success' : 'text-warning'}>{s.result} · {s.score}pts</span>
            </div>
          ))}
        </div>
      </GameCard>

      <GameCard>
        <h2 className="font-bold mb-3">Achievements ({data.achievements?.length ?? 0})</h2>
        <div className="flex flex-wrap gap-2">
          {(data.achievements ?? []).map((a) => (
            <span key={a.id} className="text-xs rounded-full bg-primary/20 px-3 py-1">{a.achievement.name}</span>
          ))}
        </div>
      </GameCard>
    </div>
  );
}
