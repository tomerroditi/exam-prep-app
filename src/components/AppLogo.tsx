import { useId } from "react";
import { useTranslation } from "react-i18next";

/** The drawing of the app's mark: an open book whose middle page rises into a heart, with a gold sparkle. */
function Mark() {
  // Gradient ids must be unique on the page, since the logo can appear more than once.
  const id = useId();
  const [page, rightPage, ribbon, heart] = ["page", "right", "ribbon", "heart"].map((name) => `${id}-${name}`);
  return (
    <svg viewBox="-12 -8 624 384" fill="none">
      <defs>
        <linearGradient id={page} x1="0" x2="1">
          <stop offset="0" stopColor="#b57ad0" />
          <stop offset=".6" stopColor="#cf86c6" />
          <stop offset="1" stopColor="#e3a3d6" />
        </linearGradient>
        <linearGradient id={rightPage} x1="0" x2="1">
          <stop offset="0" stopColor="#f05f8a" />
          <stop offset="1" stopColor="#f39ab4" />
        </linearGradient>
        <linearGradient id={ribbon} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#f7c55a" />
          <stop offset=".55" stopColor="#fbd98c" />
          <stop offset=".8" stopColor="#f7a9b9" />
          <stop offset="1" stopColor="#f48aa6" />
        </linearGradient>
        <linearGradient id={heart} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c58ad6" />
          <stop offset="1" stopColor="#b56cc4" />
        </linearGradient>
      </defs>
      <path d="M5 358Q150 280 300 368Q150 302 5 358Z" fill={`url(#${page})`} />
      <path d="M33 293Q165 140 300 290Q165 160 33 293Z" fill={`url(#${page})`} />
      <path d="M163 258Q197 292 230 260" stroke="#f2955c" strokeWidth="9" strokeLinecap="round" />
      <path d="M302 368Q445 210 588 335Q445 236 302 368Z" fill={`url(#${rightPage})`} />
      <path d="M365 235C300 170 285 80 335 68C365 62 392 78 405 95" stroke={`url(#${heart})`} strokeWidth="18" strokeLinecap="round" />
      <path d="M405 95C428 62 462 44 492 48C548 58 548 128 490 192C432 252 318 268 300 362" stroke={`url(#${ribbon})`} strokeWidth="26" strokeLinecap="round" />
      <path d="M535 0Q539 24 563 28Q539 32 535 56Q531 32 507 28Q531 24 535 0Z" fill="#f6b51e" />
    </svg>
  );
}

/**
 * The app's mark on a white tile. Decorative; the app name sits beside it. `public/icon.svg` is
 * the same drawing.
 */
export function AppLogo({ size = 52 }: { size?: number }) {
  return (
    <div className="authLogo" style={{ inlineSize: size, blockSize: size, borderRadius: size * 0.27 }} aria-hidden="true">
      <Mark />
    </div>
  );
}

/** The author's full logo: the mark with the app's name and her name under it, as on the installed app's icon. The page's heading. */
export function FullLogo() {
  const { t } = useTranslation();
  return (
    <h1 className="fullLogo">
      <span aria-hidden="true">
        <Mark />
      </span>
      {t("appName")}
      <small>{t("author")}</small>
    </h1>
  );
}
