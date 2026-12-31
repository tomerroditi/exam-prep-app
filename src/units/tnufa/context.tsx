// What the bank's screens share while it is open: each exam's points so far and the marker
// highlights. Both live in memory only, as on the author's site ("on a full refresh you start
// again"), so nothing a child did stays on a shared device; what is saved, for the teacher, is each finished
// exam's score, and of an exam left in the middle how many questions were answered.
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { Session } from "../../data";

/** Points per question number, for one exam's score sheet (`mivhan-3`, `lashon-3`, `simulatsia`). */
export type Sheet = Record<string, number>;

interface Bank {
  session: Session;
  base: string;
  sheets: Record<string, Sheet>;
  setPoints: (sheet: string, n: string, points: number) => void;
  /** The best total saved for each sheet in this visit, so a score is saved once and again only when it improves. */
  savedBest: Record<string, number>;
  /** How many answers of each unfinished sheet were saved in this visit. */
  savedAnswered: Record<string, number>;
  marks: Record<string, string>;
  toggleMark: (key: string, tool: string) => void;
  /** The marker in hand (a colour or the eraser), the same for the texts and the questions. */
  tool: string;
  setTool: (tool: string) => void;
}

const BankContext = createContext<Bank | null>(null);

export function BankProvider({ session, base, children }: { session: Session; base: string; children: ReactNode }) {
  const [sheets, setSheets] = useState<Record<string, Sheet>>({});
  const [marks, setMarks] = useState<Record<string, string>>({});
  const [savedBest] = useState<Record<string, number>>({});
  const [savedAnswered] = useState<Record<string, number>>({});
  const [tool, setTool] = useState("yellow");
  const value = useMemo<Bank>(
    () => ({
      session,
      base,
      sheets,
      savedBest,
      savedAnswered,
      // The best try counts, as on the author's site ("the highest score is kept").
      setPoints: (sheet, n, points) => setSheets((s) => ({ ...s, [sheet]: { ...s[sheet], [n]: Math.max(s[sheet]?.[n] ?? 0, points) } })),
      marks,
      toggleMark: (key, tool) =>
        setMarks((m) => {
          const next = { ...m };
          if (tool === "erase" || next[key] === tool) delete next[key];
          else next[key] = tool;
          return next;
        }),
      tool,
      setTool,
    }),
    [session, base, sheets, savedBest, savedAnswered, marks, tool],
  );
  return <BankContext.Provider value={value}>{children}</BankContext.Provider>;
}

export function useBank(): Bank {
  const bank = useContext(BankContext);
  if (!bank) throw new Error("useBank outside BankProvider");
  return bank;
}

/** One sheet's points and its setter, for the questions of one exam. */
const SheetContext = createContext<string>("");
export const SheetProvider = SheetContext.Provider;
export function useSheet() {
  const bank = useBank();
  const id = useContext(SheetContext);
  return { id, pts: bank.sheets[id] ?? {}, set: (n: string, points: number) => bank.setPoints(id, n, points) };
}
