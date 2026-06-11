import { useQuery } from '@tanstack/react-query';
import * as adminApi from '../../services/adminService';
import LoadingSpinner from '../../components/LoadingSpinner';
import GameCard from '../../components/GameCard';

export default function AdminLevelsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-levels'],
    queryFn: () => adminApi.fetchLevels({ limit: 80 }),
  });

  if (isLoading) return <LoadingSpinner message="Loading levels..." />;

  return (
    <div className="space-y-6 max-w-6xl">
      <h1 className="font-display text-3xl font-bold text-gradient">Level Management</h1>
      <GameCard className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-text/50 text-left border-b border-white/10">
              <th className="pb-3 pr-4">#</th>
              <th className="pb-3 pr-4">World</th>
              <th className="pb-3 pr-4">Word</th>
              <th className="pb-3 pr-4">Difficulty</th>
              <th className="pb-3 pr-4">Threshold</th>
              <th className="pb-3">Locked</th>
            </tr>
          </thead>
          <tbody>
            {(data?.levels ?? []).map((l) => (
              <tr key={l.id} className="border-b border-white/5">
                <td className="py-3 pr-4">{l.levelNumber}</td>
                <td className="py-3 pr-4">{l.world?.name}</td>
                <td className="py-3 pr-4 capitalize">{l.word}</td>
                <td className="py-3 pr-4 capitalize">{l.difficulty}</td>
                <td className="py-3 pr-4">{l.passThreshold}%</td>
                <td className="py-3">{l.isLocked ? 'Yes' : 'No'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-text/50 text-sm mt-4">{data?.total ?? 0} levels</p>
      </GameCard>
    </div>
  );
}
