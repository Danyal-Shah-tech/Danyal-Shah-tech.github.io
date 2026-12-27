/** The way words travel: out of the fitted elbow, down the glass, round the bend and home. Lengths are design pixels. */

const BEND = 86;

export interface Run {
  /** Where the loose elbow belongs: the middle of its way in. */
  x: number;
  y: number;
  /** Middle of the lower run. */
  low: number;
  /** Where the lower run ends. Wide screens turn down there into the pipe beside the text. */
  end: number;
  turnsDown: boolean;
}

interface Piece {
  length: number;
  at(s: number): { x: number; y: number; angle: number };
  /** For bends: towards their centre, 0 at both ends and 1 halfway. */
  inward?(s: number): { x: number; y: number };
}

const line = (x: number, y: number, angle: number, length: number): Piece => ({
  length,
  at: (s) => ({ x: x + Math.cos((angle * Math.PI) / 180) * s, y: y + Math.sin((angle * Math.PI) / 180) * s, angle }),
});

/** A quarter circle that starts at (x, y) heading `angle` and turns right (1) or left (-1). */
const quarter = (x: number, y: number, angle: number, turn: 1 | -1): Piece => {
  const toCentre = ((angle + turn * 90) * Math.PI) / 180;
  const cx = x + Math.cos(toCentre) * BEND;
  const cy = y + Math.sin(toCentre) * BEND;
  return {
    length: (Math.PI / 2) * BEND,
    at: (s) => {
      const turned = turn * (s / BEND);
      const from = toCentre + Math.PI + turned;
      return { x: cx + Math.cos(from) * BEND, y: cy + Math.sin(from) * BEND, angle: angle + (turned * 180) / Math.PI };
    },
    inward: (s) => {
      const from = toCentre + Math.PI + turn * (s / BEND);
      const much = Math.sin((s / BEND) * 2);
      return { x: -Math.cos(from) * much, y: -Math.sin(from) * much };
    },
  };
};

export function route({ x, y, low, end, turnsDown }: Run) {
  const right = x + BEND;
  const pieces: Piece[] = [
    quarter(x, y, 0, 1),
    line(right, y + BEND, 90, low - y - BEND * 2),
    quarter(right, low - BEND, 90, 1),
    line(right - BEND, low, 180, right - BEND - end),
    ...(turnsDown ? [quarter(end, low, 180, -1), line(end - BEND, low + BEND, 90, 90)] : []),
  ];
  const length = pieces.reduce((sum, piece) => sum + piece.length, 0);
  const toLow = pieces[0]!.length + pieces[1]!.length + pieces[2]!.length;
  return {
    length,
    /** How far it is to the glass, which starts under the fitted part's flange. */
    glass: pieces[0]!.length + 39,
    /** How far it is to the start of the lower run. */
    low: toLow,
    /** The point `s` along the way. `tilt` turns text so that it reads left to right on the lower run. */
    at(s: number) {
      let left = Math.max(0, Math.min(s, length));
      const piece = pieces.find((p) => {
        if (left <= p.length) return true;
        left -= p.length;
        return false;
      });
      const point = piece ? piece.at(left) : pieces.at(-1)!.at(pieces.at(-1)!.length);
      return { x: point.x, y: point.y, tilt: point.angle - 180, inward: piece?.inward?.(left) ?? { x: 0, y: 0 } };
    },
    /** How far along the lower run's point `px` is. */
    along: (px: number) => toLow + (right - BEND - px),
  };
}
