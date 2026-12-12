import type { ReactNode } from "react";

/** How the mascot feels. Each mood has its own face, arms and movement. */
export type Mood = "idle" | "happy" | "cheering" | "thinking" | "encouraging";

const INK = "#2b2d5c";
const GOLD = "#f2b705";

// Where each hand is, per mood. The arms start at the star's sides and are drawn over it.
const HANDS: Record<Mood, { l: [number, number]; r: [number, number] }> = {
  idle: { l: [25, 76], r: [95, 76] },
  happy: { l: [17, 60], r: [103, 60] },
  cheering: { l: [15, 26], r: [105, 26] },
  thinking: { l: [25, 76], r: [72, 68] },
  encouraging: { l: [25, 76], r: [106, 38] },
};

function Eyes({ mood }: { mood: Mood }) {
  // Laughing eyes are arcs; the others are dots, looking up while thinking.
  if (mood === "happy" || mood === "cheering")
    return <path d="M47.5 51.5q4-6 8 0M64.5 51.5q4-6 8 0" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />;
  const dy = mood === "thinking" ? -2 : 0;
  const dx = mood === "thinking" ? 1.5 : 0;
  return (
    <>
      <circle cx={51.5 + dx} cy={50 + dy} r="3.2" fill={INK} />
      <circle cx={68.5 + dx} cy={50 + dy} r="3.2" fill={INK} />
      <circle cx={52.6 + dx} cy={48.8 + dy} r="1" fill="#fff" />
      <circle cx={69.6 + dx} cy={48.8 + dy} r="1" fill="#fff" />
    </>
  );
}

function Mouth({ mood }: { mood: Mood }) {
  if (mood === "cheering") return <path d="M52 57q8 13 16 0z" fill="#b4234c" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />;
  if (mood === "happy") return <path d="M53 57.5q7 9 14 0z" fill="#b4234c" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />;
  if (mood === "thinking") return <path d="M56 61q4-2 7 0" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />;
  return <path d={mood === "encouraging" ? "M52.5 58q7.5 7.5 15 0" : "M54 58.5q6 5 12 0"} fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />;
}

/**
 * The app's mascot: the gold star from the logo, with a face, arms and purple shoes. It is a
 * drawing only, so it is hidden from screen readers; what it says goes in `say`.
 */
export function Mascot({ mood = "idle", size = 96, say, className = "" }: { mood?: Mood; size?: number; say?: ReactNode; className?: string }) {
  const { l, r } = HANDS[mood];
  return (
    <div className={`mascot ${mood} ${className}`}>
      <svg viewBox="0 0 120 112" width={size} height={(size * 112) / 120} aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id="mascot-body" cx="42%" cy="34%" r="75%">
            <stop offset="0" stopColor="#ffe98a" />
            <stop offset="1" stopColor="#ffc928" />
          </radialGradient>
        </defs>
        <ellipse cx="60" cy="106" rx="30" ry="4" fill="#2b2d5c" opacity=".12" className="shadow" />
        <g className="body">
          {/* legs and shoes */}
          <path d="M40 84l-4 14M80 84l4 14" stroke={GOLD} strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="33" cy="100" rx="11" ry="6.5" fill="#7b61ff" />
          <ellipse cx="87" cy="100" rx="11" ry="6.5" fill="#7b61ff" />
          <path d="M26 98.5q6-3.5 12-.5M82 98q6-3 12 .5" fill="none" stroke="#c9bdff" strokeWidth="1.8" strokeLinecap="round" />
          {/* the star */}
          <path
            d="M60 14l11.2 24.6 26.8 3-20 18.3 5.5 26.5L60 73 36.5 86.4 42 59.9 22 41.6l26.8-3z"
            fill="url(#mascot-body)"
            stroke={GOLD}
            strokeWidth="7"
            strokeLinejoin="round"
          />
          <ellipse cx="45.5" cy="57" rx="3.6" ry="2.6" fill="#ff8fae" opacity=".75" />
          <ellipse cx="74.5" cy="57" rx="3.6" ry="2.6" fill="#ff8fae" opacity=".75" />
          <Eyes mood={mood} />
          <Mouth mood={mood} />
          {/* arms and white gloves */}
          <g className="arm l">
            <path d={`M41 61L${l[0]} ${l[1]}`} stroke={GOLD} strokeWidth="5" strokeLinecap="round" />
            <circle cx={l[0]} cy={l[1]} r="5.4" fill="#fff" stroke={GOLD} strokeWidth="2" />
          </g>
          <g className="arm r">
            <path d={`M79 61L${r[0]} ${r[1]}`} stroke={GOLD} strokeWidth="5" strokeLinecap="round" />
            <circle cx={r[0]} cy={r[1]} r="5.4" fill="#fff" stroke={GOLD} strokeWidth="2" />
          </g>
        </g>
        {mood === "cheering" && (
          <g className="sparkles" fill="#ff7aa2">
            <path d="M12 8l1.8 4.2L18 14l-4.2 1.8L12 20l-1.8-4.2L6 14l4.2-1.8z" />
            <path d="M108 6l1.5 3.5L113 11l-3.5 1.5L108 16l-1.5-3.5L103 11l3.5-1.5z" fill="#7b61ff" />
            <circle cx="96" cy="50" r="2.4" fill="#2fb35a" />
            <circle cx="24" cy="52" r="2.4" fill="#6cc4f0" />
          </g>
        )}
        {mood === "thinking" && (
          <g fill="#7b61ff">
            <circle cx="88" cy="34" r="2.2" />
            <circle cx="95" cy="25" r="3.2" />
            <circle cx="104" cy="13" r="5" />
          </g>
        )}
        {mood === "encouraging" && <path d="M104 18c-2.5-4-8-1.5-6 3 1 2.4 3.6 4 6 6 2.4-2 5-3.6 6-6 2-4.5-3.5-7-6-3z" fill="#ff7aa2" />}
      </svg>
      {say && <p className="bubble">{say}</p>}
    </div>
  );
}
