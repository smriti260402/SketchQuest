import { Link } from 'react-router-dom';

export function LogoMark({ size = 40, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-hidden
    >
      <rect width="48" height="48" rx="12" fill="#12172E" />
      <path
        d="M14 34 C14 22 22 16 30 18 C38 20 39 30 33 34 C28 37 22 35 19 31"
        stroke="#4D7DFF"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M19 31 L25 25 L31 28"
        stroke="#3FD9FF"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        opacity="0.85"
      />
      <circle cx="33" cy="20" r="1.5" fill="#8B5CFF" />
      <circle cx="36" cy="24" r="1" fill="#4D7DFF" opacity="0.7" />
    </svg>
  );
}

export default function Logo({ to = '/', showTagline = false, compact = false, className = '' }) {
  const content = (
    <div className={`flex items-center gap-3 ${className}`}>
      <LogoMark size={compact ? 32 : 40} />
      {!compact && (
        <div className="flex flex-col">
          <span className="font-display text-lg font-bold tracking-tight text-text leading-tight">
            SketchQuest <span className="text-primary">AI</span>
          </span>
          {showTagline && (
            <span className="text-[11px] font-medium text-muted tracking-wide uppercase">
              Decode. Draw. Conquer.
            </span>
          )}
        </div>
      )}
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="group inline-flex transition-opacity duration-150 hover:opacity-90">
        {content}
      </Link>
    );
  }

  return content;
}
