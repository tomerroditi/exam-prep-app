/** The app's mark: a graduation cap on a purple tile. Decorative; the app name sits beside it. */
export function AppLogo({ size = 52 }: { size?: number }) {
  return (
    <div className="authLogo" style={{ inlineSize: size, blockSize: size, borderRadius: size * 0.27 }} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 9.5 12 5l10 4.5-10 4.5L2 9.5Z" />
        <path d="M6 11.3v4.2c0 1.4 2.7 3 6 3s6-1.6 6-3v-4.2" />
        <path d="M22 9.5v5" />
      </svg>
    </div>
  );
}
