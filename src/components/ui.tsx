import { useCallback, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";

/**
 * Renders trusted HTML that ships in the repo (unit explanations and feedback).
 * Never pass user input or database text here: it is not sanitized.
 */
export function Html({ html, as: Tag = "div", className }: { html: string; as?: "div" | "span" | "p"; className?: string }) {
  return <Tag className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

/**
 * Wraps teaching content so it keeps its own language and direction under any UI locale.
 * The caller passes the unit's own `locale` and `dir`.
 */
export function Content({ children, className, locale, dir }: { children: ReactNode; className?: string; locale: string; dir: "rtl" | "ltr" }) {
  return (
    <div lang={locale} dir={dir} className={className}>
      {children}
    </div>
  );
}

export function Modal({ children, wide, onClose }: { children: ReactNode; wide?: boolean; onClose?: () => void }) {
  return (
    <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className={`card ${wide ? "wideM" : ""}`}>{children}</div>
    </div>
  );
}

/** Imperative confirm/notice dialogs: render `node` once, call `confirm()` or `notify()` from handlers. */
export function useDialogs() {
  const { t } = useTranslation();
  const [state, setState] = useState<{ message: string; onYes?: () => void } | null>(null);
  const close = useCallback(() => setState(null), []);
  const confirm = useCallback((message: string, onYes: () => void) => setState({ message, onYes }), []);
  const notify = useCallback((message: string) => setState({ message }), []);
  const node = state && (
    <Modal onClose={close}>
      <p style={{ marginBlockStart: 0 }}>{state.message}</p>
      <div className="row">
        {state.onYes ? (
          <>
            <button
              type="button"
              className="btn primary"
              onClick={() => {
                const { onYes } = state;
                close();
                onYes?.();
              }}
            >
              {t("common.yes")}
            </button>
            <button type="button" className="btn" onClick={close}>
              {t("common.cancel")}
            </button>
          </>
        ) : (
          <button type="button" className="btn primary" onClick={close}>
            {t("common.ok")}
          </button>
        )}
      </div>
    </Modal>
  );
  return { node, confirm, notify };
}

export function WordList({ words, background = "#fff" }: { words: string[]; background?: string }) {
  return (
    <div className="wordlist">
      {words.map((w, i) => (
        <span key={i} style={{ background }}>
          {w}
        </span>
      ))}
    </div>
  );
}
