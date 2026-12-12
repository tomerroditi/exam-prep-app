import { useTranslation } from "react-i18next";
import { useRewards } from "./RewardsProvider";

/** The device's own mute button. It is not shown when the teacher has switched sound off for the class. */
export function MuteButton() {
  const { t } = useTranslation();
  const { allowed, muted, toggleMute, cue } = useRewards();
  if (!allowed) return null;
  return (
    <button
      type="button"
      className="btn small icon"
      aria-pressed={!muted}
      aria-label={t(muted ? "nav.soundOff" : "nav.soundOn")}
      title={t(muted ? "nav.soundOff" : "nav.soundOn")}
      onClick={() => {
        toggleMute();
        // Turning sound on answers with a sound, so the child hears that it worked.
        if (muted) cue("tap");
      }}
    >
      <span aria-hidden="true">{muted ? "🔇" : "🔊"}</span>
    </button>
  );
}
