import { cn } from '@/lib/utils'
import { remaining } from '@/lib/countdown'

/** One split-flap tile. Re-keys on change so the flip animation replays. */
export function FlapCell({
  char,
  className,
}: {
  char: string
  className?: string
}) {
  return (
    <span
      className={cn(
        'flap-cell h-[1.32em] w-[0.86em] rounded-[0.09em] leading-none',
        className,
      )}
    >
      <span key={char} className="flap-char">
        {char === ' ' ? ' ' : char}
      </span>
    </span>
  )
}

export function FlapText({
  text,
  className,
  cellClassName,
}: {
  text: string
  className?: string
  cellClassName?: string
}) {
  return (
    <span
      className={cn('inline-flex gap-[0.08em]', className)}
      aria-label={text}
      role="img"
    >
      {text.split('').map((c, i) => (
        <FlapCell key={i} char={c} className={cellClassName} />
      ))}
    </span>
  )
}

const pad = (n: number, w = 2) => String(n).padStart(w, '0')

/**
 * Days / hours / minutes / seconds on split-flap tiles.
 * Pass `now = null` before hydration to render blank tiles.
 */
export function FlapClock({
  target,
  now,
  size = 'md',
  className,
}: {
  target: number
  now: number | null
  size?: 'hero' | 'md' | 'sm'
  className?: string
}) {
  const r = now === null ? null : remaining(target, now)
  const dayWidth = r ? Math.max(2, String(r.days).length) : 3
  const groups: Array<[string, string]> = [
    [r ? pad(r.days, dayWidth) : '–'.repeat(dayWidth), 'Days'],
    [r ? pad(r.hours) : '––', 'Hrs'],
    [r ? pad(r.minutes) : '––', 'Min'],
    [r ? pad(r.seconds) : '––', 'Sec'],
  ]

  const label = r
    ? `${r.days} days, ${r.hours} hours, ${r.minutes} minutes, ${r.seconds} seconds`
    : 'Loading countdown'

  return (
    <div
      className={cn(
        'flex items-start font-flap font-bold',
        size === 'hero' && 'gap-[0.28em] text-[clamp(2.1rem,8.5vw,6.75rem)]',
        size === 'md' && 'gap-[0.3em] text-[clamp(1.6rem,5vw,2.6rem)]',
        size === 'sm' && 'gap-[0.35em] text-lg',
        className,
      )}
      role="timer"
      aria-label={label}
    >
      {groups.map(([digits, unit], gi) => (
        <div key={unit} className="flex flex-col items-center">
          <div className="flex gap-[0.06em]" aria-hidden>
            {digits.split('').map((c, i) => (
              <FlapCell
                key={`${gi}-${i}`}
                char={c}
                className={cn(unit === 'Sec' && 'text-accent')}
              />
            ))}
          </div>
          {size !== 'sm' && (
            <span
              className={cn(
                'mt-[0.35em] font-flap font-medium tracking-[0.25em] text-muted-foreground uppercase',
                size === 'hero'
                  ? 'text-[max(0.6rem,0.13em)]'
                  : 'text-[max(0.55rem,0.3em)]',
              )}
              aria-hidden
            >
              {unit}
            </span>
          )}
        </div>
      ))}
    </div>
  )
}
