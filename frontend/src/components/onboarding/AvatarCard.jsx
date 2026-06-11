export default function AvatarCard({ avatar, selected, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(avatar.id)}
      className={`group relative flex flex-col items-center rounded-3xl border-2 p-4 transition-all duration-300 ${
        selected
          ? 'border-reward bg-reward/10 scale-105 card-glow'
          : 'border-white/10 bg-card/80 hover:border-primary/40 hover:scale-[1.02]'
      }`}
    >
      {selected ? (
        <span className="absolute -top-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full bg-reward text-sm font-bold text-slate-900 shadow-lg">
          ✓
        </span>
      ) : null}
      <img
        src={avatar.image}
        alt={avatar.name}
        className="h-20 w-20 rounded-2xl bg-background/50 p-1 transition-transform group-hover:scale-110"
      />
      <h3 className="mt-3 font-display font-bold text-text">{avatar.name}</h3>
      <p className="text-xs text-text/50 text-center mt-1 leading-snug">{avatar.description}</p>
    </button>
  );
}
