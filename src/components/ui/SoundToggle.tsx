import { useSoundtrack } from '../../audio/useSoundtrack';
import { SoundOffIcon } from '../icons/SoundOffIcon';
import { SoundOnIcon } from '../icons/SoundOnIcon';
import { IconButton } from './IconButton';

/**
 * Turns the background soundtrack on or off. The label stays the same and
 * aria-pressed carries the state, as for any toggle button.
 *
 * @example
 * <SoundToggle className="ml-auto" />
 */
export function SoundToggle({ className }: { className?: string }) {
  const [on, setOn] = useSoundtrack();

  return (
    <IconButton
      aria-label="Musique de fond"
      aria-pressed={on}
      title={on ? 'Couper la musique' : 'Mettre la musique'}
      onClick={() => setOn(!on)}
      className={className}
    >
      {on ? <SoundOnIcon className="size-6" /> : <SoundOffIcon className="size-6" />}
    </IconButton>
  );
}
