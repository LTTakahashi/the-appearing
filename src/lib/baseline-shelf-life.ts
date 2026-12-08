// Pure model for the "baseline-shelf-life" interactive figure. Shared by the server
// render and the browser script so both always agree. The numbers are the study's
// group-level results (exploratory analysis N4); see src/data/baseline-shelf-life.ts.
import { SERIES, type ShelfLifeSeries } from '../data/baseline-shelf-life.ts';

export { SERIES };
export type { ShelfLifeSeries };

/** Longest gap the study reads, in weeks. */
export const MAX_AGE = 156;
/** Above this slope, a student's own past is the better reference; below it, the group average is. */
export const THRESHOLD = 0.5;
export const DEFAULT_AGE = 13;
/** Baseline ages the slider steps through: roughly even on the chart's log scale, with every expiry age. */
export const STOPS = [1, 2, 3, 4, 5, 6, 8, 10, 11, 13, 15, 18, 22, 26, 30, 36, 44, 52, 64, 75, 90, 104, 128, 156];

const NAMED: Record<number, string> = {
  13: 'one term', 26: 'half a year', 52: 'one year', 104: 'two years', 156: 'three years',
};

export const weeks = (n: number): string => (n === 1 ? '1 week' : `${n} weeks`);
export const ageLabel = (n: number): string => (NAMED[n] ? `${weeks(n)} · ${NAMED[n]}` : weeks(n));
export const ageNote = (n: number): string => NAMED[n] ?? '';

/** A baseline counts as expired from its registered expiry age on. */
export const isUsable = (s: ShelfLifeSeries, age: number): boolean => s.expiry === null || age < s.expiry;

export interface Baseline {
  key: string;
  label: string;
  expiry: number | null;
  slope: number;
}

export interface AgeState {
  age: number;
  usable: Baseline[];
  expired: Baseline[];
  summary: string;
}

const clampAge = (n: number): number => Math.min(MAX_AGE, Math.max(1, Math.round(n) || DEFAULT_AGE));

export function state(input: number): AgeState {
  const age = clampAge(input);
  const pick = (s: ShelfLifeSeries): Baseline => ({ key: s.key, label: s.label, expiry: s.expiry, slope: s.slope[age - 1] });
  const usable = SERIES.filter((s) => isUsable(s, age)).map(pick);
  const expired = SERIES.filter((s) => !isUsable(s, age)).map(pick);
  return {
    age,
    usable,
    expired,
    summary: `At ${weeks(age)}, ${usable.length} of ${SERIES.length} baselines still beat the group average.`,
  };
}

/** Slope as printed in the readout: ".755". */
export const slopeText = (v: number): string => v.toFixed(3).replace(/^0/, '');

// Chart geometry in a 680×400 viewBox: gaps 1–156 weeks on a log x axis, slopes 0–1 on y.
export const VIEWBOX = '0 0 680 400';
export const PLOT = { left: 64, right: 532, top: 44, bottom: 330 };
export const X_TICKS = [1, 4, 13, 26, 52, 156];
export const Y_TICKS = [0, 0.5, 1];
export const x = (age: number): number => PLOT.left + (Math.log(age) / Math.log(MAX_AGE)) * (PLOT.right - PLOT.left);
export const y = (v: number): number => PLOT.bottom - v * (PLOT.bottom - PLOT.top);
/** Vertical room for one end label, in SVG units (enough for the enlarged phone text). */
export const LABEL_GAP = 23;

export interface Line {
  key: string;
  short: string;
  kind: ShelfLifeSeries['kind'];
  expiry: number | null;
  /** Up to the expiry age (the whole curve if it never expires). */
  solid: string;
  /** After the expiry age; null if it never expires. */
  faint: string | null;
  end: { x: number; y: number };
  /** End label height; only lines that never expire are labelled at the end. */
  labelY: number;
  expiryDot: { x: number; y: number } | null;
  /** Lines that expire are labelled under their expiry point, in two staggered rows. */
  expiryLabel: { x: number; y: number; leaderTo: number } | null;
}

export interface Geometry {
  lines: Line[];
  /** 95% band of the PHQ-4 slope. */
  band: string;
}

const f = (n: number): string => n.toFixed(1);
const path = (s: ShelfLifeSeries, from: number, to: number): string => {
  const pts: string[] = [];
  for (let g = from; g <= to; g++) pts.push(`${f(x(g))},${f(y(s.slope[g - 1]))}`);
  return `M${pts.join(' L')}`;
};

/** Spread label positions so neighbours sit at least `gap` apart, moving each as little as possible. */
export function spread(ys: number[], gap: number, min: number, max: number): number[] {
  const order = ys.map((v, i) => [v, i] as const).sort((a, b) => a[0] - b[0]).map(([, i]) => i);
  const out = [...ys];
  for (let pass = 0; pass < 200; pass++) {
    let moved = false;
    for (let k = 1; k < order.length; k++) {
      const a = order[k - 1];
      const b = order[k];
      const overlap = gap - (out[b] - out[a]);
      if (overlap > 0.01) {
        out[a] -= overlap / 2;
        out[b] += overlap / 2;
        moved = true;
      }
    }
    for (const i of order) out[i] = Math.min(max, Math.max(min, out[i]));
    if (!moved) break;
  }
  return out;
}

/** Baselines for the two staggered rows of expiry labels, below the threshold line. */
export const EXPIRY_ROWS = [59, 25];

export function geometry(): Geometry {
  const ends = SERIES.map((s) => y(s.slope[MAX_AGE - 1]));
  const lasting = SERIES.map((s, i) => [s, i] as const).filter(([s]) => s.expiry === null);
  const spreadY = spread(lasting.map(([, i]) => ends[i]), LABEL_GAP, PLOT.top, PLOT.bottom);
  const labels = [...ends];
  lasting.forEach(([, i], k) => { labels[i] = spreadY[k]; });
  const byExpiry = SERIES.filter((s) => s.expiry !== null).sort((a, b) => a.expiry! - b.expiry!).map((s) => s.key);
  const lines = SERIES.map((s, i): Line => {
    const stop = s.expiry ?? MAX_AGE;
    const row = byExpiry.indexOf(s.key) % 2;
    return {
      key: s.key,
      short: s.short,
      kind: s.kind,
      expiry: s.expiry,
      solid: path(s, 1, stop),
      faint: s.expiry === null ? null : path(s, s.expiry, MAX_AGE),
      end: { x: Number(f(x(MAX_AGE))), y: Number(f(ends[i])) },
      labelY: Number(f(labels[i])),
      expiryDot: s.expiry === null ? null : { x: Number(f(x(s.expiry))), y: Number(f(y(THRESHOLD))) },
      expiryLabel: s.expiry === null ? null : {
        x: Number(f(x(s.expiry))),
        y: Number(f(y(THRESHOLD) + EXPIRY_ROWS[row])),
        leaderTo: Number(f(y(THRESHOLD) + EXPIRY_ROWS[row] - 11)),
      },
    };
  });
  const phq = SERIES.find((s) => s.lo && s.hi)!;
  const gaps = Array.from({ length: MAX_AGE }, (_, i) => i + 1);
  const upper = gaps.map((g) => `${f(x(g))},${f(y(phq.hi![g - 1]))}`);
  const lower = [...gaps].reverse().map((g) => `${f(x(g))},${f(y(phq.lo![g - 1]))}`);
  return { lines, band: `M${upper.join(' L')} L${lower.join(' L')} Z` };
}

/** Where each line sits at a given baseline age, for the markers on the guide. */
export function markers(input: number): { key: string; cx: number; cy: number; usable: boolean }[] {
  const age = clampAge(input);
  return SERIES.map((s) => ({
    key: s.key,
    cx: Number(f(x(age))),
    cy: Number(f(y(s.slope[age - 1]))),
    usable: isUsable(s, age),
  }));
}
