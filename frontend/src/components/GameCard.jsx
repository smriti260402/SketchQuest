export default function GameCard({
  children,
  className = '',
  glow = false,
  elevated = false,
  interactive = false,
  onClick,
  as: Component = 'div',
  style,
}) {
  const base = elevated ? 'panel-elevated' : glow ? 'panel-elevated glow-blue' : 'panel';
  const hover = interactive || onClick ? 'panel-interactive cursor-pointer' : '';

  return (
    <Component
      onClick={onClick}
      style={style}
      className={`${base} ${hover} p-6 ${className}`}
    >
      {children}
    </Component>
  );
}
