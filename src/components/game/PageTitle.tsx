import type { ElementType, ReactNode } from 'react';

type PageTitleProps = {
  children: ReactNode;
  as?: ElementType;
  tone?: 'burgundy' | 'light';
  className?: string;
};

export function PageTitle({
  children,
  as: Tag = 'h1',
  tone = 'burgundy',
  className = '',
}: PageTitleProps) {
  const color =
    tone === 'burgundy'
      ? 'text-burgundy'
      : 'text-cream-btn [-webkit-text-stroke:1px_var(--color-ink)] [paint-order:stroke_fill]';
  return (
    <Tag className={`inline-block font-display text-[34px] leading-tight ${color} ${className}`}>
      <span className="block">{children}</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 200 8"
        preserveAspectRatio="none"
        className="mt-1 block h-2 w-full"
        fill="none"
      >
        <path
          d="M2 4c10-5 14 5 24 0s14 5 24 0 14 5 24 0 14 5 24 0 14 5 24 0 14 5 24 0 14 5 24 0 14 5 20 0"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </Tag>
  );
}
