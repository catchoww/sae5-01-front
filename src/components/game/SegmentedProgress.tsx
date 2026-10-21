type SegmentedProgressProps = {
  total: number;
  current: number;
  className?: string;
};

export function SegmentedProgress({ total, current, className = '' }: SegmentedProgressProps) {
  return (
    <div
      role="img"
      aria-label={`Halte ${current} sur ${total}`}
      className={`flex w-full gap-1.5 ${className}`}
    >
      {Array.from({ length: total }, (_, i) => {
        const step = i + 1;
        const tone =
          step < current ? 'bg-burgundy' : step === current ? 'bg-vermilion' : 'bg-paper/55';
        return (
          <span
            key={step}
            aria-hidden="true"
            className={`h-3 flex-1 rounded-full border-2 border-ink ${tone}`}
          />
        );
      })}
    </div>
  );
}
