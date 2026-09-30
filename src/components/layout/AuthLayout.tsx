import type { ReactNode } from 'react';
import { BackIcon } from '../icons/BackIcon';
import { IconButton } from '../ui/IconButton';
import { Wave } from './Wave';

type AuthLayoutProps = {
  title: string;
  subtitle: string;
  /** Decorative picture drawn on the sea band, positioned by the page. */
  illustration: ReactNode;
  /** Height of the sea band on phones and tablets, e.g. `h-52 md:h-64`. */
  seaClassName: string;
  children: ReactNode;
};

/**
 * Frame of the sign-in and sign-up screens: a sea band with an illustration
 * and a back button over the form. From lg: up the sea becomes the left half
 * of the screen and the form is centred in the right half.
 */
export function AuthLayout({
  title,
  subtitle,
  illustration,
  seaClassName,
  children,
}: AuthLayoutProps) {
  return (
    <div className="surface-paper flex min-h-dvh flex-col lg:flex-row">
      <div
        className={`surface-sea relative shrink-0 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-1/2 lg:items-center lg:justify-center ${seaClassName}`}
      >
        <IconButton
          href="/"
          aria-label="Retour à l'accueil"
          className="absolute top-[calc(env(safe-area-inset-top)+1rem)] left-4 z-20"
        >
          <BackIcon className="size-6" />
        </IconButton>
        {illustration}
        <Wave className="absolute inset-x-0 -bottom-px h-5.5 w-full lg:hidden" />
      </div>

      <main className="flex flex-1 flex-col px-5 pt-6 pb-safe-8 md:px-10 lg:justify-center lg:px-16 lg:py-12">
        <div className="mx-auto w-full max-w-md">
          <h1 className="font-display text-3xl text-burgundy md:text-4xl">{title}</h1>
          <p className="mt-1 font-hand text-xl text-sea">{subtitle}</p>
          {children}
        </div>
      </main>
    </div>
  );
}
