import { Link } from '@tanstack/react-router'
import { useNow } from '@/lib/countdown'
import { FlapCell } from '@/components/flap'

export function SiteHeader() {
  const now = useNow()
  const clock = now
    ? new Date(now).toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : '––:––:––'

  return (
    <header className="relative z-20 border-b border-border/80">
      <div className="mx-auto flex max-w-content items-center justify-between gap-4 px-4 py-3 md:px-6">
        <Link
          to="/"
          className="group flex items-center gap-3 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Arrivals home"
        >
          <span
            className="flex gap-[0.06em] font-flap text-lg font-bold"
            aria-hidden
          >
            {'ARR'.split('').map((c, i) => (
              <FlapCell key={i} char={c} />
            ))}
          </span>
          <span className="font-display text-2xl leading-none font-black tracking-[0.12em] uppercase">
            Arrivals
          </span>
        </Link>

        <div className="flex items-center gap-5 font-flap text-[0.7rem] tracking-[0.18em] text-muted-foreground uppercase">
          <span className="hidden sm:inline">Release board</span>
          <span className="flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-chart-3" />
            <span className="hidden sm:inline">Local</span>
            <span className="text-foreground tabular-nums">{clock}</span>
          </span>
        </div>
      </div>
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border/80">
      <div className="mx-auto flex max-w-content flex-col gap-2 px-4 py-8 font-flap text-[0.7rem] tracking-[0.12em] text-muted-foreground uppercase md:flex-row md:justify-between md:px-6">
        <p>
          US theatrical dates. Countdowns end at midnight in your time zone.
        </p>
        <p>Studios move dates often. Board last checked Nov 28, 2026.</p>
      </div>
    </footer>
  )
}
