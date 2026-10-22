import type { Crew } from '../../types/exports';
import { Card } from '../ui/Card';

function memberCount(count: number): string {
  return count <= 1 ? `${count} membre` : `${count} membres`;
}

/** One crew of the player: its name, its members, and what they can do with it. */
export function CrewCard({ crew }: { crew: Crew }) {
  return (
    <Card className="p-4 md:p-5">
      <h2 className="font-display text-2xl text-burgundy">{crew.name}</h2>
      <p className="mt-1 text-sm font-semibold text-ink-soft">{memberCount(crew.members.length)}</p>
      <p className="mt-2">
        {crew.members.map((member) => `${member.firstName} ${member.lastNameInitial}.`).join(', ')}
      </p>
    </Card>
  );
}
