import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as adminApi from '../../services/adminService';
import LoadingSpinner from '../../components/LoadingSpinner';
import GameCard from '../../components/GameCard';
import Button from '../../components/Button';

export default function AdminUsersPage() {
  const [search, setSearch] = useState('');
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', search],
    queryFn: () => adminApi.fetchUsers({ search: search || undefined }),
  });

  const suspend = useMutation({
    mutationFn: adminApi.suspendUser,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-users'] }),
  });

  const reactivate = useMutation({
    mutationFn: adminApi.reactivateUser,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-users'] }),
  });

  if (isLoading) return <LoadingSpinner message="Loading users..." />;

  return (
    <div className="space-y-6 max-w-6xl">
      <h1 className="font-display text-3xl font-bold text-gradient">User Management</h1>
      <input
        type="search"
        placeholder="Search username or email..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full max-w-md rounded-xl bg-background/60 border border-white/10 px-4 py-2"
      />
      <GameCard className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-text/50 text-left border-b border-white/10">
              <th className="pb-3 pr-4">Username</th>
              <th className="pb-3 pr-4">Email</th>
              <th className="pb-3 pr-4">Level</th>
              <th className="pb-3 pr-4">XP</th>
              <th className="pb-3 pr-4">Status</th>
              <th className="pb-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {(data?.users ?? []).map((u) => (
              <tr key={u.id} className="border-b border-white/5">
                <td className="py-3 pr-4">
                  <Link to={`/admin/users/${u.id}`} className="text-primary hover:underline font-semibold">
                    {u.username}
                  </Link>
                </td>
                <td className="py-3 pr-4 text-text/70">{u.email}</td>
                <td className="py-3 pr-4">{u.playerLevel}</td>
                <td className="py-3 pr-4">{u.xp}</td>
                <td className="py-3 pr-4">
                  <span className={u.status === 'ACTIVE' ? 'text-success' : 'text-warning'}>{u.status}</span>
                </td>
                <td className="py-3 flex gap-2">
                  {u.status === 'ACTIVE' ? (
                    <Button size="sm" variant="ghost" onClick={() => suspend.mutate(u.id)}>Suspend</Button>
                  ) : (
                    <Button size="sm" variant="primary" onClick={() => reactivate.mutate(u.id)}>Reactivate</Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-text/50 text-sm mt-4">{data?.total ?? 0} users total</p>
      </GameCard>
    </div>
  );
}
