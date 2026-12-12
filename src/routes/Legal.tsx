import { useEffect } from "react";
import { Trans, useTranslation } from "react-i18next";
import { Link } from "react-router";
import { AppLogo } from "../components/AppLogo";

/** The day the privacy policy and terms last changed in substance. Bump it with any such edit. */
const LEGAL_UPDATED = "2026-12-12";

/** Where privacy requests go. Optional: without it, requests go through the school. */
const contactEmail = (import.meta.env.VITE_CONTACT_EMAIL as string | undefined) || null;

type Section = { h: string; p: string[] };

/**
 * The privacy policy or the terms of use. Open to everyone, signed in or not, because Google
 * sign-in links to both and visitors must be able to read them before signing in.
 */
export default function Legal({ doc }: { doc: "privacy" | "terms" }) {
  const { t, i18n } = useTranslation();
  // The links sit in the footer, so arriving from one leaves the page scrolled to its end.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [doc]);
  const sections = t(`${doc}.sections`, { returnObjects: true }) as Section[];
  const date = new Intl.DateTimeFormat(i18n.language, { dateStyle: "long" }).format(new Date(LEGAL_UPDATED));

  return (
    <div className="legalPage">
      <Link to="/" className="brand">
        <AppLogo size={36} />
        <span>{t("appName")}</span>
      </Link>
      <article className="card legal">
        <h1>{t(`${doc}.title`)}</h1>
        <p className="sub">{t("legal.updated", { date })}</p>
        <p>{t(`${doc}.intro`)}</p>
        {sections.map((section) => (
          <section key={section.h}>
            <h2>{section.h}</h2>
            {section.p.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>
        ))}
        <p>
          {contactEmail ? (
            // dir="ltr" isolates the address, Latin text inside a possibly Hebrew sentence.
            <Trans i18nKey="legal.contact" values={{ email: contactEmail }} components={{ mail: <a href={`mailto:${contactEmail}`} dir="ltr" /> }} />
          ) : (
            t("legal.contactNoEmail")
          )}
        </p>
        <Link to="/" className="link back">
          {t("legal.back")}
        </Link>
      </article>
    </div>
  );
}
