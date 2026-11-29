# AGENTS.md

This document describes the project for developers and AI agents working on this codebase.

## Project Overview

**Arrivals** is a website full of live countdowns to big upcoming releases (Avengers: Doomsday, Spider-Man: Beyond the Spider-Verse, The Batman Part II, and others). It's styled like an airport split-flap arrivals board. It's a client-side product with no backend: release data lives in one TypeScript module, and personal state (watchlist and the visitor's own countdowns) is kept in `localStorage`.

### Screens

| Route       | File                     | What it is                                                                                                                                                     |
| ----------- | ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`         | `src/routes/index.tsx`   | Hero countdown for the next featured release, "Also on approach" rail, "The long wait" month timeline, the filterable/searchable arrivals board, "Now showing". |
| `/c/$slug`  | `src/routes/c.$slug.tsx` | Full-screen countdown for one title, with share, add-to-calendar (.ics) and watch actions.                                                                      |
| `/c/custom` | same file                | A visitor-made countdown, carried entirely in the URL (`?title=&date=&time=`) so it can be shared.                                                              |

### Tech Stack

| Layer         | Technology                                          |
| ------------- | --------------------------------------------------- |
| Framework     | TanStack Start                                      |
| Frontend      | React 19, TanStack Router                           |
| Build         | Vite 8                                              |
| Styling       | Tailwind CSS 4, theme variables in `src/styles.css` |
| UI Components | shadcn/ui (Radix UI + Tailwind)                     |
| Toasts        | sonner                                              |
| Icons         | lucide-react                                        |
| Language      | TypeScript 6.0 (strict mode)                        |
| Deployment    | Netlify, via `@netlify/vite-plugin-tanstack-start`  |

## Directory Structure

```
├── public
│   └── favicon.svg            # Amber split-flap "A" mark.
├── src
│   ├── data
│   │   └── releases.ts        # THE release list. Add, edit, or re-date titles here.
│   ├── lib
│   │   ├── countdown.ts       # Time math, useNow(), board status labels, localStorage stores (watchlist, custom countdowns).
│   │   └── utils.ts           # cn() helper.
│   ├── components
│   │   ├── flap.tsx           # FlapCell / FlapText / FlapClock split-flap primitives.
│   │   ├── board-row.tsx      # Board row, Ticket tile, and ROW_GRID (shared desktop column template).
│   │   ├── add-countdown-dialog.tsx # "Add your own" dialog with inline validation.
│   │   ├── site-header.tsx    # Header (with live local clock) and footer.
│   │   ├── error-pages.tsx    # Themed 404 / error pages.
│   │   └── ui                 # shadcn/ui components.
│   ├── routes
│   │   ├── __root.tsx         # HTML shell, metadata, Google Fonts, forced dark theme.
│   │   ├── index.tsx          # Home / arrivals board.
│   │   └── c.$slug.tsx        # Single-title countdown page.
│   └── styles.css             # Theme variables plus board styles (flap cells, grain, animations) in @layer components.
```

## Non-obvious decisions

- **Hydration and time.** Release times are *local midnight in the visitor's time zone* (`releaseTime()`), so digits can't be computed on the server. `useNow()` returns `null` on the server and on the first client render. Clocks render blank `––` tiles, then flip in after hydration. Route loaders return `serverNow`, which is used **only** to group titles (upcoming vs. now showing, hero choice, timeline) so that grouping is identical on server and client. Don't pass `serverNow` into a clock.
- **localStorage** is read through `useSyncExternalStore`, with a server snapshot equal to the empty default. This avoids hydration mismatches and keeps tabs in sync through the `storage` event.
- **Watchlist keys**: release slug for catalog titles, `custom-<id>` for a visitor's own countdowns.
- **Board CSS lives in `@layer components`** so that Tailwind utilities like `text-accent` can override `.flap-cell` colors.
- **No posters.** Titles are represented by generated "ticket" tiles (3-letter code plus a hue from the data file) instead of studio artwork.
- The site is dark-only (`className="dark"` on `<html>`; `:root` and `.dark` share the same tokens).
- Fonts: Big Shoulders Display (headings, `font-display`), Chivo Mono (flap digits and labels, `font-flap`), Instrument Sans (body).

## Updating release dates

Edit `src/data/releases.ts`. Each entry needs a unique `slug` and a 3-letter `code`. Set `status: 'tentative'` for dates that aren't locked, and `featured: true` for titles that should appear in the hero or the "Also on approach" rail. Past-dated entries move to "Now showing" automatically. Update the "Board last checked" date in `SiteFooter` when you re-verify the dates.

## Key Concepts

### File-Based Routing

Route files in `src/routes/` define pages and endpoints:

- `__root.tsx` wraps every page.
- `index.tsx` is `/`.
- `about.tsx` would be `/about`.
- `api.*.ts` files are server API endpoints. See the `tanstack-start-api-routes` skill.

### Theme Variables

Colors and corner radius are CSS variables in `src/styles.css` (`--background`, `--foreground`, `--primary`, `--secondary`, `--muted`, `--accent`, `--destructive`, `--border`, `--radius`, and more), with a second set under `.dark`. Tailwind exposes them as classes such as `bg-primary`, `text-muted-foreground`, and `border-border`.

Set these variables for the product before you build any page. In components, use the variable classes instead of raw colors like `bg-white` or `text-gray-600`, so the whole site changes when a variable changes.

### UI Components

Ready-made components are in `src/components/ui/`. Use them before writing your own, and restyle them through the theme variables or their variants. Add more with `npx shadcn add <name>`. Show a toast by calling `toast()` from `sonner`; the container is already mounted in `__root.tsx`. `TooltipProvider` is mounted there too, so `Tooltip` works anywhere without its own provider.

| Need               | Components                                                         |
| ------------------ | ------------------------------------------------------------------ |
| Actions and status | Button, Badge, Progress, Skeleton, Alert, Sonner                   |
| Forms              | Input, Textarea, Label, Checkbox, RadioGroup, Switch, Select, Form |
| Overlays and menus | Dialog, Sheet, Popover, DropdownMenu, Tooltip                      |
| Content and layout | Card, Tabs, Accordion, Separator, Table                            |

Use `Form` with React Hook Form and the Zod resolver. Start from `src/examples/validated-form.tsx`; it isn't mounted or connected to a backend. Its required `onSubmit` callback must reject on failure. See [the form pattern](docs/forms.md) for HTTP submission and error handling.

Use Sheet for a mobile menu and DropdownMenu for short action lists. Give Dialog and Sheet an accessible title and description. Pair Checkbox, RadioGroup, Switch, and inputs with visible labels. Reserve tables for tabular data and wrap them in their provided scroll container.

### Design Choices

Set the product's palette, heading/body fonts, and layout before building its screens. Use an explicit user design when supplied; otherwise choose defaults that fit the product. Keep Basic's placeholder until you replace it with the requested product.

- Set `--font-body` and `--font-heading` in `src/styles.css`. Use `font-display` for headings when the product needs a separate heading font.
- Use `max-w-content` for a page container and `max-w-reading` for long text. Keep consistent horizontal padding, such as `px-4 sm:px-6`, and a small repeated spacing scale, such as `gap-4`, `gap-6`, and `py-12`.
- Keep one main heading per page and a clear heading order. Use muted text for supporting copy, not essential low-contrast labels.
- Preserve focus rings. Give icon-only buttons an accessible name. Ensure actions work with a keyboard and on narrow screens.
- Use short color/opacity transitions. Add `motion-reduce:transition-none` or `motion-reduce:animate-none` when adding motion; don't make essential content depend on animation.
- Provide loading, empty, error, and success states for each data-driven screen. Skeletons should follow the shape of the content they replace.

### Routing and Server Data

Router types are registered in `src/router.tsx`, so use typed `Link` destinations and route parameters. The root route supplies the themed 404 page; the router's default error component supplies the safe retry/home page, including child-route SSR failures. Use `throw notFound()` for absent records; keep unexpected failures on the error path. See [routing conventions](src/routes/README.md).

Start with route loaders and server functions for server data. Validate server-function input with `.validator(...)`, keep secrets on the server, and handle HTTP failures before returning data. See [the data-fetching pattern](docs/data-fetching.md). Add TanStack Query only when client-side caching, mutations, or background refresh are needed.

### Browser Storage

Pages are rendered on the server first, where `window` and `localStorage` don't exist. Read `localStorage` inside `useEffect`, not during render or in a `useState` initializer, or the first render will differ from the server HTML and React will log a hydration error.

## Configuration Files

| File             | Purpose                                                                                          |
| ---------------- | ------------------------------------------------------------------------------------------------ |
| `vite.config.ts` | Vite path aliases and Tailwind, Netlify, TanStack Start, React plugins                           |
| `tsconfig.json`  | Strict TypeScript, with the `@/*` alias for `src/*`                                              |
| `netlify.toml`   | Builds with `vite build`, publishes `dist/client`, dev server on port 8888 proxying Vite on 3000 |

## Development Commands

Use Node 22.13+ on the Node 22 line, Node 24, or Node 26+. The installed lint and test tools set this minimum alongside the framework.

```bash
npm run dev        # Start the Vite dev server on port 3000
npm run build      # Production build
npm run typecheck  # Type-check with tsc; the build doesn't
npm run lint       # Check TypeScript and React Hooks rules
npm run format:check # Check formatting
npm run format     # Format project files
npm test           # Run local form, control, and error page tests
npm run preview    # Preview the production build
```

## Conventions

- Components: PascalCase. Utilities and hooks: camelCase. Route files: kebab-case.
- Import from `src` with the `@/` alias.
- TypeScript fails on unused locals and parameters, so remove what you don't use.
- Use React hooks for state.
- Run the dev server or build once to generate route types before type-checking a fresh copy.
- Run build, typecheck, lint, format:check, and tests before reporting completion. Verify changed user flows locally; a passing build doesn't prove an interaction works.
