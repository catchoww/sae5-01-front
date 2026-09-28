import type { HTMLAttributes, ReactNode } from 'react';

type CardProps = {
  flat?: boolean;
  children: ReactNode;
} & HTMLAttributes<HTMLDivElement>;

/**
 * Sticker card: ink border, paper background, hard offset shadow.
 *
 * @example
 * <Card>Contenu</Card>
 * <Card flat>Bloc imbriqué</Card>
 */
export function Card({ flat = false, className, children, ...props }: CardProps) {
  const classes = [
    'border-3 border-ink bg-paper',
    flat ? 'rounded-field' : 'rounded-card shadow-sticker',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
}
