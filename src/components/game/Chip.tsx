import type { AnchorHTMLAttributes, HTMLAttributes, ReactNode } from 'react';

const base =
  'inline-flex items-center gap-2 rounded-field border-3 border-ink bg-paper px-3 py-1.5 font-sans text-[15px] font-bold text-ink shadow-sticker-sm';

type ChipProps = { children: ReactNode; className?: string } & (
  | ({ href: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'children'>)
  | ({ href?: undefined } & Omit<HTMLAttributes<HTMLSpanElement>, 'className' | 'children'>)
);

export function Chip({ children, className = '', href, ...rest }: ChipProps) {
  const cls = `${base} ${href ? 'cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-vermilion' : ''} ${className}`;
  if (href) {
    return (
      <a href={href} className={cls} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {children}
      </a>
    );
  }
  return (
    <span className={cls} {...(rest as HTMLAttributes<HTMLSpanElement>)}>
      {children}
    </span>
  );
}
