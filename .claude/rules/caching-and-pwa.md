---
paths:
  - "src/**"
  - "vite.config.ts"
  - "worker/**"
---

# Caching and the installable app

What gets cached is decided by who owns the data.

| Data | Where it may be cached | How long |
| --- | --- | --- |
| Shared content: question banks, subject trees, explanations | TanStack Query (`staleTimes.shared`), Cloudflare Cache API | Long |
| Per-user data: progress, attempts, rosters | TanStack Query in memory only (`staleTimes.perUser`) | The session, briefly |
| App shell and static assets | Service worker precache | Until the next build |

- Per-user data never reaches the edge cache, the service worker, or `localStorage`.
- The service worker never caches Supabase or `/api` responses. A three-day-old score is worse
  than a spinner, and a cached authenticated response leaks on a shared device.
- On any sign-in or sign-out, drop every cached query except the session (`useSetSession`).
- Invalidate on write: a recorded attempt invalidates that student's progress queries. Live
  teacher dashboards get invalidations pushed through Supabase Realtime, not polling.
- Pre-aggregate rather than cache harder: dashboards read nightly summaries, not raw attempts.

## PWA

- `registerType: "prompt"`: a new build downloads in the background and waits until the user taps
  Reload on the "new version available" banner (`components/UpdateBanner.tsx`). Never
  `"autoUpdate"`: it reloads the page by itself, and a child mid-round loses the round.
- An open tab checks for a new build every hour and when it comes back into view: the app changes
  screens without loading pages, so the browser's own check is not enough.
- The footer shows the build label (short commit and build date, `__APP_BUILD__`), so a bug report
  can say which build it came from. It carries nothing about the user.
- Installable is not offline. Offline means the shell loads and says so; offline answering is a
  sync problem that is out of scope.
- iOS never prompts to install: the app needs its own one-time hint on iOS Safari, and a real
  button driven by `beforeinstallprompt` on Android. (Not built yet.)

## Devices

- The users are children on older Android phones. Test on a slow device, not a narrow window.
- No hover-dependent interactions. Touch targets are at least 44px.
- Respect `prefers-reduced-motion`; a game must still be playable with it on.
