import shipImg from '../../assets/illustrations/ship.webp';
import type { Crew } from '../../types/exports';
import { BackLink } from '../layout/BackLink';
import { Wave } from '../layout/Wave';

function countOf(count: number, word: string): string {
  return `${count} ${word}${count > 1 ? 's' : ''}`;
}

type CrewsHeaderProps = {
  /** `null` until the crews are loaded: the counts stay empty. */
  crews: Crew[] | null;
  caveatLine: string;
};

/**
 * Top of « Mes équipages ». On phones a sea header with the ship floating on
 * it; from md: up the title sits on the paper under the app's own header,
 * the ship beside it. From lg: up the page shows the ship and the Caveat
 * line next to the forms instead.
 *
 * @example
 * <CrewsHeader crews={crews} caveatLine="chacun joue à son rythme !" />
 */
export function CrewsHeader({ crews, caveatLine }: CrewsHeaderProps) {
  // A player sailing in two crews is one sailor.
  const sailors = new Set(crews?.flatMap((crew) => crew.members.map((member) => member.id)));

  return (
    <>
      <header className="relative px-4 pt-[calc(env(safe-area-inset-top)+0.75rem)] pb-12 max-md:surface-sea max-md:wave-edge-bottom md:p-0">
        <BackLink href="/profile">Profil</BackLink>
        <img
          src={shipImg}
          alt=""
          width={768}
          height={788}
          draggable={false}
          className="absolute right-3 bottom-5 w-24 animate-bob select-none md:top-0 md:right-6 md:bottom-auto md:w-36 lg:hidden"
        />
        <h1 className="relative mt-3 font-display text-[30px] leading-tight text-paper text-shadow-[2px_2px_0_var(--color-ink)] md:mt-2 md:text-5xl md:text-burgundy md:text-shadow-none">
          Mes équipages
        </h1>
        <p className="relative mt-1 min-h-6 font-semibold text-foam md:text-ink-soft">
          {crews && `${countOf(crews.length, 'équipage')} · ${countOf(sailors.size, 'matelot')}`}
        </p>
        <Wave className="absolute inset-x-0 bottom-0 h-5.5 w-full md:hidden" />
      </header>
      <p className="mt-3 px-4 font-hand text-xl text-balance text-sea md:mt-1 md:px-0 md:text-2xl lg:hidden">
        {caveatLine}
      </p>
    </>
  );
}
