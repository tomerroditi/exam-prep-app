import { useTranslation } from "react-i18next";
import { useRewards } from "./RewardsProvider";

/**
 * The device's own mute button. It is not shown when the teacher has switched sound off for the class.
 * `look` fits it to where it sits: a small button (default), a place in the phone's bottom bar
 * (`tab`), or a row in the sidebar (`side`).
 */
export function MuteButton({ look = "button" }: { look?: "button" | "tab" | "side" }) {
  const { t } = useTranslation();
  const { allowed, muted, toggleMute, cue } = useRewards();
  if (!allowed) return null;
  const className = { button: "btn small icon", tab: "bottom-tab", side: "side-link side-sound" }[look];
  const icon = muted ? "🔇" : "🔊";
  return (
    <button
      type="button"
      className={className}
      aria-pressed={!muted}
      aria-label={t(muted ? "nav.soundOff" : "nav.soundOn")}
      title={t(muted ? "nav.soundOff" : "nav.soundOn")}
      onClick={() => {
        toggleMute();
        // Turning sound on answers with a sound, so the child hears that it worked.
        if (muted) cue("tap");
      }}
    >
      {look === "button" ? (
        <span aria-hidden="true">{icon}</span>
      ) : (
        <>
          <span className={look === "tab" ? "bottom-ic" : "side-ic"} aria-hidden="true">
            {icon}
          </span>
          <span className={look === "tab" ? "bottom-label" : "side-label"} aria-hidden="true">
            {t(muted ? "nav.soundShortOff" : "nav.soundShortOn")}
          </span>
        </>
      )}
    </button>
  );
}
