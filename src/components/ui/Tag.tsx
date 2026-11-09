import type { HTMLAttributes, ReactNode } from 'react';

const tones = {
  paper: 'border-ink bg-paper text-ink',
  sea: 'border-sea bg-sea text-paper',
} as const;

type TagProps = {
  children: ReactNode;
  tone?: keyof typeof tones;
} & HTMLAttributes<HTMLSpanElement>;

/**
 * Small pill for a filter, a halte type, or a short mention.
 *
 * @example
 * <Tag>QR code</Tag>
 * <Tag tone="sea">toi</Tag>
 */
export function Tag({ children, tone = 'paper', className, ...props }: TagProps) {
  const classes = [
    'inline-flex items-center gap-1 rounded-full border-2 px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap',
    tones[tone],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span className={classes} {...props}>
      {children}
    </span>
  );
}
