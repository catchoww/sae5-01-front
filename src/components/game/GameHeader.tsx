import { Chip } from "./Chip";
import { Pips } from '../ui/Pips.tsx';

type GameHeaderProps = {
  huntName: string;
  stepsTotal: number;
  stepCurrent: number;
  bagCount: number;
  time: string;
  paused?: boolean;
  className?: string;
};

function BagIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true" className="text-burgundy">
      <path
        d="M7 8V6.5a4 4 0 0 1 8 0V8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M4 8.5h14l1.5 10a1 1 0 0 1-1 1.2h-15a1 1 0 0 1-1-1.2l1.5-10Z"
        fill="currentColor"
        stroke="var(--color-ink)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="11" cy="14.5" r="1.4" fill="var(--color-gold)" />
    </svg>
  );
}

function StopwatchIcon({ running }: { running: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" className="text-ink">
      <path d="M8 2h4M10 2v2.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="10" cy="11.5" r="6.5" stroke="currentColor" strokeWidth="2" />
      <path
        d="M10 8.5v3l2 1.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={running ? "origin-[10px_11.5px] animate-turn" : ""}
      />
    </svg>
  );
}

export function GameHeader({
                             huntName,
                             stepsTotal,
                             stepCurrent,
                             bagCount,
                             time,
                             paused = false,
                             className = "",
                           }: GameHeaderProps) {
  return (
    <header className={`flex items-stretch gap-2 ${className}`}>
      <Chip className="min-w-0 flex-1 flex-col items-start gap-1.5">
        <span className="block w-full truncate font-display text-[14.5px] font-normal">{huntName}</span>
        <Pips total={stepsTotal} current={stepCurrent} />
      </Chip>
      <Chip aria-label={`Sac : ${bagCount} objet${bagCount > 1 ? "s" : ""}`}>
        <BagIcon />
        <span className="tabular-nums">{bagCount}</span>
      </Chip>
      <Chip aria-label={`Temps ${time}${paused ? ", en pause" : ""}`}>
        <StopwatchIcon running={!paused} />
        <span className="tabular-nums">{time}</span>
      </Chip>
    </header>
  );
}
