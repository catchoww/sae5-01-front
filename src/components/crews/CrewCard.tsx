import type { Crew } from '../../types/exports';
import { CrewIcon } from '../icons/CrewIcon';
import { Card } from '../ui/Card';
import { Tag } from '../ui/Tag';
import { CrewCode } from './CrewCode';
import { CrewMembers } from './CrewMembers';
import { LeaveCrew } from './LeaveCrew';

function memberCount(count: number): string {
  return count <= 1 ? `${count} membre` : `${count} membres`;
}

/**
 * One crew of the player: its name, its members, the code to share and the
 * way out. From md: up « Quitter l'équipage » sits at the end of the code's
 * row, and from lg: up, in a card half as wide, under it.
 */
export function CrewCard({ crew, onLeft }: { crew: Crew; onLeft: (crewId: number) => void }) {
  return (
    <Card className="h-full p-4 md:p-5">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 md:justify-start">
        <h2 className="font-display text-2xl text-burgundy">{crew.name}</h2>
        <Tag>
          <CrewIcon className="size-4" />
          {memberCount(crew.members.length)}
        </Tag>
      </div>
      <CrewMembers members={crew.members} className="mt-3" />
      <div className="mt-4 flex flex-col gap-2 md:flex-row md:flex-wrap md:items-center md:gap-x-4 md:gap-y-3">
        <CrewCode code={crew.joinCode} />
        <LeaveCrew crew={crew} onLeft={onLeft} className="md:ml-auto lg:ml-0 lg:basis-full" />
      </div>
    </Card>
  );
}
