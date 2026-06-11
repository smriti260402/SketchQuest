export default function AuthAlert({ type = 'error', message }) {
  if (!message) return null;
  const styles =
    type === 'success'
      ? 'bg-success/15 border-success/40 text-green-200'
      : 'bg-red-500/15 border-red-500/40 text-red-200';

  return (
    <div className={`rounded-2xl border-2 px-4 py-3 text-sm font-medium animate-slide-up ${styles}`}>
      {message}
    </div>
  );
}
