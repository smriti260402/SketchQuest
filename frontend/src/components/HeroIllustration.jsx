export default function HeroIllustration({ className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <div className="absolute -inset-8 rounded-full bg-gradient-to-br from-primary/30 via-secondary/20 to-reward/20 blur-3xl animate-pulse-glow" />
      <svg
        viewBox="0 0 400 320"
        className="relative w-full max-w-md animate-float drop-shadow-2xl"
        aria-hidden
      >
        <defs>
          <linearGradient id="sq-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="50%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#FBBF24" />
          </linearGradient>
        </defs>
        <rect x="40" y="180" width="320" height="100" rx="16" fill="#1E293B" stroke="url(#sq-grad)" strokeWidth="3" />
        <path
          d="M80 200 Q120 120 200 140 T320 200"
          fill="none"
          stroke="url(#sq-grad)"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="120" cy="160" r="24" fill="#6366F1" opacity="0.8" />
        <circle cx="200" cy="150" r="28" fill="#8B5CF6" />
        <circle cx="280" cy="170" r="20" fill="#FBBF24" />
        <rect x="160" y="60" width="80" height="50" rx="12" fill="#1E293B" stroke="#6366F1" strokeWidth="2" />
        <text x="200" y="92" textAnchor="middle" fill="#F8FAFC" fontSize="14" fontFamily="system-ui">
          AI?
        </text>
        <path d="M200 110 L200 140" stroke="#22C55E" strokeWidth="3" strokeDasharray="4 4" />
        <polygon points="200,50 220,90 180,90" fill="#FBBF24" />
        <text x="200" y="280" textAnchor="middle" fill="#94A3B8" fontSize="12" fontFamily="system-ui">
          ✏️ Your sketch · 🤖 AI judges
        </text>
      </svg>
    </div>
  );
}
