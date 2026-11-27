import type { FlagPalette } from '../../types';

interface FlagEmblemProps {
  flag: FlagPalette;
}

export function FlagEmblem({ flag }: FlagEmblemProps) {
  if (flag.type === 'tricolor-horizontal' && flag.stripes) {
    const [top, middle, bottom] = flag.stripes;
    return (
      <div
        className="w-8 h-6 bg-surface-container-high flex flex-col justify-between p-0.5 border border-tactical-border shrink-0"
        aria-label={`Flag emblem for ${flag.code}`}
      >
        <div className="h-1.5 w-full" style={{ backgroundColor: top }} />
        <div
          className="h-1.5 w-full flex items-center justify-center"
          style={{ backgroundColor: middle }}
        >
          {flag.centerDot ? (
            <span
              className="w-1 h-1"
              style={{ backgroundColor: flag.centerDot }}
            />
          ) : null}
        </div>
        <div className="h-1.5 w-full" style={{ backgroundColor: bottom }} />
      </div>
    );
  }

  return (
    <div
      className="w-8 h-6 bg-surface-container-high border border-tactical-border flex items-center justify-center shrink-0"
      style={{ borderLeftColor: flag.accentColor ?? '#C6B99D', borderLeftWidth: '3px' }}
      aria-label={`Region badge for ${flag.code}`}
    >
      <span className="font-label-sm text-[10px] font-semibold tracking-wider text-primary">
        {flag.code}
      </span>
    </div>
  );
}
