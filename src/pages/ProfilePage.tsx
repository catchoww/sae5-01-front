import { useLocation } from 'wouter';
import { signOut } from '../auth/session';
import { APP_NAME } from '../brand';
import { Button } from '../components/ui/Button';

export function ProfilePage() {
  const [, navigate] = useLocation();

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
      <Button variant="paper" onClick={handleSignOut} className="mt-4 md:w-fit">
        Se déconnecter
      </Button>
    </>
  );
}
