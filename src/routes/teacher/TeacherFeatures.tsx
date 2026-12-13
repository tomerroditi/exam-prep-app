import { useTranslation } from "react-i18next";

const FEATURES = ["students", "progress", "units", "games", "preview", "privacy"] as const;

/** What a teacher can do once set up, so a new teacher knows what to expect. */
export default function TeacherFeatures({ isAdmin }: { isAdmin: boolean }) {
  const { t } = useTranslation();
  const items = isAdmin ? [...FEATURES, "admin" as const] : FEATURES;
  return (
    <section className="card" aria-labelledby="features-title">
      <h2 id="features-title">{t("setup.featuresTitle")}</h2>
      <ul className="feature-list">
        {items.map((id) => (
          <li key={id}>
            <b>{t(`setup.features.${id}.title`)}</b>
            <p className="sub">{t(`setup.features.${id}.body`)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
