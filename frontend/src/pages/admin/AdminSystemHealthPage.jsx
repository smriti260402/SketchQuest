import { useQuery } from '@tanstack/react-query';
import * as adminApi from '../../services/adminService';
import LoadingSpinner from '../../components/LoadingSpinner';
import GameCard from '../../components/GameCard';

function StatusBadge({ ok, label }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold ${
        ok ? 'bg-success/20 text-success' : 'bg-danger/20 text-danger'
      }`}
    >
      <span className={`h-2 w-2 rounded-full ${ok ? 'bg-success' : 'bg-danger'}`} />
      {label}
    </span>
  );
}

function ChecklistItem({ label, passed }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-white/10 last:border-0">
      <span className="text-text/80">{label}</span>
      <StatusBadge ok={passed} label={passed ? 'Pass' : 'Fail'} />
    </div>
  );
}

export default function AdminSystemHealthPage() {
  const healthQuery = useQuery({
    queryKey: ['admin-system-health'],
    queryFn: adminApi.fetchSystemHealth,
    refetchInterval: 30_000,
  });

  const checklistQuery = useQuery({
    queryKey: ['admin-production-checklist'],
    queryFn: adminApi.fetchProductionChecklist,
    refetchInterval: 60_000,
  });

  if (healthQuery.isLoading || checklistQuery.isLoading) {
    return <LoadingSpinner message="Loading system health..." />;
  }

  const health = healthQuery.data ?? {};
  const checklist = checklistQuery.data ?? {};
  const system = health.system ?? {};
  const latency = health.apiLatency ?? {};

  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h1 className="font-display text-3xl font-bold text-gradient">System Health</h1>
        <p className="text-text/50 mt-1">Production readiness monitoring and infrastructure status</p>
      </div>

      <GameCard>
        <h2 className="font-bold text-lg mb-4">Production Checklist</h2>
        <ChecklistItem label="Database Connected" passed={checklist.databaseConnected} />
        <ChecklistItem label="Redis Connected" passed={checklist.redisConnected} />
        <ChecklistItem label="AI Service Online" passed={checklist.aiServiceOnline} />
        <ChecklistItem label="Recognition Service Online" passed={checklist.recognitionServiceOnline} />
        <ChecklistItem label="Sentry Enabled" passed={checklist.sentryEnabled} />
        <ChecklistItem label="Backups Enabled" passed={checklist.backupsEnabled} />
        <ChecklistItem label="HTTPS Enabled" passed={checklist.httpsEnabled} />
        <ChecklistItem label="CORS Configured" passed={checklist.corsConfigured} />
        <ChecklistItem label="JWT Secret Configured" passed={checklist.jwtSecretConfigured} />
        <ChecklistItem label="Refresh Secret Configured" passed={checklist.refreshSecretConfigured} />
        <div className="mt-4 pt-4 border-t border-white/10">
          <StatusBadge
            ok={checklist.allPassed}
            label={checklist.allPassed ? 'Production Ready' : 'Not Production Ready'}
          />
        </div>
      </GameCard>

      <div className="grid md:grid-cols-2 gap-4">
        <GameCard>
          <h2 className="font-bold mb-4">Service Status</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span>API</span><StatusBadge ok={health.status === 'healthy'} label={health.status} /></div>
            <div className="flex justify-between"><span>Database</span><StatusBadge ok={health.database === 'connected'} label={health.database} /></div>
            <div className="flex justify-between"><span>Redis</span><StatusBadge ok={health.redis === 'connected' || health.redis === 'not_configured'} label={health.redis} /></div>
            <div className="flex justify-between"><span>AI Service</span><StatusBadge ok={health.aiService === 'connected'} label={health.aiService} /></div>
            <div className="flex justify-between"><span>Recognition</span><StatusBadge ok={health.recognitionService === 'connected'} label={health.recognitionService} /></div>
            <div className="flex justify-between"><span>Sentry</span><StatusBadge ok={health.sentry === 'enabled'} label={health.sentry} /></div>
          </div>
        </GameCard>

        <GameCard>
          <h2 className="font-bold mb-4">API Latency</h2>
          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <p className="text-text/50 text-sm">Average</p>
              <p className="text-2xl font-bold text-primary">{latency.avgMs ?? 0}ms</p>
            </div>
            <div>
              <p className="text-text/50 text-sm">P95</p>
              <p className="text-2xl font-bold text-accent">{latency.p95Ms ?? 0}ms</p>
            </div>
            <div className="col-span-2">
              <p className="text-text/50 text-sm">Samples</p>
              <p className="text-lg font-semibold">{latency.samples ?? 0}</p>
            </div>
          </div>
        </GameCard>
      </div>

      <GameCard>
        <h2 className="font-bold mb-4">Server Metrics</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
          <div>
            <p className="text-text/50">CPU Cores</p>
            <p className="font-bold text-lg">{system.cpuCount ?? '—'}</p>
          </div>
          <div>
            <p className="text-text/50">Memory (RSS)</p>
            <p className="font-bold text-lg">{system.memory?.rssMb ?? '—'} MB</p>
          </div>
          <div>
            <p className="text-text/50">Heap Used</p>
            <p className="font-bold text-lg">{system.memory?.heapUsedMb ?? '—'} MB</p>
          </div>
          <div>
            <p className="text-text/50">System Memory Used</p>
            <p className="font-bold text-lg">{system.memory?.systemUsedPercent ?? '—'}%</p>
          </div>
          <div>
            <p className="text-text/50">Uptime</p>
            <p className="font-bold text-lg">{system.uptimeSeconds ?? '—'}s</p>
          </div>
          <div>
            <p className="text-text/50">Node</p>
            <p className="font-bold text-lg">{system.nodeVersion ?? '—'}</p>
          </div>
        </div>
      </GameCard>
    </div>
  );
}
