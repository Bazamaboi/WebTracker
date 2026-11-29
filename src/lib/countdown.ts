import { useEffect, useState, useSyncExternalStore } from 'react'
import type { Release } from '@/data/releases'

/* ---------------- Time ---------------- */

/** Release dates are local midnight on the given day. */
export function releaseTime(date: string, time?: string) {
  const [y, m, d] = date.split('-').map(Number)
  const [hh, mm] = (time ?? '00:00').split(':').map(Number)
  return new Date(y, m - 1, d, hh || 0, mm || 0).getTime()
}

export type Remaining = {
  total: number
  days: number
  hours: number
  minutes: number
  seconds: number
}

export function remaining(target: number, now: number): Remaining {
  const total = Math.max(0, target - now)
  const s = Math.floor(total / 1000)
  return {
    total,
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
  }
}

export function daysSince(target: number, now: number) {
  return Math.floor((now - target) / 86_400_000)
}

/**
 * The current time, ticking every second. Returns `null` during server render
 * and the first client render: release times are midnight in the visitor's
 * own time zone, so the digits can only be computed in the browser. Blank
 * tiles flip to the real numbers right after hydration.
 */
export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    setNow(Date.now())
    const id = window.setInterval(() => setNow(Date.now()), intervalMs)
    return () => window.clearInterval(id)
  }, [intervalMs])
  return now
}

export function formatDate(date: string, time?: string) {
  return new Date(releaseTime(date, time)).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

/** Board status label, airport style. */
export function boardStatus(
  r: Pick<Release, 'status' | 'date'> & { time?: string },
  now: number | null,
): { label: string; tone: 'go' | 'soon' | 'hold' | 'live' } {
  if (now === null) return { label: '······', tone: 'hold' }
  const t = releaseTime(r.date, r.time)
  if (t <= now) return { label: 'Now showing', tone: 'live' }
  const days = (t - now) / 86_400_000
  if (days <= 1) return { label: 'Boarding', tone: 'soon' }
  if (days <= 7) return { label: 'Final call', tone: 'soon' }
  if (days <= 30) return { label: 'This month', tone: 'go' }
  return r.status === 'tentative'
    ? { label: 'Tentative', tone: 'hold' }
    : { label: 'On time', tone: 'go' }
}

/* ---------------- Local storage stores ---------------- */

function createStore<T>(key: string, fallback: T) {
  const listeners = new Set<() => void>()
  let cache: T | undefined
  const read = (): T => {
    if (cache !== undefined) return cache
    try {
      const raw = window.localStorage.getItem(key)
      cache = raw ? (JSON.parse(raw) as T) : fallback
    } catch {
      cache = fallback
    }
    return cache
  }
  const write = (next: T) => {
    cache = next
    try {
      window.localStorage.setItem(key, JSON.stringify(next))
    } catch {
      /* storage full or blocked: keep the in-tab value */
    }
    listeners.forEach((l) => l())
  }
  const subscribe = (l: () => void) => {
    listeners.add(l)
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) {
        cache = undefined
        l()
      }
    }
    window.addEventListener('storage', onStorage)
    return () => {
      listeners.delete(l)
      window.removeEventListener('storage', onStorage)
    }
  }
  const use = () => useSyncExternalStore(subscribe, read, () => fallback) as T
  return { use, read, write }
}

const EMPTY_LIST: Array<string> = []
const watchStore = createStore<Array<string>>('arrivals:watchlist', EMPTY_LIST)

export function useWatchlist() {
  const list = watchStore.use()
  const toggle = (slug: string) => {
    const cur = watchStore.read()
    watchStore.write(
      cur.includes(slug) ? cur.filter((s) => s !== slug) : [...cur, slug],
    )
  }
  return { list, has: (slug: string) => list.includes(slug), toggle }
}

export type CustomCountdown = {
  id: string
  title: string
  date: string
  time?: string
}

const EMPTY_CUSTOM: Array<CustomCountdown> = []
const customStore = createStore<Array<CustomCountdown>>(
  'arrivals:custom',
  EMPTY_CUSTOM,
)

export function useCustomCountdowns() {
  const list = customStore.use()
  return {
    list,
    add: (c: Omit<CustomCountdown, 'id'>) => {
      const id = Math.random().toString(36).slice(2, 9)
      customStore.write([...customStore.read(), { ...c, id }])
      return id
    },
    remove: (id: string) =>
      customStore.write(customStore.read().filter((c) => c.id !== id)),
  }
}

/** Three-letter board code for a user's own countdown. */
export function codeFor(title: string) {
  const letters = title
    .replace(/[^a-zA-Z0-9 ]/g, '')
    .split(/\s+/)
    .filter(Boolean)
  const initials = letters.map((w) => w[0]).join('')
  const code = (initials.length >= 3 ? initials : letters.join(''))
    .slice(0, 3)
    .toUpperCase()
  return code.padEnd(3, '·')
}
