import type { ReactNode } from "react";

// Panel, light panel, shaded side. A row of balloons walks through them in order.
const COLOURS = [
  ["#c3b2ff", "#e4dbff", "#8a72d8"],
  ["#ffabc8", "#ffd7e5", "#d8759c"],
  ["#a9e3d0", "#d8f6eb", "#62ad98"],
  ["#ffc6a3", "#ffe6d3", "#d98d62"],
  ["#a9d6f5", "#d8edfb", "#5f9cc9"],
];

/** A hot-air balloon with a white badge for an icon. A drawing only: the name goes beside it. */
export function Balloon({ colour, children }: { colour: number; children: ReactNode }) {
  const [panel, light, shade] = COLOURS[colour % COLOURS.length];
  return (
    <span className="balloon" aria-hidden="true">
      <svg viewBox="-84 -104 168 246" focusable="false">
        <path d="M0-103l4 9 10 1-8 6 3 10-9-5-9 5 3-10-8-6 10-1z" fill="#ffe08a" stroke="#e6b84f" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M-36 66L-15 116M36 66L15 116M-10 82L-7 116M10 82L7 116" stroke="#8a4a6e" strokeWidth="2" />
        <path d="M-18 114h36l-4 24q-14 3-28 0z" fill="#ffe08a" stroke="#d9a94a" strokeWidth="2" />
        <path d="M0-82C-54-82-82-40-82-4C-82 34-46 56-20 84H20C46 56 82 34 82-4C82-40 54-82 0-82z" fill={panel} />
        <path d="M0-82C-38-62-56-34-54-2C-52 34-30 60-13 84H13C30 60 52 34 54-2C56-34 38-62 0-82z" fill={light} />
        <path d="M0-82C-20-58-26-30-25 0C-24 34-14 62-6 84H6C14 62 24 34 25 0C26-30 20-58 0-82z" fill={panel} />
        <path d="M20 84C46 56 82 34 82-4C82-40 54-82 0-82C60-50 66 20 20 84z" fill={shade} opacity=".3" />
        <circle cx="0" cy="-12" r="34" fill="#fff" stroke="#ffe08a" strokeWidth="4" />
      </svg>
      <span className="balloon-ic">{children}</span>
    </span>
  );
}
