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

- `registerType: "autoUpdate"` with a visible "new version available" prompt.
- Installable is not offline. Offline means the shell loads and says so; offline answering is a
  sync problem that is out of scope.
- iOS never prompts to install: the app needs its own one-time hint on iOS Safari, and a real
  button driven by `beforeinstallprompt` on Android. (Not built yet.)

## Devices

- The users are children on older Android phones. Test on a slow device, not a narrow window.
- No hover-dependent interactions. Touch targets are at least 44px.
- Respect `prefers-reduced-motion`; a game must still be playable with it on.
