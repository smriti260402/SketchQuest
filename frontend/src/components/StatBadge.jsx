export default function StatBadge({ icon: Icon, label, value, accent = 'primary', className = '' }) {
  const accents = {
    primary: 'text-primary',
    accent: 'text-accent',
    success: 'text-success',
    warning: 'text-warning',
    secondary: 'text-secondary',
  };

  return (
    <div className={`panel px-4 py-3 ${className}`}>
      <div className="flex items-center gap-2 text-muted text-xs font-medium uppercase tracking-wider mb-1">
        {Icon && <Icon size={14} strokeWidth={2} />}
        {label}
      </div>
      <p className={`font-display text-xl font-bold ${accents[accent] || accents.primary}`}>{value}</p>
    </div>
  );
}
