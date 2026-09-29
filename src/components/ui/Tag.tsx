import type { HTMLAttributes, ReactNode } from 'react';

type TagProps = {
  children: ReactNode;
} & HTMLAttributes<HTMLSpanElement>;

/**
 * Small pill for a filter, a halte type, or a short mention.
 *
 * @example
 * <Tag>QR code</Tag>
 */
export function Tag({ children, className, ...props }: TagProps) {
  const classes = [
    'inline-flex items-center gap-1 rounded-full border-2 border-ink bg-paper px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap',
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
