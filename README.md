# Arrivals

A website full of live countdowns to the movies people can't wait for, styled as an airport split-flap arrivals board. The next big release gets a full-width ticking countdown, and every other upcoming title has its own row on the board and its own shareable full-screen countdown page.

The board currently includes Avengers: Doomsday, Dune: Part Three, Spider-Man: Beyond the Spider-Verse, Man of Tomorrow, The Batman Part II, Avengers: Secret Wars, Star Wars: Starfighter, Shrek 5, Frozen III and more. Recent releases move to a "Now showing" section on their own.

## Features

- **Hero countdown** to the next featured release, with days, hours, minutes and seconds on animated split-flap tiles
- **Arrivals board**: every upcoming title with its live countdown, a status (On time, Tentative, This month, Final call, Boarding), search, and franchise filters (Marvel, Spider-Man, DC, Star Wars, Animation and others)
- **The long wait**: a month-by-month timeline of what's coming
- **Watchlist**: star titles to pin them (saved in your browser)
- **Add your own**: create a personal countdown, such as a watch party, and share it as a link
- **Full-screen countdown page** for every title, with share and add-to-calendar actions
- Countdowns end at midnight in the visitor's own time zone

## Tech

TanStack Start (React 19, TanStack Router), Vite, Tailwind CSS 4, shadcn/ui, deployed on Netlify. It has no backend or database. Release data is in `src/data/releases.ts`.

## Run locally

```bash
pnpm install
netlify dev        # or: pnpm dev
```

## Updating the board

Release dates change often. Edit `src/data/releases.ts` to add titles or re-date them. Past-dated titles move to "Now showing" automatically.
