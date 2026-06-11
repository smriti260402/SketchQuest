export const DIFFICULTY_STYLES = {
  easy: { label: 'Easy', color: 'bg-success/20 text-success border-success/40', ring: 'ring-success/30' },
  medium: { label: 'Medium', color: 'bg-blue-500/20 text-blue-400 border-blue-500/40', ring: 'ring-blue-500/30' },
  hard: { label: 'Hard', color: 'bg-orange-500/20 text-orange-400 border-orange-500/40', ring: 'ring-orange-500/30' },
  expert: { label: 'Expert', color: 'bg-red-500/20 text-red-400 border-red-500/40', ring: 'ring-red-500/30' },
};

export function getDifficultyStyle(difficulty) {
  return DIFFICULTY_STYLES[difficulty?.toLowerCase()] || DIFFICULTY_STYLES.easy;
}
