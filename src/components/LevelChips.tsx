/** One level of a task in the all-levels view: its name, what the child scored there and whether it can be played. */
export interface LevelChip {
  level: number;
  name: string;
  /** Short result, such as the best score. */
  mark?: string;
  state: "open" | "passed" | "used" | "locked";
}

/** A row of buttons, one per level, on a task card in the all-levels view. */
export function LevelChips({ chips, onPick, label }: { chips: LevelChip[]; onPick: (chip: LevelChip) => void; label: string }) {
  return (
    <div className="lvchips" role="group" aria-label={label}>
      {chips.map((chip) => (
        <button key={chip.level} type="button" className={`lvchip ${chip.state}`} aria-disabled={chip.state === "locked" || chip.state === "used"} onClick={() => onPick(chip)}>
          {chip.state === "locked" && <span aria-hidden="true">🔒 </span>}
          {chip.name}
          {chip.mark && <small>{chip.mark}</small>}
        </button>
      ))}
    </div>
  );
}
