import { useId } from 'react';
import { useLocation } from 'wouter';
import { signOut } from '../auth/session';
import { useSession } from '../auth/useSession';
import { APP_NAME } from '../brand';
import { Button } from '../components/ui/Button';

const CREATOR_URL = import.meta.env.VITE_CREATOR_URL;

export function ProfilePage() {
  const [, navigate] = useLocation();
  const session = useSession();
  const isDesigner = session?.roles.includes('ROLE_CREATOR') ?? false;
  const creatorHintId = useId();

  function handleSignOut() {
    // Leave the protected pages first, otherwise the guard would add ?next=/profile.
    navigate('/login', { replace: true });
    signOut();
  }

  return (
    <>
      <title>{`Profil · ${APP_NAME}`}</title>
      <h1 className="font-display text-3xl text-burgundy md:text-4xl">Profil</h1>
      <Button variant="paper" href="/crews" className="mt-6 md:w-fit">
        Mes équipages
      </Button>
      <div className="mt-4 flex flex-col gap-1.5 md:w-fit">
        <Button variant="paper" href={CREATOR_URL} outsideApp aria-describedby={creatorHintId}>
          {isDesigner ? 'Espace concepteur' : 'Créer une chasse'}
        </Button>
        <p id={creatorHintId} className="text-sm text-ink-soft md:max-w-80">
          L’espace concepteur te redemande de te connecter, avec la même adresse et le même mot de
          passe.
        </p>
      </div>
      <Button variant="paper" onClick={handleSignOut} className="mt-4 md:w-fit">
        Se déconnecter
      </Button>
    </>
  );
}
