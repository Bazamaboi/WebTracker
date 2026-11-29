import { Link } from '@tanstack/react-router'
import { Star, Trash2, ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  boardStatus,
  formatDate,
  releaseTime,
  remaining,
  daysSince,
} from '@/lib/countdown'
import { FlapCell } from '@/components/flap'

export type BoardItem = {
  key: string
  slug: string
  code: string
  title: string
  studio: string
  date: string
  time?: string
  status: 'confirmed' | 'tentative'
  hue: number
  tags: Array<string>
  /** Set for a visitor's own countdown; carries it in the share link. */
  custom?: { id: string }
}

export function Ticket({
  code,
  hue,
  className,
}: {
  code: string
  hue: number
  className?: string
}) {
  return (
    <div
      className={cn(
        'ticket-edge relative grid shrink-0 place-items-center overflow-hidden font-display font-black tracking-wide text-[oklch(0.95_0.03_85)]',
        className,
      )}
      style={{
        background: `linear-gradient(150deg, oklch(0.52 0.1 ${hue}), oklch(0.3 0.07 ${hue}) 70%)`,
      }}
      aria-hidden
    >
      <span className="absolute inset-x-0 top-1/2 border-t border-dashed border-white/20" />
      <span className="relative drop-shadow-[0_1px_0_rgba(0,0,0,0.4)]">
        {code}
      </span>
    </div>
  )
}

/** Desktop column template shared by the board header and every row. */
export const ROW_GRID =
  'md:grid-cols-[5rem_minmax(0,1fr)_9rem_13rem_7.5rem_6.5rem]'

const toneClass = {
  go: 'text-chart-3',
  soon: 'text-accent',
  hold: 'text-muted-foreground',
  live: 'text-primary',
} as const

export function BoardRow({
  item,
  now,
  watched,
  onToggleWatch,
  onRemove,
  index = 0,
}: {
  item: BoardItem
  now: number | null
  watched?: boolean
  onToggleWatch?: () => void
  onRemove?: () => void
  index?: number
}) {
  const target = releaseTime(item.date, item.time)
  const r = now === null ? null : remaining(target, now)
  const arrived = now !== null && target <= now
  const ago = now !== null ? daysSince(target, now) : 0
  const status = boardStatus(item, now)
  const pad = (n: number) => String(n).padStart(2, '0')
  const dayStr = r ? String(r.days).padStart(3, '0') : '–––'

  return (
    <li
      className={`rise group relative grid grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-3 border-b border-border/70 px-3 py-4 transition-colors hover:bg-card md:px-4 ${ROW_GRID}`}
      style={{ animationDelay: `${Math.min(index, 12) * 45}ms` }}
    >
      <Ticket
        code={item.code}
        hue={item.hue}
        className="h-12 w-16 text-xl md:h-14 md:w-20 md:text-2xl"
      />

      <div className="min-w-0">
        <Link
          to="/c/$slug"
          params={{ slug: item.slug }}
          search={
            item.custom
              ? { title: item.title, date: item.date, time: item.time }
              : {}
          }
          className="block truncate font-display text-xl font-bold tracking-wide uppercase outline-none after:absolute after:inset-0 after:content-[''] focus-visible:text-primary md:text-2xl"
        >
          {item.title}
        </Link>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
          <span>{item.studio}</span>
          <span className="font-flap md:hidden">
            · {formatDate(item.date, item.time)}
          </span>
        </p>
      </div>

      <div className="hidden font-flap text-sm text-foreground/80 md:block">
        {formatDate(item.date, item.time)}
      </div>

      <div className="col-span-2 col-start-2 row-start-2 flex items-center gap-3 md:col-span-1 md:col-start-auto md:row-start-auto">
        {arrived ? (
          <span className="font-flap text-sm text-primary">
            Arrived {ago === 0 ? 'today' : `${ago}d ago`}
          </span>
        ) : (
          <div className="flex items-end gap-2 font-flap text-[1.35rem] font-bold">
            <span className="flex gap-[0.06em]" aria-hidden>
              {dayStr.split('').map((c, i) => (
                <FlapCell key={i} char={c} />
              ))}
            </span>
            <span className="pb-1 text-[0.55rem] tracking-[0.2em] text-muted-foreground uppercase">
              days
            </span>
            <span
              className="pb-0.5 text-sm font-medium text-foreground/70 tabular-nums"
              aria-label={
                r
                  ? `${r.days} days ${r.hours} hours ${r.minutes} minutes to go`
                  : undefined
              }
            >
              {r
                ? `${pad(r.hours)}:${pad(r.minutes)}:${pad(r.seconds)}`
                : '––:––:––'}
            </span>
          </div>
        )}
      </div>

      <div
        className={cn(
          'col-start-2 row-start-3 flex items-center gap-1.5 font-flap text-[0.7rem] tracking-[0.18em] uppercase md:col-start-auto md:row-start-auto',
          toneClass[status.tone],
        )}
      >
        <span
          className={cn(
            'size-1.5 rounded-full bg-current',
            status.tone === 'soon' && 'blink',
          )}
        />
        {status.label}
      </div>

      <div className="relative z-10 col-start-3 row-start-1 flex items-center justify-end gap-1 md:col-start-auto md:row-start-auto">
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="grid size-9 place-items-center rounded-md text-muted-foreground transition hover:bg-secondary hover:text-destructive focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            aria-label={`Remove ${item.title}`}
          >
            <Trash2 className="size-4" />
          </button>
        )}
        {onToggleWatch && (
          <button
            type="button"
            onClick={onToggleWatch}
            aria-pressed={watched}
            aria-label={
              watched
                ? `Remove ${item.title} from watchlist`
                : `Add ${item.title} to watchlist`
            }
            className={cn(
              'grid size-9 place-items-center rounded-md transition hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:scale-90',
              watched ? 'text-primary' : 'text-muted-foreground',
            )}
          >
            <Star className={cn('size-4', watched && 'fill-current')} />
          </button>
        )}
        <ArrowUpRight className="hidden size-4 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary md:block" />
      </div>
    </li>
  )
}
