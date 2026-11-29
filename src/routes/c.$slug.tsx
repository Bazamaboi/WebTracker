import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { ArrowLeft, CalendarPlus, Share2, Star } from 'lucide-react'
import { toast } from 'sonner'

import { getRelease, RELEASES, type Release } from '@/data/releases'
import {
  codeFor,
  daysSince,
  formatDate,
  releaseTime,
  remaining,
  useNow,
  useWatchlist,
} from '@/lib/countdown'
import { cn } from '@/lib/utils'
import { FlapClock, FlapText } from '@/components/flap'
import { Ticket } from '@/components/board-row'
import { SiteFooter, SiteHeader } from '@/components/site-header'
import { Button } from '@/components/ui/button'

type Search = { title?: string; date?: string; time?: string }

type Countdown = Pick<
  Release,
  'slug' | 'code' | 'title' | 'studio' | 'date' | 'status' | 'hue' | 'tagline'
> & { time?: string; custom: boolean }

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^\d{2}:\d{2}$/

export const Route = createFileRoute('/c/$slug')({
  validateSearch: (s: Record<string, unknown>): Search => ({
    title: typeof s.title === 'string' ? s.title.slice(0, 80) : undefined,
    date:
      typeof s.date === 'string' && DATE_RE.test(s.date) ? s.date : undefined,
    time:
      typeof s.time === 'string' && TIME_RE.test(s.time) ? s.time : undefined,
  }),
  loaderDeps: ({ search }) => search,
  loader: ({ params, deps }) => {
    let countdown: Countdown
    if (params.slug === 'custom') {
      if (!deps.title?.trim() || !deps.date) throw notFound()
      countdown = {
        slug: 'custom',
        code: codeFor(deps.title),
        title: deps.title.trim(),
        studio: 'A personal countdown',
        date: deps.date,
        time: deps.time,
        status: 'confirmed',
        hue: 72,
        tagline: 'Someone shared this countdown with you.',
        custom: true,
      }
    } else {
      const r = getRelease(params.slug)
      if (!r) throw notFound()
      countdown = { ...r, custom: false }
    }
    return { countdown, serverNow: Date.now() }
  },
  head: ({ loaderData }) => {
    const c = loaderData?.countdown
    if (!c) return {}
    const title = `${c.title} countdown · Arrivals`
    const description = `Live countdown to ${c.title}, arriving ${formatDate(c.date, c.time)}. ${c.tagline}`
    return {
      meta: [
        { title },
        { name: 'description', content: description },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
      ],
    }
  },
  component: CountdownPage,
})

function CountdownPage() {
  const { countdown: c, serverNow } = Route.useLoaderData()
  const now = useNow()
  const clock = now ?? serverNow
  const watch = useWatchlist()
  const target = releaseTime(c.date, c.time)
  const arrived = target <= clock
  const watched = watch.has(c.slug)

  const next = RELEASES.filter(
    (r) => r.slug !== c.slug && releaseTime(r.date) > clock,
  )
    .sort((a, b) => releaseTime(a.date) - releaseTime(b.date))
    .slice(0, 3)

  const share = async () => {
    const url = window.location.href
    const text = `${c.title} arrives ${formatDate(c.date, c.time)}`
    try {
      if (navigator.share) {
        await navigator.share({ title: c.title, text, url })
        return
      }
      await navigator.clipboard.writeText(url)
      toast.success('Link copied', { description: 'Paste it anywhere.' })
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError')
        toast.error("Couldn't share this link", {
          description: 'Copy it from the address bar instead.',
        })
    }
  }

  const addToCalendar = () => {
    const start = new Date(target)
    const stamp = (d: Date) =>
      d
        .toISOString()
        .replace(/[-:]/g, '')
        .replace(/\.\d{3}/, '')
    const day = c.date.replace(/-/g, '')
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Arrivals//Countdown//EN',
      'BEGIN:VEVENT',
      `UID:${c.slug}-${day}@arrivals`,
      `DTSTAMP:${stamp(new Date())}`,
      c.time ? `DTSTART:${stamp(start)}` : `DTSTART;VALUE=DATE:${day}`,
      `SUMMARY:${c.title.replace(/[,;]/g, ' ')}`,
      `DESCRIPTION:${c.tagline.replace(/[,;]/g, ' ')}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n')
    const blob = new Blob([ics], { type: 'text/calendar' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `${c.slug === 'custom' ? 'countdown' : c.slug}.ics`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const titleParts = c.title.split(': ')

  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />

      <main
        className="relative flex-1 overflow-hidden"
        style={{
          background: `radial-gradient(ellipse 70% 55% at 20% 0%, oklch(0.5 0.1 ${c.hue} / 0.22), transparent 70%)`,
        }}
      >
        <span
          className="pointer-events-none absolute -right-6 bottom-0 font-display text-[38vw] leading-[0.75] font-black tracking-tighter select-none md:text-[26vw]"
          style={{ color: `oklch(0.5 0.08 ${c.hue} / 0.08)` }}
          aria-hidden
        >
          {c.code}
        </span>

        <div className="relative mx-auto max-w-content px-4 pt-8 pb-20 md:px-6 md:pt-10">
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-flap text-[0.7rem] tracking-[0.2em] text-muted-foreground uppercase hover:text-primary"
          >
            <ArrowLeft className="size-3.5" /> Back to the board
          </Link>

          <div className="mt-10 flex items-center gap-4 rise">
            <Ticket code={c.code} hue={c.hue} className="h-14 w-20 text-2xl" />
            <div className="font-flap text-[0.7rem] tracking-[0.2em] uppercase">
              <p className="text-primary">
                {arrived
                  ? 'Arrived'
                  : c.status === 'tentative'
                    ? 'Tentative date'
                    : 'Inbound'}
              </p>
              <p className="mt-1 text-muted-foreground">{c.studio}</p>
            </div>
          </div>

          <h1
            className="rise mt-6 max-w-5xl font-display text-[clamp(3rem,10vw,9rem)] leading-[0.82] font-black uppercase"
            style={{ animationDelay: '80ms' }}
          >
            {titleParts.map((part, i) => (
              <span
                key={part + i}
                className={cn(
                  'block',
                  i < titleParts.length - 1 && 'text-primary',
                )}
              >
                {part}
                {i < titleParts.length - 1 && ':'}
              </span>
            ))}
          </h1>

          <p
            className="rise mt-6 max-w-xl text-lg text-foreground/80"
            style={{ animationDelay: '140ms' }}
          >
            {c.tagline}
          </p>

          <div className="rise mt-12" style={{ animationDelay: '220ms' }}>
            {arrived ? (
              <div className="space-y-4">
                <FlapText
                  text="ARRIVED"
                  className="font-flap text-[clamp(2.2rem,8vw,6rem)] font-bold"
                />
                <p className="font-flap text-sm tracking-[0.15em] text-muted-foreground uppercase">
                  {daysSince(target, clock) === 0
                    ? 'The wait ended today'
                    : `The wait ended ${daysSince(target, clock)} days ago`}
                </p>
              </div>
            ) : (
              <FlapClock target={target} now={now} size="hero" />
            )}
          </div>

          <div
            className="rise mt-10 flex flex-wrap items-center gap-3"
            style={{ animationDelay: '300ms' }}
          >
            <Button
              size="lg"
              onClick={share}
              className="font-flap tracking-[0.12em] uppercase"
            >
              <Share2 /> Share countdown
            </Button>
            {!arrived && (
              <Button
                size="lg"
                variant="outline"
                onClick={addToCalendar}
                className="font-flap tracking-[0.12em] uppercase"
              >
                <CalendarPlus /> Add to calendar
              </Button>
            )}
            {!c.custom && (
              <Button
                size="lg"
                variant="outline"
                onClick={() => watch.toggle(c.slug)}
                aria-pressed={watched}
                className="font-flap tracking-[0.12em] uppercase"
              >
                <Star className={cn(watched && 'fill-primary text-primary')} />
                {watched ? 'Watching' : 'Watch'}
              </Button>
            )}
            <span className="font-flap text-xs tracking-[0.12em] text-muted-foreground uppercase">
              {formatDate(c.date, c.time)}
              {c.time && ` · ${c.time}`}
            </span>
          </div>

          {next.length > 0 && (
            <section className="mt-20 max-w-3xl">
              <p className="font-flap text-[0.7rem] tracking-[0.25em] text-muted-foreground uppercase">
                Next on the board
              </p>
              <ul className="mt-4 divide-y divide-border/70 border-y border-border/70">
                {next.map((r) => (
                  <li key={r.slug}>
                    <Link
                      to="/c/$slug"
                      params={{ slug: r.slug }}
                      className="group flex items-center gap-4 py-3 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                      <Ticket
                        code={r.code}
                        hue={r.hue}
                        className="h-9 w-12 text-sm"
                      />
                      <span className="flex-1 truncate font-display text-xl font-bold tracking-wide uppercase group-hover:text-primary">
                        {r.title}
                      </span>
                      <span className="font-flap text-sm text-primary tabular-nums">
                        {now === null
                          ? '––'
                          : remaining(releaseTime(r.date), now).days}
                        <span className="ml-1 text-[0.6rem] tracking-[0.2em] text-muted-foreground uppercase">
                          days
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}
