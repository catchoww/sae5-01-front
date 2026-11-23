import { Fragment } from 'react';
import { useProfile } from '../../auth/useProfile';
import { initials } from '../../lib/exports';
import type { CrewMember } from '../../types/exports';

// The badges take these colors in turn, as on the mockup.
const badgeColors = ['bg-gold', 'bg-copper', 'bg-foam'];

const MAX_BADGES = 4;

const badge = 'grid size-8 place-items-center rounded-full border-2 border-ink text-xs font-bold';

type CrewMembersProps = {
  members: CrewMember[];
  className?: string;
};

/**
 * The members of a crew: their initials overlapping, then their names, the
 * player's own followed by « (toi) ». The badges only repeat the names, so
 * screen readers skip them.
 *
 * @example
 * <CrewMembers members={crew.members} />
 */
export function CrewMembers({ members, className }: CrewMembersProps) {
  const profileState = useProfile();
  const playerId = profileState.status === 'ready' ? profileState.profile.id : null;
  const othersCount = members.length - MAX_BADGES;

  return (
    <div className={['flex items-center gap-2.5', className].filter(Boolean).join(' ')}>
      <div aria-hidden="true" className="flex shrink-0 -space-x-2">
        {members.slice(0, MAX_BADGES).map((member, index) => (
          <span key={member.id} className={`${badge} ${badgeColors[index % badgeColors.length]}`}>
            {initials(member.firstName, member.lastNameInitial)}
          </span>
        ))}
        {othersCount > 0 && <span className={`${badge} bg-paper`}>+{othersCount}</span>}
      </div>
      <p className="min-w-0 text-sm font-semibold">
        {members.map((member, index) => (
          <Fragment key={member.id}>
            {index > 0 && ', '}
            {member.firstName} {member.lastNameInitial}.
            {member.id === playerId && <span className="font-normal text-ink-soft"> (toi)</span>}
          </Fragment>
        ))}
      </p>
    </div>
  );
}
