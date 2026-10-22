import { useEffect, useState } from 'react';
import type { Crew } from '../../types/exports';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

type CopyState = 'idle' | 'copied' | 'failed';

function memberCount(count: number): string {
  return count <= 1 ? `${count} membre` : `${count} membres`;
}

/** One crew of the player: its name, its members, and what they can do with it. */
export function CrewCard({ crew }: { crew: Crew }) {
  const [copy, setCopy] = useState<CopyState>('idle');

  // The "copied" message fades out on its own.
  useEffect(() => {
    if (copy !== 'copied') {
      return;
    }
    const timer = window.setTimeout(() => setCopy('idle'), 2500);
    return () => window.clearTimeout(timer);
  }, [copy]);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(crew.joinCode);
      setCopy('copied');
    } catch {
      // No clipboard access (blocked, or an insecure origin): the code stays readable above.
      setCopy('failed');
    }
  }

  return (
    <Card className="p-4 md:p-5">
      <h2 className="font-display text-2xl text-burgundy">{crew.name}</h2>
      <p className="mt-1 text-sm font-semibold text-ink-soft">{memberCount(crew.members.length)}</p>
      <p className="mt-2">
        {crew.members.map((member) => `${member.firstName} ${member.lastNameInitial}.`).join(', ')}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <p>
          Code : <strong className="font-mono text-lg tracking-widest">{crew.joinCode}</strong>
        </p>
        <Button variant="paper" onClick={copyCode}>
          Copier le code
        </Button>
      </div>
      <p role="status" className="mt-2 min-h-6 text-sm font-semibold">
        {copy === 'copied' && 'Code copié !'}
        {copy === 'failed' && 'Copie impossible : note le code à la main.'}
      </p>
    </Card>
  );
}
