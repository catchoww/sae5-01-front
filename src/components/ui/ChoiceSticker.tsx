import type { InputHTMLAttributes, ReactNode } from 'react';

type ChoiceMarkProps = {
  multiple: boolean;
  checked: boolean;
};

function ChoiceMark({ multiple, checked }: ChoiceMarkProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 shrink-0">
      {multiple ? (
        <rect
          x="1.5"
          y="1.5"
          width="21"
          height="21"
          rx="5"
          className="fill-paper stroke-ink"
          strokeWidth={3}
        />
      ) : (
        <circle cx="12" cy="12" r="10.5" className="fill-paper stroke-ink" strokeWidth={3} />
      )}
      {checked &&
        (multiple ? (
          <path
            d="M7 12.5l3.2 3.2L17 8.8"
            fill="none"
            className="stroke-ink"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : (
          <circle cx="12" cy="12" r="5" className="fill-ink" />
        ))}
    </svg>
  );
}

type ChoiceStickerProps = {
  type: 'radio' | 'checkbox';
  checked: boolean;
  children: ReactNode;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'checked' | 'className' | 'children'>;

/**
 * Radio button or checkbox drawn as a sticker, gold once ticked. The whole
 * label is the target; the real input stays for the keyboard and screen
 * readers.
 *
 * @example
 * <ChoiceSticker type="radio" name="crew" value="alone" checked={alone} onChange={pickAlone}>
 *   Seul
 * </ChoiceSticker>
 */
export function ChoiceSticker({ type, checked, children, ...inputProps }: ChoiceStickerProps) {
  return (
    <label
      className={[
        'flex min-h-12 cursor-pointer items-center gap-3 rounded-field border-3 border-ink px-3.5 py-2 text-lg font-semibold shadow-sticker-sm active:translate-x-0.5 active:translate-y-0.5 active:shadow-sticker-xs has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink',
        checked ? 'bg-gold' : 'bg-paper',
      ].join(' ')}
    >
      <input type={type} checked={checked} className="sr-only" {...inputProps} />
      <ChoiceMark multiple={type === 'checkbox'} checked={checked} />
      <span className="min-w-0 flex-1">{children}</span>
    </label>
  );
}
