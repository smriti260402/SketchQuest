import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as adminApi from '../../services/adminService';
import LoadingSpinner from '../../components/LoadingSpinner';
import GameCard from '../../components/GameCard';
import Button from '../../components/Button';

export default function AdminRewardsPage() {
  const [edits, setEdits] = useState({});
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-configs'],
    queryFn: adminApi.fetchConfigs,
  });

  const save = useMutation({
    mutationFn: ({ key, value }) => adminApi.updateConfig(key, value),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-configs'] }),
  });

  if (isLoading) return <LoadingSpinner message="Loading reward configs..." />;

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="font-display text-3xl font-bold text-gradient">Reward Management</h1>
      <p className="text-text/60 text-sm">Edit game economy values stored in game_configurations.</p>
      <div className="space-y-3">
        {(data ?? []).map((cfg) => (
          <GameCard key={cfg.key} className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex-1">
              <p className="font-semibold text-sm">{cfg.key}</p>
              <p className="text-text/50 text-xs">{cfg.description}</p>
            </div>
            <input
              type="text"
              defaultValue={cfg.value}
              onChange={(e) => setEdits({ ...edits, [cfg.key]: e.target.value })}
              className="w-32 rounded-xl bg-background/60 border border-white/10 px-3 py-2 text-sm"
            />
            <Button
              size="sm"
              variant="primary"
              loading={save.isPending}
              onClick={() => save.mutate({ key: cfg.key, value: edits[cfg.key] ?? cfg.value })}
            >
              Save
            </Button>
          </GameCard>
        ))}
      </div>
    </div>
  );
}
