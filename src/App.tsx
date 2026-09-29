import type { ReactNode } from 'react';
import { Button } from './components/ui/Button';
import { Card } from './components/ui/Card';
import { Field } from './components/ui/Field';
import { Tag } from './components/ui/Tag';
import { Notice } from './components/ui/Notice';
import { IconButton } from './components/ui/IconButton';
import { Pips } from './components/ui/Pips';
import { RecenterIcon } from './components/icons/RecenterIcon';
import { BackIcon } from './components/icons/BackIcon';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-label uppercase text-ink-soft">{title}</h2>
      <div className="flex flex-wrap items-start gap-3">{children}</div>
    </section>
  );
}

function App() {
  return (
    <main className="surface-paper flex flex-col gap-8 p-6">
      <Section title="Button">
        <Button variant="primary">Primary</Button>
        <Button variant="gold">Gold</Button>
        <Button variant="paper">Paper</Button>
        <Button variant="sea">Sea</Button>
        <Button variant="danger">Danger</Button>
        <Button variant="primary" href="/somewhere">
          Link
        </Button>
      </Section>

      <Section title="Card">
        <Card className="w-64 p-4">
          Carte sticker
          <Card flat className="mt-3 p-3">
            Bloc imbriqué
          </Card>
        </Card>
      </Section>

      <Section title="Field">
        <Field
          label="Adresse universitaire"
          type="email"
          placeholder="prenom.nom@etudiant.fr"
          className="w-72"
        />
        <Field
          label="Mot de passe"
          type="password"
          error="Mot de passe incorrect."
          className="w-72"
        />
      </Section>

      <Section title="Tag">
        <Tag>QR code</Tag>
        <Tag>Choix</Tag>
        <Tag>Carte réelle · Google Maps</Tag>
      </Section>

      <Section title="Notice">
        <Notice variant="info" className="w-80">
          La chasse reprend depuis le dernier point sauvegardé.
        </Notice>
        <Notice variant="error" className="w-80">
          Adresse ou mot de passe incorrect.
        </Notice>
      </Section>

      <Section title="IconButton">
        <IconButton aria-label="Revenir en arrière">
          <BackIcon className="size-5" />
        </IconButton>
        <IconButton aria-label="Recentrer sur ma position">
          <RecenterIcon className="size-5" />
        </IconButton>
        <IconButton aria-label="Zoomer" className="text-xl font-bold">
          +
        </IconButton>
        <IconButton aria-label="Dézoomer" className="text-xl font-bold">
          &minus;
        </IconButton>
      </Section>

      <Section title="Pips">
        <Pips total={7} current={4} />
      </Section>
    </main>
  );
}

export default App;
