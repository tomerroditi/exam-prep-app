# Children's data

The users are minors. COPPA and GDPR-K are in scope, and schools may add data-residency rules.

- Collect the minimum: a student is a display name, a class and a personal code issued by the
  teacher. No email, no password of their own, no birth date, no photo for students.
- A personal code is a credential: only the class's teacher and the printed slip show it.
- No third-party requests from pages a child sees: fonts are self-hosted (`@fontsource`), no
  external analytics scripts, no tracking pixels. Cloudflare Web Analytics (cookieless) is the
  only analytics allowed.
- Video embeds use `youtube-nocookie.com`, never `youtube.com`. Cloudflare Stream is the fallback
  where schools block YouTube. Raw video files in R2 are not a substitute.
- Never put a child's name, code, scores or ids in a URL, a log line, an error report or an analytics
  event. Share reports through the Web Share API or the clipboard, not through a link.
- A shared classroom device is the normal case: nothing per-user survives sign-out on the device,
  and signing out removes the link between the device's session and the student.
- `<Html>` renders trusted repo content only. Never pass it user input or database text without
  sanitizing first.
- The audit log identifies a student by id and class only.
- Error tracking (Sentry) must scrub names and free text before it is switched on.
