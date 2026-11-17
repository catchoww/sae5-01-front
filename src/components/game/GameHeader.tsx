import { Chip } from './Chip';
import { Pips } from '../ui/Pips.tsx';
import { BagIcon } from '../icons/BagIcon';
import { StopwatchIcon } from '../icons/StopwatchIcon';

type GameHeaderProps = {
  huntName: string;
  stepsTotal: number;
  stepCurrent: number;
  bagCount: number;
  time: string;
  paused?: boolean;
  className?: string;
};

export function GameHeader({
  huntName,
  stepsTotal,
  stepCurrent,
  bagCount,
  time,
  paused = false,
  className = '',
}: GameHeaderProps) {
  return (
    <header className={`flex items-stretch gap-2 ${className}`}>
      <Chip className="min-w-0 flex-1 flex-col items-start gap-1.5">
        <span className="block w-full truncate font-display text-[14.5px] font-normal">
          {huntName}
        </span>
        <Pips total={stepsTotal} current={stepCurrent} />
      </Chip>
      <Chip aria-label={`Sac : ${bagCount} objet${bagCount > 1 ? 's' : ''}`}>
        <BagIcon />
        <span className="tabular-nums">{bagCount}</span>
      </Chip>
      <Chip aria-label={`Temps ${time}${paused ? ', en pause' : ''}`}>
        <StopwatchIcon running={!paused} />
        <span className="tabular-nums">{time}</span>
      </Chip>
    </header>
  );
}
