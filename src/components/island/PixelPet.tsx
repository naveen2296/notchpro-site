"use client";

import { useEffect, useState } from "react";

// Pixel pets for the resting island, drawn here from our own sprites ("#" is a lit pixel).

const CAT = [
  [
    "..............#...#.",
    "..............#####.",
    "#.............#.#.#.",
    "#.............#####.",
    ".#..##########.###..",
    "..##############....",
    "...#############....",
    "...##.........##....",
    "...#...........#....",
    "...#...........#....",
  ],
  [
    "..............#...#.",
    "..............#####.",
    ".#............#.#.#.",
    ".#............#####.",
    "..#.##########.###..",
    "..##############....",
    "...#############....",
    "..##..........##....",
    ".#.............##...",
    "#...............#...",
  ],
];

const DOG = [
  [
    "..............###...",
    ".............#####..",
    "#............##.####",
    "#............#######",
    ".#...........####...",
    "..##############....",
    "..##############....",
    "..###.........##....",
    "..#.#.........#.#...",
    "..#.#.........#.#...",
  ],
  [
    "..............###...",
    ".............#####..",
    ".#...........##.####",
    ".#...........#######",
    "..#..........####...",
    "..##############....",
    "..##############....",
    "..###.........##....",
    ".#..#........#..#...",
    "#....#......#....#..",
  ],
];

const BUNNY = [
  [
    "........###.....",
    "...........##...",
    "....#########...",
    "..############..",
    ".##############.",
    ".##############.",
    "..##.......##...",
  ],
  [
    ".........###....",
    "...........##...",
    "....#########...",
    "..############..",
    ".##############.",
    ".##############.",
    "..##.......##...",
  ],
];

const SPRITES = { cat: CAT, dog: DOG, bunny: BUNNY } as const;
export type PetKind = keyof typeof SPRITES;

function Sprite({ rows, px }: { rows: string[]; px: number }) {
  const w = rows[0].length;
  const h = rows.length;
  return (
    <svg width={w * px} height={h * px} viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" aria-hidden>
      {rows.flatMap((row, y) =>
        [...row].map((c, x) => (c === "#" ? <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill="currentColor" /> : null)),
      )}
    </svg>
  );
}

/** A pet that walks back and forth along the pill (the bunny naps). */
export function PixelPet({ kind = "cat", px = 2, track = 120 }: { kind?: PetKind; px?: number; track?: number }) {
  const frames = SPRITES[kind];
  const sleeping = kind === "bunny";
  const [{ frame, pos, dir }, setState] = useState({ frame: 0, pos: Math.round(track / 3), dir: 1 });

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(
      () =>
        setState((s) => {
          const frame = (s.frame + 1) % frames.length;
          if (sleeping) return { ...s, frame };
          let dir = s.dir;
          let pos = s.pos + dir * 3;
          if (pos > track || pos < 0) {
            dir = -dir;
            pos = s.pos + dir * 3;
          }
          return { frame, pos, dir };
        }),
      sleeping ? 900 : 170,
    );
    return () => window.clearInterval(id);
  }, [frames.length, sleeping, track]);

  return (
    <div className="relative flex items-end" style={{ width: track + frames[0][0].length * px, height: frames[0].length * px }}>
      <div
        className="absolute bottom-0"
        style={{ left: pos, transform: dir < 0 ? "scaleX(-1)" : undefined, transition: "left 170ms linear" }}
      >
        <Sprite rows={frames[frame % frames.length]} px={px} />
      </div>
      {sleeping && (
        <span
          className="absolute font-mono text-[9px] font-bold leading-none"
          style={{ left: frames[0][0].length * px - 2, top: -10, animation: "float-y 2.4s ease-in-out infinite", opacity: 0.8 }}
        >
          z<span className="text-[7px]">z</span>
        </span>
      )}
    </div>
  );
}
