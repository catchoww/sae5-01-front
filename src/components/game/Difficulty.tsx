type DifficultyProps = {
  level: 1 | 2 | 3;
  className?: string;
};

function Knot({ filled }: { filled: boolean }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      className={filled ? 'text-burgundy' : 'text-ink/25'}
    >
      <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function Difficulty({ level, className = '' }: DifficultyProps) {
  return (
    <span
      role="img"
      aria-label={`Difficulté ${level} sur 3`}
      className={`inline-flex items-center gap-1 ${className}`}
    >
      {[1, 2, 3].map((n) => (
        <Knot key={n} filled={n <= level} />
      ))}
    </span>
  );
}
