// Cloudflare Turnstile, the one third-party script allowed on a page a child sees (see
// .claude/rules/children-and-privacy.md). It is loaded only when a site key is configured, and
// only on the sign-in forms.
//
// Two modes:
// - "visible" (teacher sign-up, the one form that creates an account): the box is on the form
//   and checks the visitor straight away.
// - "onDemand" (every sign-in): nothing shows and nothing runs until the form asks for a token on
//   submit. The box appears only if Cloudflare needs the visitor to tick it.
// A token works once: `getToken` resets the widget after handing one out.
import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

interface TurnstileApi {
  render(el: HTMLElement, options: Record<string, unknown>): string;
  execute(widgetId: string): void;
  reset(widgetId: string): void;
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

export type CaptchaMode = "visible" | "onDemand";

export interface CaptchaHandle {
  /**
   * A fresh token for one attempt. Waits for the check, and for the visitor if Cloudflare asks
   * them to tick the box. Rejects when the check fails or cannot load.
   */
  getToken(): Promise<string>;
}

interface Props {
  siteKey: string;
  mode: CaptchaMode;
  /** UI locale, so any challenge text matches the page. */
  language: string;
}

const Captcha = forwardRef<CaptchaHandle, Props>(function Captcha({ siteKey, mode, language }, ref) {
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<{ api: TurnstileApi; id: string } | null>(null);
  /** A token not handed out yet (visible mode checks before anyone asks). */
  const held = useRef<string | null>(null);
  /** The form waiting on submit. */
  const waiter = useRef<{ resolve: (token: string) => void; reject: (error: Error) => void } | null>(null);
  /** The last check failed: the next request starts it again. */
  const failed = useRef(false);
  /** An on-demand check is under way. */
  const running = useRef(false);

  useEffect(() => {
    let cancelled = false;
    const fail = (error: Error) => {
      failed.current = true;
      running.current = false;
      waiter.current?.reject(error);
      waiter.current = null;
    };
    loadTurnstile()
      .then((api) => {
        if (cancelled || !box.current) return;
        const id = api.render(box.current, {
          sitekey: siteKey,
          language,
          theme: "light",
          size: "flexible",
          appearance: mode === "visible" ? "always" : "interaction-only",
          execution: mode === "visible" ? "render" : "execute",
          callback: (token: string) => {
            running.current = false;
            failed.current = false;
            if (!waiter.current) {
              held.current = token;
              return;
            }
            waiter.current.resolve(token);
            waiter.current = null;
            api.reset(id);
          },
          "expired-callback": () => {
            held.current = null;
          },
          "error-callback": () => fail(new Error("captcha check failed")),
        });
        widget.current = { api, id };
        // Submit was pressed before the script finished loading.
        if (waiter.current && mode === "onDemand") start();
      })
      .catch((error: Error) => !cancelled && fail(error));
    return () => {
      cancelled = true;
      // A form still waiting would otherwise stay busy for good.
      waiter.current?.reject(new Error("captcha closed"));
      waiter.current = null;
      if (widget.current) widget.current.api.remove(widget.current.id);
      widget.current = null;
      held.current = null;
      running.current = false;
    };
  }, [siteKey, mode, language]);

  function start() {
    const w = widget.current;
    if (!w || running.current) return;
    running.current = true;
    w.api.execute(w.id);
  }

  useImperativeHandle(ref, () => ({
    getToken() {
      const w = widget.current;
      if (held.current && w) {
        const token = held.current;
        held.current = null;
        w.api.reset(w.id); // a visible widget checks again at once, ready for a second attempt
        return Promise.resolve(token);
      }
      // The script never loaded: nothing can produce a token on this page load.
      if (failed.current && !w) return Promise.reject(new Error("captcha unavailable"));
      return new Promise<string>((resolve, reject) => {
        waiter.current = { resolve, reject };
        if (failed.current && w) {
          failed.current = false;
          w.api.reset(w.id);
        }
        if (mode === "onDemand") start();
      });
    },
  }));

  return <div ref={box} className={mode === "visible" ? "captcha" : "captcha onDemand"} />;
});

export default Captcha;
