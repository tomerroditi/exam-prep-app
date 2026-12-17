// Draws the installed-app icons (the logo with the app name under it) as PNG files in public/icons/.
// Run it again after changing the logo or the name: `node scripts/make-app-icons.mjs`.
// It needs Playwright's Chromium, which is not a project dependency (it comes with the dev container).
import { createRequire } from "node:module";
import { mkdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// require() (not import) so a Playwright installed outside the project is found too.
const { chromium } = createRequire(import.meta.url)("playwright");
const root = new URL("..", import.meta.url);
const font = (weight) =>
  readFileSync(new URL(`node_modules/@fontsource/rubik/files/rubik-hebrew-${weight}-normal.woff2`, root)).toString("base64");

const NAME = "הקסם שבלמידה";
const BYLINE = "אלמוג עזרא";
const INK = "#d6416b";

// The same drawing as src/components/AppLogo.tsx, in a 620 × 380 box.
const MARK = `<defs><linearGradient id="p" x1="0" x2="1"><stop offset="0" stop-color="#b57ad0"/><stop offset=".6" stop-color="#cf86c6"/><stop offset="1" stop-color="#e3a3d6"/></linearGradient><linearGradient id="r" x1="0" x2="1"><stop offset="0" stop-color="#f05f8a"/><stop offset="1" stop-color="#f39ab4"/></linearGradient><linearGradient id="b" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#f7c55a"/><stop offset=".55" stop-color="#fbd98c"/><stop offset=".8" stop-color="#f7a9b9"/><stop offset="1" stop-color="#f48aa6"/></linearGradient><linearGradient id="h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c58ad6"/><stop offset="1" stop-color="#b56cc4"/></linearGradient></defs><g fill="none"><path d="M5 358Q150 275 300 368Q150 305 5 358Z" fill="url(#p)"/><path d="M33 293Q165 135 300 290Q165 164 33 293Z" fill="url(#p)"/><path d="M163 258Q197 292 230 260" stroke="#f2955c" stroke-width="11" stroke-linecap="round"/><path d="M302 368Q445 205 588 335Q445 240 302 368Z" fill="url(#r)"/><path d="M365 235C300 170 285 80 335 68C365 62 392 78 405 95" stroke="url(#h)" stroke-width="20" stroke-linecap="round"/><path d="M405 95C428 62 462 44 492 48C548 58 548 128 490 192C432 252 318 268 300 362" stroke="url(#b)" stroke-width="28" stroke-linecap="round"/><path d="M535 -4Q540 23 567 28Q540 33 535 60Q530 33 503 28Q530 23 535 -4Z" fill="#f6b51e"/></g>`;

/** The icon on a 512 square; `scale` shrinks the content toward the centre (maskable icons are cropped to a circle). */
function page(scale) {
  return `<!doctype html><html dir="rtl"><head><style>
@font-face{font-family:R;font-weight:400;src:url(data:font/woff2;base64,${font(400)})}
@font-face{font-family:R;font-weight:600;src:url(data:font/woff2;base64,${font(600)})}
html,body{margin:0}
#icon{inline-size:512px;block-size:512px;background:#fff;display:grid;place-items:center}
.c{transform:scale(${scale});display:flex;flex-direction:column;align-items:center;font-family:R}
svg{inline-size:372px;block-size:228px;overflow:visible}
.name{margin-block-start:26px;font-weight:600;font-size:64px;line-height:1;color:${INK}}
.by{margin-block-start:16px;font-weight:400;font-size:34px;line-height:1;letter-spacing:.32em;margin-inline-start:-.32em;color:${INK}}
</style></head><body><div id="icon"><div class="c">
<svg viewBox="-10 -10 620 390">${MARK}</svg><div class="name">${NAME}</div><div class="by">${BYLINE}</div>
</div></div></body></html>`;
}

const out = fileURLToPath(new URL("public/icons/", root));
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
for (const [file, size, scale] of [
  ["app-512.png", 512, 0.94],
  ["app-192.png", 192, 0.94],
  ["app-maskable-512.png", 512, 0.72],
  ["apple-touch-icon.png", 180, 0.86],
]) {
  const tab = await browser.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: size / 512 });
  await tab.setContent(page(scale));
  await tab.evaluate(() => document.fonts.ready);
  await tab.locator("#icon").screenshot({ path: out + file });
  await tab.close();
}
await browser.close();
console.log("Wrote", out);
