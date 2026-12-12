// Cloudflare Turnstile, the one third-party script allowed on a page a child sees (see
// .claude/rules/children-and-privacy.md). It is loaded only when a site key is configured, and
// only on the sign-in forms. A token is good for one sign-in: remount the widget (change its
// `key`) after every attempt to get a fresh one.
import { useEffect, useRef } from "react";

interface TurnstileApi {
  render(el: HTMLElement, options: Record<string, unknown>): string;
  remove(widgetId: string): void;
}
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let loading: Promise<TurnstileApi> | null = null;

function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  loading ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("turnstile missing")));
    script.onerror = () => {
      loading = null; // let a later mount try again
      reject(new Error("turnstile failed to load"));
    };
    document.head.appendChild(script);
  });
  return loading;
}

interface Props {
  siteKey: string;
  /** UI locale, so any challenge text matches the page. */
  language: string;
  /** A fresh token, or null when it expired or the check failed. */
  onToken: (token: string | null) => void;
  /** The widget could not run (script blocked, network error). */
  onError: () => void;
}

export default function Captcha({ siteKey, language, onToken, onError }: Props) {
  const box = useRef<HTMLDivElement>(null);
  // Callbacks change on every render; the widget is created once per mount.
  const handlers = useRef({ onToken, onError });
  handlers.current = { onToken, onError };

  useEffect(() => {
    let widgetId: string | null = null;
    let cancelled = false;
    loadTurnstile()
      .then((api) => {
        if (cancelled || !box.current) return;
        widgetId = api.render(box.current, {
          sitekey: siteKey,
          language,
          theme: "light",
          size: "flexible",
          // Invisible unless Cloudflare needs the visitor to tick a box.
          appearance: "interaction-only",
          callback: (token: string) => handlers.current.onToken(token),
          "expired-callback": () => handlers.current.onToken(null),
          "error-callback": () => {
            handlers.current.onToken(null);
            handlers.current.onError();
          },
        });
      })
      .catch(() => !cancelled && handlers.current.onError());
    return () => {
      cancelled = true;
      if (widgetId && window.turnstile) window.turnstile.remove(widgetId);
    };
  }, [siteKey, language]);

  return <div ref={box} className="captcha" />;
}
