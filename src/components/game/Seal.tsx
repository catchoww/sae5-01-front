import sealImg from '../../assets/illustrations/seal.webp';

type SealProps = {
  size?: number;
  letter?: string | null;
  empty?: boolean;
  className?: string;
};

export function Seal({ size = 48, letter = null, empty = false, className = '' }: SealProps) {
  if (empty) {
    return (
      <svg
        viewBox="0 0 100 100"
        width={size}
        height={size}
        aria-hidden="true"
        className={`shrink-0 text-ink/30 ${className}`}
      >
        <circle
          cx="50"
          cy="50"
          r="46"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeDasharray="8 7"
        />
      </svg>
    );
  }

  return (
    <span
      role="img"
      aria-label={letter ? `Sceau ${letter}` : "Sceau de l'IUT de Reims"}
      style={{ width: size, height: size }}
      className={`relative inline-grid shrink-0 place-items-center ${className}`}
    >
      <img
        src={sealImg}
        alt=""
        width={size}
        height={size}
        className="absolute inset-0 size-full object-contain"
      />
      {letter && (
        <span
          aria-hidden="true"
          style={{ fontSize: size * 0.5 }}
          className="relative font-display leading-none text-seal-letter"
        >
          {letter}
        </span>
      )}
    </span>
  );
}
