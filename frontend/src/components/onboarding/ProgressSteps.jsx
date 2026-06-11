export default function ProgressSteps({ current, total = 4 }) {
  return (
    <div className="flex items-center justify-center gap-2 mb-8">
      {Array.from({ length: total }, (_, i) => (
        <div
          key={i}
          className={`h-2 rounded-full transition-all duration-500 ${
            i + 1 <= current
              ? 'w-10 bg-gradient-to-r from-primary to-secondary'
              : i + 1 === current + 0.5
                ? 'w-6 bg-primary/40'
                : 'w-3 bg-white/10'
          }`}
        />
      ))}
    </div>
  );
}
