import { coinModel, defaults, type Model } from "./hmm.ts";
export const modes = [
  "Compare",
  "Viterbi",
  "Traceback",
  "Forward",
  "Backward",
  "Posterior",
] as const;
export type Mode = (typeof modes)[number];
export const names = ["Fair", "Biased"];
export const fmt = (x: number, d = 4) =>
  !Number.isFinite(x)
    ? x < 0
      ? "−∞"
      : "∞"
    : x === 0
      ? "0"
      : Math.abs(x) < 10 ** -d || Math.abs(x) > 1e4
        ? x.toExponential(2)
        : Number(x.toFixed(d)).toString();
export const pct = (x: number) =>
  x === 0
    ? "0%"
    : x === 1
      ? "100%"
      : x >= 0.9995
        ? ">99.9%"
        : x < 0.0005
          ? "<0.1%"
          : (x * 100).toFixed(1) + "%";
export type Lesson = {
  title: string;
  o: string;
  m: Model;
  t: number;
  truth?: number[];
  seed?: number;
};
export const lessons: Lesson[] = [
  { title: "Six tails", o: "HTTTTTTH", m: defaults, t: 3 },
  { title: "A late switch", o: "TTTTH", m: defaults, t: 3 },
  { title: "Three tosses", o: "TTH", m: defaults, t: 1 },
  {
    title: "Identical coins",
    o: "HTTHTHTH",
    m: coinModel(0.5, 0.15, 0.15, 0.5),
    t: 3,
  },
];
export const help: Record<Mode, string> = {
  Compare:
    "The line traces the best path. Orange bars show the chance of B given all tosses.",
  Viterbi:
    "Move left to right. Keep the larger joint log score for each destination and remember its source.",
  Traceback:
    "Start at the strongest final node. Follow its saved links back to the first toss.",
  Forward:
    "Move left to right. Add both sources, then divide by the total for this toss.",
  Backward:
    "Move right to left. Each branch accounts for the next toss and all the observations after it.",
  Posterior:
    "Combine the forward and backward values at one toss, then normalize across both coins.",
};
