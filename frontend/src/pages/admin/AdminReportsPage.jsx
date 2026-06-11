import GameCard from '../../components/GameCard';
import Button from '../../components/Button';
import { getReportUrl } from '../../services/adminService';
import { getAccessToken } from '../../utils/storage';

const REPORTS = [
  { type: 'users', label: 'Users Report' },
  { type: 'gameplay', label: 'Gameplay Report' },
  { type: 'economy', label: 'Economy Report' },
  { type: 'challenges', label: 'Challenges Report' },
  { type: 'ai', label: 'AI Recognition Report' },
];

async function downloadReport(type, format) {
  const token = getAccessToken();
  const res = await fetch(getReportUrl(type, format), {
    headers: { Authorization: `Bearer ${token}` },
  });
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${type}-report.${format === 'xlsx' ? 'xlsx' : 'csv'}`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AdminReportsPage() {
  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="font-display text-3xl font-bold text-gradient">Reports</h1>
      <p className="text-text/60 text-sm">Export operational data as CSV or Excel-compatible files.</p>
      <div className="space-y-3">
        {REPORTS.map((r) => (
          <GameCard key={r.type} className="flex items-center justify-between gap-4">
            <span className="font-semibold">{r.label}</span>
            <div className="flex gap-2">
              <Button size="sm" variant="ghost" onClick={() => downloadReport(r.type, 'csv')}>CSV</Button>
              <Button size="sm" variant="primary" onClick={() => downloadReport(r.type, 'xlsx')}>Excel</Button>
            </div>
          </GameCard>
        ))}
      </div>
    </div>
  );
}
