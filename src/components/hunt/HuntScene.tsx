import chestImg from '../../assets/illustrations/chest.webp';

type HuntSceneProps = {
  /** Illustration of the hunt's emblem, from `huntEmblem`. */
  emblem: string;
  className?: string;
};

/**
 * The hunt's chained chest with its emblem on one corner. The sea and the
 * frame come from the caller through className.
 *
 * @example
 * <HuntScene emblem={huntEmblem(hunt.emblem)} className="h-56 surface-sea" />
 */
export function HuntScene({ emblem, className = '' }: HuntSceneProps) {
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <img
        src={chestImg}
        alt=""
        width={760}
        height={640}
        draggable={false}
        className="h-2/3 w-auto max-w-4/5 select-none"
      />
      <img
        src={emblem}
        alt=""
        width={268}
        height={268}
        draggable={false}
        className="absolute right-1/7 bottom-1/8 w-1/7 select-none md:w-1/8"
      />
    </div>
  );
}
