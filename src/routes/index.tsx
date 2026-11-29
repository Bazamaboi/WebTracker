import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { Maximize2, Search, Star, X } from 'lucide-react'
import { toast } from 'sonner'

import { RELEASES, FRANCHISES, type Release } from '@/data/releases'
import {
  codeFor,
  daysSince,
  formatDate,
  releaseTime,
  remaining,
  useCustomCountdowns,
  useNow,
  useWatchlist,
  type CustomCountdown,
} from '@/lib/countdown'
import { cn } from '@/lib/utils'
import { FlapClock } from '@/components/flap'
import {
  BoardRow,
  ROW_GRID,
  Ticket,
  type BoardItem,
} from '@/components/board-row'
import { AddCountdownDialog } from '@/components/add-countdown-dialog'
import { SiteFooter, SiteHeader } from '@/components/site-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export const Route = createFileRoute('/')({
  // The server's clock decides which titles are upcoming vs. already out,
  // so the first render matches on server and client.
  loader: () => ({ serverNow: Date.now() }),
  component: Home,
})

const byDate = (a: { date: string }, b: { date: string }) =>
  releaseTime(a.date) - releaseTime(b.date)

const toItem = (r: Release): BoardItem => ({ ...r, key: r.slug })

const customToItem = (c: CustomCountdown): BoardItem => ({
  key: `custom-${c.id}`,
  slug: 'custom',
  code: codeFor(c.title),
  title: c.title,
  studio: 'Your countdown',
  date: c.date,
  time: c.time,
  status: 'confirmed',
  hue: 72,
  tags: ['Yours'],
  custom: { id: c.id },
})

function Home() {
  const { serverNow } = Route.useLoaderData()
  const now = useNow()
  const clock = now ?? serverNow
  const watch = useWatchlist()
  const custom = useCustomCountdowns()
  const [filter, setFilter] = useState<string>('All')
  const [query, setQuery] = useState('')

  const upcoming = RELEASES.filter((r) => releaseTime(r.date) > clock).sort(
    byDate,
  )
  const arrived = RELEASES.filter((r) => releaseTime(r.date) <= clock)
    .sort(byDate)
    .reverse()
  const hero = upcoming.find((r) => r.featured) ?? upcoming[0]
  const headliners = upcoming
    .filter((r) => r.featured && r.slug !== hero?.slug)
    .slice(0, 4)

  const customItems = custom.list.map(customToItem)
  const board: Array<BoardItem> = [
    ...upcoming.map(toItem),
    ...customItems,
  ].sort((a, b) => {
    const ta = releaseTime(a.date, a.time)
    const tb = releaseTime(b.date, b.time)
    const pa = ta <= clock ? 1 : 0
    const pb = tb <= clock ? 1 : 0
    return pa - pb || ta - tb
  })

  const q = query.trim().toLowerCase()
  const visible = board.filter((item) => {
    if (filter === 'Watchlist' && !watch.has(item.key)) return false
    if (filter === 'Yours' && !item.custom) return false
    if (
      filter !== 'All' &&
      filter !== 'Watchlist' &&
      filter !== 'Yours' &&
      !item.tags.includes(filter)
    )
      return false
    if (!q) return true
    return [item.title, item.studio, ...item.tags]
      .join(' ')
      .toLowerCase()
      .includes(q)
  })

  const chips = [
    'All',
    'Watchlist',
    ...(customItems.length ? ['Yours'] : []),
    ...FRANCHISES.filter((f) => upcoming.some((r) => r.tags.includes(f))),
  ]

  return (
    <div className="min-h-svh">
      <SiteHeader />

      {hero && (
        <Hero
          hero={hero}
          headliners={headliners}
          now={now}
          watched={watch.has(hero.slug)}
          onToggleWatch={() => watch.toggle(hero.slug)}
        />
      )}

      <Timeline releases={upcoming} clock={clock} />

      <section id="board" className="mx-auto max-w-content px-4 py-14 md:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-flap text-[0.7rem] tracking-[0.25em] text-primary uppercase">
              All upcoming
            </p>
            <h2 className="mt-1 font-display text-5xl font-black tracking-wide uppercase md:text-6xl">
              Arrivals board
            </h2>
          </div>
          <AddCountdownDialog />
        </div>

        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center">
          <label className="relative block lg:w-72">
            <span className="sr-only">Search the board</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search titles, studios…"
              className="h-10 pl-9 font-flap text-sm"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute top-1/2 right-2 grid size-6 -translate-y-1/2 place-items-center rounded text-muted-foreground hover:text-foreground"
                aria-label="Clear search"
              >
                <X className="size-3.5" />
              </button>
            )}
          </label>
          <div
            className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-wrap lg:px-0"
            role="group"
            aria-label="Filter by franchise"
          >
            {chips.map((c) => {
              const count =
                c === 'Watchlist'
                  ? watch.list.length
                  : c === 'Yours'
                    ? customItems.length
                    : null
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setFilter(c)}
                  aria-pressed={filter === c}
                  className={cn(
                    'flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-flap text-[0.7rem] tracking-[0.12em] uppercase transition active:scale-95',
                    filter === c
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground',
                  )}
                >
                  {c === 'Watchlist' && (
                    <Star
                      className={cn('size-3', filter === c && 'fill-current')}
                    />
                  )}
                  {c}
                  {count !== null && count > 0 && (
                    <span className="opacity-70">{count}</span>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        <div className="mt-8 overflow-hidden rounded-lg border border-border bg-background/60">
          <div
            className={`hidden items-center gap-x-4 border-b border-border bg-card px-4 py-2.5 font-flap text-[0.65rem] tracking-[0.22em] text-muted-foreground uppercase md:grid ${ROW_GRID}`}
            aria-hidden
          >
            <span>Code</span>
            <span>Title</span>
            <span>Arrives</span>
            <span>Time to go</span>
            <span>Status</span>
            <span />
          </div>
          {visible.length ? (
            <ul>
              {visible.map((item, i) => (
                <BoardRow
                  key={item.key}
                  item={item}
                  now={now}
                  index={i}
                  watched={watch.has(item.key)}
                  onToggleWatch={() => {
                    const was = watch.has(item.key)
                    watch.toggle(item.key)
                    toast(
                      was
                        ? `${item.title} removed from your watchlist`
                        : `${item.title} added to your watchlist`,
                    )
                  }}
                  onRemove={
                    item.custom
                      ? () => {
                          custom.remove(item.key.replace('custom-', ''))
                          toast(`${item.title} taken off the board`)
                        }
                      : undefined
                  }
                />
              ))}
            </ul>
          ) : (
            <EmptyBoard
              filter={filter}
              query={query}
              onReset={() => {
                setFilter('All')
                setQuery('')
              }}
            />
          )}
        </div>
      </section>

      {arrived.length > 0 && <NowShowing releases={arrived} clock={clock} />}

      <SiteFooter />
    </div>
  )
}

function Hero({
  hero,
  headliners,
  now,
  watched,
  onToggleWatch,
}: {
  hero: Release
  headliners: Array<Release>
  now: number | null
  watched: boolean
  onToggleWatch: () => void
}) {
  return (
    <section className="marquee-glow relative overflow-hidden border-b border-border/80">
      <div className="mx-auto grid max-w-content gap-12 px-4 pt-12 pb-14 md:px-6 md:pt-16 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-14">
        <div className="min-w-0">
          <p className="rise flex flex-wrap items-center gap-x-3 gap-y-1 font-flap text-[0.7rem] tracking-[0.25em] text-primary uppercase">
            <span className="flex items-center gap-2">
              <span className="blink size-1.5 rounded-full bg-accent" />
              Next big arrival
            </span>
            <span className="text-muted-foreground">Gate · {hero.studio}</span>
          </p>
          <h1
            className="rise mt-4 font-display text-[clamp(3.2rem,10vw,8.5rem)] leading-[0.82] font-black tracking-[0.01em] uppercase"
            style={{ animationDelay: '80ms' }}
          >
            {hero.title.split(': ').map((part, i, arr) => (
              <span
                key={part}
                className={cn('block', i < arr.length - 1 && 'text-primary')}
              >
                {part}
                {i < arr.length - 1 && ':'}
              </span>
            ))}
          </h1>
          <p
            className="rise mt-6 max-w-xl text-lg text-foreground/80"
            style={{ animationDelay: '160ms' }}
          >
            {hero.tagline}
          </p>

          <div className="rise mt-10" style={{ animationDelay: '240ms' }}>
            <FlapClock target={releaseTime(hero.date)} now={now} size="hero" />
          </div>

          <div
            className="rise mt-10 flex flex-wrap items-center gap-3"
            style={{ animationDelay: '320ms' }}
          >
            <Button
              asChild
              size="lg"
              className="font-flap tracking-[0.12em] uppercase"
            >
              <Link to="/c/$slug" params={{ slug: hero.slug }}>
                <Maximize2 /> Full-screen countdown
              </Link>
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={onToggleWatch}
              aria-pressed={watched}
              className="font-flap tracking-[0.12em] uppercase"
            >
              <Star className={cn(watched && 'fill-primary text-primary')} />
              {watched ? 'On your watchlist' : 'Watch'}
            </Button>
            <span className="font-flap text-xs tracking-[0.12em] text-muted-foreground uppercase">
              In theaters {formatDate(hero.date)}
            </span>
          </div>
        </div>

        <aside
          className="rise lg:border-l lg:border-border/80 lg:pl-10"
          style={{ animationDelay: '400ms' }}
        >
          <p className="font-flap text-[0.7rem] tracking-[0.25em] text-muted-foreground uppercase">
            Also on approach
          </p>
          <ul className="mt-5 space-y-3">
            {headliners.map((r) => {
              const days =
                now === null ? null : remaining(releaseTime(r.date), now).days
              return (
                <li key={r.slug}>
                  <Link
                    to="/c/$slug"
                    params={{ slug: r.slug }}
                    className="group flex items-center gap-4 rounded-md border border-border/70 bg-card/60 p-3 transition hover:-translate-y-0.5 hover:border-primary/60 hover:bg-card focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                    <Ticket
                      code={r.code}
                      hue={r.hue}
                      className="h-12 w-14 text-lg"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-lg leading-tight font-bold tracking-wide uppercase group-hover:text-primary">
                        {r.title}
                      </p>
                      <p className="font-flap text-[0.68rem] text-muted-foreground">
                        {formatDate(r.date)}
                      </p>
                    </div>
                    <div className="text-right font-flap">
                      <p className="text-xl leading-none font-bold text-primary tabular-nums">
                        {days ?? '–––'}
                      </p>
                      <p className="mt-1 text-[0.55rem] tracking-[0.2em] text-muted-foreground uppercase">
                        days
                      </p>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
          <a
            href="#board"
            className="mt-5 inline-block font-flap text-[0.7rem] tracking-[0.2em] text-muted-foreground uppercase underline-offset-4 hover:text-primary hover:underline"
          >
            See the full board ↓
          </a>
        </aside>
      </div>
    </section>
  )
}

function Timeline({
  releases,
  clock,
}: {
  releases: Array<Release>
  clock: number
}) {
  if (!releases.length) return null
  const start = new Date(clock)
  const last = new Date(releaseTime(releases[releases.length - 1].date))
  const months: Array<{ y: number; m: number }> = []
  for (
    let d = new Date(start.getFullYear(), start.getMonth(), 1);
    d <= last;
    d = new Date(d.getFullYear(), d.getMonth() + 1, 1)
  ) {
    months.push({ y: d.getFullYear(), m: d.getMonth() })
  }

  return (
    <section className="border-b border-border/80 bg-card/40">
      <div className="mx-auto max-w-content px-4 py-10 md:px-6">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-3xl font-black tracking-wide uppercase">
            The long wait
          </h2>
          <p className="font-flap text-[0.7rem] tracking-[0.18em] text-muted-foreground uppercase">
            {months.length} months · {releases.length} arrivals
          </p>
        </div>
        <div className="-mx-4 mt-6 overflow-x-auto px-4 pb-2 md:-mx-6 md:px-6">
          <ol className="flex min-w-max">
            {months.map(({ y, m }, i) => {
              const inMonth = releases.filter((r) => {
                const d = new Date(releaseTime(r.date))
                return d.getFullYear() === y && d.getMonth() === m
              })
              const label = new Date(y, m, 1).toLocaleDateString('en-US', {
                month: 'short',
              })
              return (
                <li
                  key={`${y}-${m}`}
                  className={cn(
                    'flex w-[5.5rem] flex-col border-l border-border/70 px-2',
                    i === 0 && 'border-primary',
                  )}
                >
                  <span
                    className={cn(
                      'font-flap text-[0.65rem] tracking-[0.18em] uppercase',
                      i === 0 ? 'text-primary' : 'text-muted-foreground',
                    )}
                  >
                    {label}
                    {(m === 0 || i === 0) && (
                      <span className="ml-1 opacity-60">
                        ’{String(y).slice(2)}
                      </span>
                    )}
                  </span>
                  <div className="mt-3 flex min-h-[6.5rem] flex-col gap-1.5">
                    {inMonth.length ? (
                      inMonth.map((r) => (
                        <Link
                          key={r.slug}
                          to="/c/$slug"
                          params={{ slug: r.slug }}
                          title={`${r.title}: ${formatDate(r.date)}`}
                          className="transition hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        >
                          <Ticket
                            code={r.code}
                            hue={r.hue}
                            className="h-8 w-full text-sm"
                          />
                        </Link>
                      ))
                    ) : (
                      <span className="mt-2 h-px w-6 bg-border" aria-hidden />
                    )}
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}

function NowShowing({
  releases,
  clock,
}: {
  releases: Array<Release>
  clock: number
}) {
  return (
    <section className="border-t border-border/80 bg-card/40">
      <div className="mx-auto max-w-content px-4 py-14 md:px-6">
        <p className="font-flap text-[0.7rem] tracking-[0.25em] text-primary uppercase">
          Landed
        </p>
        <h2 className="mt-1 font-display text-4xl font-black tracking-wide uppercase">
          Now showing
        </h2>
        <p className="mt-2 max-w-lg text-sm text-muted-foreground">
          The wait is over for these. They're in theaters now or on their way to
          streaming.
        </p>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {releases.map((r) => {
            const ago = daysSince(releaseTime(r.date), clock)
            return (
              <li key={r.slug}>
                <Link
                  to="/c/$slug"
                  params={{ slug: r.slug }}
                  className="group flex h-full items-center gap-3 rounded-md border border-border/70 p-3 transition hover:border-primary/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <Ticket
                    code={r.code}
                    hue={r.hue}
                    className="h-11 w-12 text-base opacity-80 grayscale-[0.4] transition group-hover:opacity-100 group-hover:grayscale-0"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-display text-base font-bold tracking-wide uppercase">
                      {r.title}
                    </p>
                    <p className="font-flap text-[0.68rem] text-muted-foreground">
                      Arrived {ago === 0 ? 'today' : `${ago} days ago`}
                    </p>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

function EmptyBoard({
  filter,
  query,
  onReset,
}: {
  filter: string
  query: string
  onReset: () => void
}) {
  const isWatch = filter === 'Watchlist' && !query
  return (
    <div className="flex flex-col items-center gap-4 px-6 py-16 text-center">
      <div className="flex gap-1 font-flap text-2xl font-bold text-muted-foreground">
        {['N', 'I', 'L'].map((c) => (
          <span
            key={c}
            className="flap-cell h-[1.32em] w-[0.86em] rounded-[0.09em]"
          >
            {c}
          </span>
        ))}
      </div>
      <p className="font-display text-2xl font-bold tracking-wide uppercase">
        {isWatch ? 'Nothing starred yet' : 'No arrivals match'}
      </p>
      <p className="max-w-sm text-sm text-muted-foreground">
        {isWatch
          ? 'Tap the star on any row to pin it here.'
          : query
            ? `Nothing on the board matches "${query}". Add it as your own countdown, or try another search.`
            : 'Try a different filter.'}
      </p>
      <Button variant="outline" size="sm" onClick={onReset}>
        Show the whole board
      </Button>
    </div>
  )
}
