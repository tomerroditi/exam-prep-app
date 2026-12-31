import closed from "./book-building.svg";
import openDoorway from "./book-building-open.svg";

/** The learning building: four stacked books under an open-book roof. */
export function BookBuilding() {
  return (
    <span className="bookb" aria-hidden="true">
      <img src={closed} alt="" width={330} height={472} />
    </span>
  );
}

function DoorLeaf({ side }: { side: "l" | "r" }) {
  return (
    <svg className={`bookb-leaf ${side}`} viewBox="0 0 30 72" focusable="false">
      <g transform={side === "r" ? "matrix(-1 0 0 1 30 0)" : undefined}>
        <path d="M30 72V0A30 24 0 0 0 0 24V72z" fill="#a98ff0" />
        <path d="M25 40V9Q7 11 6 26V40z" fill="#fff0b8" />
        <rect x="6" y="46" width="19" height="20" rx="3" fill="none" stroke="#fff" strokeWidth="2" />
        <circle cx="26" cy="44" r="2.4" fill="#ffd257" />
      </g>
    </svg>
  );
}

/** The same building close up, with doors that swing open when `open` is set. */
export function BookBuildingFront({ open }: { open: boolean }) {
  return (
    <span className={`bookb front ${open ? "open" : ""}`} aria-hidden="true">
      <img src={openDoorway} alt="" width={330} height={472} />
      <span className="bookb-door">
        <DoorLeaf side="l" />
        <DoorLeaf side="r" />
      </span>
    </span>
  );
}
