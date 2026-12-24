// Typed access to the Tnufa exam bank (מאגר מבחני תנופה), Hebrew, grade 4. The raw files are a
// verbatim port of the author's site; this file is the only place that reads them.
import type { Exam, Item, LashonItem } from "../../units/tnufa/types";
import * as exams from "./exams.raw";
import * as lashon from "./lashon.raw";
import * as plan from "./plan.raw";

export { CONTENT_DIR, CONTENT_LOCALE, EXAM_COUNT, UNIT_ID } from "./meta";

// The comic pictures, by name (`e1p1` is exam 1, panel 1).
const pictures = import.meta.glob<string>("./media/*.webp", { eager: true, import: "default" });
const picture = (name: string) => pictures[`./media/${name}.webp`];

const withPictures = (e: Exam): Exam => (e.comic ? { ...e, comic: { ...e.comic, panels: e.comic.panels.map((p) => ({ ...p, img: picture(p.img) })) } } : e);

// Two fixes to the author's data, both approved by her. The raw file stays as she wrote it.
// - Exam 10's question 17 orders five events, and her answer gave the last of them place 6, so no
//   answer could be right. It is 5, by the story ("סבא לקח את השעון" is fourth and "נועה זכרה
//   כמעט הכול" fifth).
// - Exam 1's question 3 has "בשתייםשלוש" without its maqaf; her other exams write "בשתיים־שלוש".
const fixItem = (n: number, i: Item): Item => {
  if (n === 10 && i.kind === "order" && i.n === "17") return { ...i, order: i.order.map((p) => (p === 6 ? 5 : p)) };
  if (n === 1 && i.n === "3") return { ...i, q: i.q.replace("בשתייםשלוש", "בשתיים־שלוש") };
  return i;
};
const fixes = (e: Exam): Exam => ({ ...e, sections: e.sections.map((s) => ({ ...s, items: s.items.map((i) => fixItem(e.n, i)) })) });

export const EXAMS: Exam[] = exams.EXAMS.map(withPictures).map(fixes);
export const SIM: Exam = exams.SIM;
export const SIM_MINUTES = exams.SIM_MINUTES;
export const TEST_DATE = exams.TEST_DATE;
export const STRATEGIES = exams.STRATEGIES;
export const STRATEGY_COLORS = exams.STRATEGY_COLORS;

export const LASHON_AREAS = lashon.LASHON_AREAS;
export const lashonOf = (n: number): LashonItem[] => lashon.LASHON[String(n)] ?? [];

export const WEEKS = plan.WEEKS;
export const PLAN_TOOLS = plan.TOOLS;

/** Every picture's name, for the checks. */
export const PICTURE_NAMES = Object.keys(pictures).map((k) => k.replace(/^\.\/media\/|\.webp$/g, ""));
