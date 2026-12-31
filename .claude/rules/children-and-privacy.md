# Children's data

The users are minors. COPPA and GDPR-K are in scope, and schools may add data-residency rules.

- Collect the minimum: a student is a display name, a class and a personal code issued by the
  teacher. No email, no password of their own, no birth date, no photo for students.
- A personal code is a credential: only the class's teacher and the printed slip show it.
- No third-party requests from pages a child sees: fonts are self-hosted (`@fontsource`), no
  external analytics scripts, no tracking pixels. Cloudflare Web Analytics (cookieless) is the
  only analytics allowed.
- The one third-party script allowed is Cloudflare Turnstile (`challenges.cloudflare.com`), the
  captcha on the sign-in forms. Cloudflare already serves the site, so it adds no new party. It
  loads only when `VITE_TURNSTILE_SITE_KEY` is set, only on `Welcome`, and is given no name, code
  or id. hCaptcha, reCAPTCHA and any other bot check are not allowed.
- Video embeds use `youtube-nocookie.com`, never `youtube.com`. Cloudflare Stream is the fallback
  where schools block YouTube. Raw video files in R2 are not a substitute for long or heavy video.
  The one exception: the author's own short lesson videos (a few minutes, under about 5 MB, 720p
  h264) ship with the unit as hashed assets, play in the page, and download only when the child
  taps play (`VideoCard`). Their repository is public, so only video the author approved for it.
- Never put a child's name, code, scores or ids in a URL, a log line, an error report or an analytics
  event. A child's progress is not shared from the child's device: the teacher sees it on the
  class page.
- A shared classroom device is the normal case: nothing per-user survives sign-out on the device,
  and signing out removes the link between the device's session and the student.
- `<Html>` renders trusted repo content only. Never pass it user input or database text without
  sanitizing first.
- The audit log identifies a student by id and class only.
- Error tracking (Sentry) must scrub names and free text before it is switched on.
- Text a child types is never saved. A typed answer is checked in the browser; the attempt keeps
  the score, the counts and the topic tallies, nothing else.
- Rewards compare a child only with themself: no leaderboard, no class ranking, no daily streak.
  Stickers and stars are derived from the child's own attempts; nothing new is stored about a
  child to reward them (`docs/adr/0003`).
- An admin may see a student's name and nothing else about them (`docs/adr/0002`).
