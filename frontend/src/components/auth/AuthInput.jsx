export default function AuthInput({
  label,
  id,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  autoComplete,
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium text-text">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className={`w-full px-4 py-3 rounded-xl bg-surface border text-text placeholder:text-muted/60 transition-all duration-150 outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 ${
          error ? 'border-error/50' : 'border-border'
        }`}
      />
      {error && <p className="text-xs text-error font-medium">{error}</p>}
    </div>
  );
}
