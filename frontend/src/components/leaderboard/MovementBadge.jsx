export default function MovementBadge({ movement }) {
  if (!movement || movement.direction === 'same') {
    return <span className="text-text/30 text-xs font-mono">▬</span>;
  }
  if (movement.direction === 'up') {
    return (
      <span className="text-success text-xs font-bold font-mono">
        ▲ +{movement.change}
      </span>
    );
  }
  return (
    <span className="text-danger text-xs font-bold font-mono">
      ▼ -{movement.change}
    </span>
  );
}
