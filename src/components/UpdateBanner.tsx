import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useRegisterSW } from "virtual:pwa-register/react";

/** How often an open tab asks the server whether a new build is out. */
const CHECK_EVERY_MS = 60 * 60 * 1000;

/**
 * Shows "a new version is available" once a new build has downloaded. The new build waits until
 * the user taps Reload, so a deploy never reloads the page under a child in the middle of a round.
 * An open tab checks for a new build every hour and whenever it comes back into view: the app
 * changes screens without loading pages, so the browser's own check alone could take days.
 */
export default function UpdateBanner() {
  const { t } = useTranslation();
  const [registration, setRegistration] = useState<ServiceWorkerRegistration>();
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({ onRegisteredSW: (_url, reg) => setRegistration(reg) });

  useEffect(() => {
    if (!registration) return;
    const check = () => {
      if (registration.installing || !navigator.onLine) return;
      // A failed check (offline, server down) just waits for the next one.
      registration.update().catch(() => {});
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") check();
    };
    const timer = setInterval(check, CHECK_EVERY_MS);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [registration]);

  const reload = async () => {
    // A tab opened on the very first visit is not run by the service worker, so the new build
    // taking over does not reload it (the plugin waits for that): reload it ourselves.
    const controlled = Boolean(navigator.serviceWorker?.controller);
    await updateServiceWorker(true);
    if (!controlled) window.location.reload();
  };

  if (!needRefresh) return null;
  return (
    <div className="banner" role="status">
      {t("pwa.updateAvailable")}
      <button type="button" className="btn small" onClick={() => void reload()}>
        {t("pwa.reload")}
      </button>
    </div>
  );
}
