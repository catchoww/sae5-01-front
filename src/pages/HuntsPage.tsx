import sealImg from '../assets/illustrations/seal.webp';
import { useProfile } from '../auth/useProfile';
import { APP_NAME } from '../brand';
import { Chip } from '../components/game/Chip';
import { PageTitle } from '../components/game/PageTitle';

/**
 * Seals won, on phones only: from md: up, the header of the layout shows them.
 * Until the profile arrives, the count stays invisible but keeps the chip at its size.
 */
function SealCounter() {
  const profileState = useProfile();
  const profile = profileState.status === 'ready' ? profileState.profile : null;
  const count = profile?.sealCount ?? 0;
  const word = count <= 1 ? 'sceau' : 'sceaux';

  return (
    <Chip
      href="/profile"
      aria-label={profile ? `${count} ${word} ${count <= 1 ? 'gagné' : 'gagnés'}` : 'Sceaux gagnés'}
      className="shrink-0 self-end md:hidden"
    >
      <img
        src={sealImg}
        alt=""
        width={26}
        height={26}
        draggable={false}
        className="size-6.5 select-none"
      />
      <span className={profile ? undefined : 'invisible'}>
        {count} {word}
      </span>
    </Chip>
  );
}

/**
 * First tab of the player. Sample data until the screen loads its hunts from the API.
 *
 * @example
 * <Route path="/hunts" component={HuntsPage} />
 */
export function HuntsPage() {
  return (
    <div className="flex flex-1 flex-col">
      <title>{`Chasses · ${APP_NAME}`}</title>
      <div className="mt-3 flex items-center justify-between gap-4 md:mt-0">
        <PageTitle>Chasses</PageTitle>
        <SealCounter />
      </div>
    </div>
  );
}
