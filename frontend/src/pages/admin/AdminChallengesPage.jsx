import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as adminApi from '../../services/adminService';
import LoadingSpinner from '../../components/LoadingSpinner';
import GameCard from '../../components/GameCard';
import Button from '../../components/Button';

const EMPTY = { word: '', difficulty: 'intermediate', category: 'general', clue: '', hint1: '', hint2: '', hint3: '' };

export default function AdminChallengesPage() {
  const [form, setForm] = useState(EMPTY);
  const [showForm, setShowForm] = useState(false);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-challenges'],
    queryFn: () => adminApi.fetchChallenges(),
  });

  const create = useMutation({
    mutationFn: adminApi.createChallenge,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-challenges'] }); setForm(EMPTY); setShowForm(false); },
  });

  const disable = useMutation({
    mutationFn: adminApi.disableChallenge,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-challenges'] }),
  });

  if (isLoading) return <LoadingSpinner message="Loading challenges..." />;

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex justify-between items-center">
        <h1 className="font-display text-3xl font-bold text-gradient">Challenge Management</h1>
        <Button variant="primary" onClick={() => setShowForm(!showForm)}>{showForm ? 'Cancel' : 'Create Challenge'}</Button>
      </div>

      {showForm && (
        <GameCard className="space-y-3">
          {['word', 'difficulty', 'category', 'clue', 'hint1', 'hint2', 'hint3'].map((f) => (
            <input
              key={f}
              placeholder={f}
              value={form[f]}
              onChange={(e) => setForm({ ...form, [f]: e.target.value })}
              className="w-full rounded-xl bg-background/60 border border-white/10 px-4 py-2 text-sm"
            />
          ))}
          <Button variant="reward" loading={create.isPending} onClick={() => create.mutate(form)}>Save Challenge</Button>
        </GameCard>
      )}

      <GameCard className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-text/50 text-left border-b border-white/10">
              <th className="pb-3 pr-4">Word</th>
              <th className="pb-3 pr-4">Difficulty</th>
              <th className="pb-3 pr-4">Category</th>
              <th className="pb-3 pr-4">Status</th>
              <th className="pb-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {(data?.challenges ?? []).map((c) => (
              <tr key={c.id} className="border-b border-white/5">
                <td className="py-3 pr-4 font-semibold capitalize">{c.word}</td>
                <td className="py-3 pr-4 capitalize">{c.difficulty}</td>
                <td className="py-3 pr-4">{c.category}</td>
                <td className="py-3 pr-4">{c.status}</td>
                <td className="py-3">
                  {c.status === 'ACTIVE' && (
                    <Button size="sm" variant="ghost" onClick={() => disable.mutate(c.id)}>Disable</Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </GameCard>
    </div>
  );
}
