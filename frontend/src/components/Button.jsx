import { motion } from 'framer-motion';

const variants = {
  primary:
    'bg-primary text-white hover:bg-primary/90 shadow-[0_4px_24px_rgba(77,125,255,0.25)]',
  secondary:
    'bg-secondary/20 text-secondary border border-secondary/30 hover:bg-secondary/30',
  accent:
    'bg-accent/15 text-accent border border-accent/30 hover:bg-accent/25',
  outline:
    'border border-border text-text bg-transparent hover:bg-white/5 hover:border-primary/30',
  ghost: 'text-muted hover:text-text hover:bg-white/5',
  success: 'bg-success/15 text-success border border-success/30 hover:bg-success/25',
  danger: 'bg-error/10 text-error border border-error/20 hover:bg-error/20',
};

const sizes = {
  sm: 'px-4 py-2 text-sm rounded-lg gap-1.5',
  md: 'px-5 py-2.5 text-sm rounded-xl gap-2',
  lg: 'px-7 py-3.5 text-base rounded-xl gap-2',
  xl: 'px-8 py-4 text-base rounded-2xl gap-2.5 font-semibold',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  loading = false,
  disabled,
  ...props
}) {
  return (
    <motion.button
      type="button"
      whileHover={disabled || loading ? {} : { scale: 1.02 }}
      whileTap={disabled || loading ? {} : { scale: 0.98 }}
      transition={{ duration: 0.15 }}
      className={`inline-flex items-center justify-center font-semibold transition-colors duration-150 disabled:opacity-40 disabled:pointer-events-none ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : null}
      {children}
    </motion.button>
  );
}
