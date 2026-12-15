export type Model = { pi: number[]; a: number[][]; heads: number[] };
export const states = [0, 1] as const;
export const letters = ["F", "B"];
export const defaults: Model = {
  pi: [0.5, 0.5],
  a: [
    [0.95, 0.05],
    [0.2, 0.8],
  ],
  heads: [0.5, 0.1],
};

export function coinModel(
  pFair: number,
  fb: number,
  bf: number,
  heads: number,
): Model {
  return {
    pi: [pFair, 1 - pFair],
    a: [
      [1 - fb, fb],
      [bf, 1 - bf],
    ],
    heads: [0.5, heads],
  };
}

export function validate(m: Model) {
  if ([m.pi, m.a, m.heads, ...m.a].some((r) => r.length !== 2))
    throw Error("Two states are required.");
  for (const row of [m.pi, ...m.a, m.heads])
    if (row.some((x) => !Number.isFinite(x) || x < 0 || x > 1))
      throw Error("Probabilities must be between 0 and 1.");
  for (const row of [m.pi, ...m.a])
    if (Math.abs(row[0] + row[1] - 1) > 1e-12)
      throw Error("Probability rows must sum to 1.");
}

export function parse(text: string) {
  if (/[^HTht\s,]/.test(text))
    throw Error("Use H and T only. Spaces and commas are allowed.");
  const o = text.toUpperCase().replace(/[\s,]/g, "");
  if (!o.length || o.length > 50) throw Error("Enter 1–50 observations.");
  return o;
}

export const emission = (m: Model, o: string, j: number) =>
  o === "H" ? m.heads[j] : 1 - m.heads[j];
function logSum([a, b]: number[]) {
  const hi = Math.max(a, b);
  return hi === -Infinity ? hi : hi + Math.log1p(Math.exp(Math.min(a, b) - hi));
}

export function infer(text: string, m: Model = defaults) {
  return solve(parse(text), m);
}

// Keep the short lesson's input limit separate from the two long-sequence labs.
export function solve(o: string, m: Model) {
  validate(m);
  if (!/^[HT]{1,5000}$/.test(o))
    throw Error("Expected 1–5,000 H/T observations.");
  const n = o.length;
  const transition = m.a.map((row) => row.map(Math.log));
  const emit = Array.from(o, (obs) =>
    states.map((j) => Math.log(emission(m, obs, j))),
  );
  const scores: number[][] = [],
    pointers: number[][] = [],
    candidates: number[][][] = [];
  const forward: number[][] = [],
    backward: number[][] = [],
    logScales: number[] = [],
    gamma: number[][] = [];
  const winner = ([a, b]: number[]) => (a >= b ? 0 : 1);

  // Delta maximizes over paths. Alpha adds their mass and rescales at each toss.
  // Store scaled messages in logs so an unlikely but possible state can recover.
  for (let t = 0; t < n; t++) {
    const incoming = states.map((j) =>
      t === 0
        ? [Math.log(m.pi[j])]
        : states.map((i) => scores[t - 1][i] + transition[i][j]),
    );
    candidates.push(incoming);
    pointers.push(incoming.map((row) => (t === 0 ? -1 : winner(row))));
    scores.push(incoming.map((row, j) => Math.max(...row) + emit[t][j]));
    const raw = states.map(
      (j) =>
        emit[t][j] +
        (t === 0
          ? Math.log(m.pi[j])
          : logSum(states.map((i) => forward[t - 1][i] + transition[i][j]))),
    );
    const scale = logSum(raw);
    logScales.push(scale);
    if (scale === -Infinity) break;
    forward.push(raw.map((x) => x - scale));
  }

  const possible = forward.length === n;
  const path: number[] = [];
  if (possible) {
    path[n - 1] = winner(scores[n - 1]);
    for (let t = n - 1; t > 0; t--) path[t - 1] = pointers[t][path[t]];
    backward[n - 1] = [0, 0];
    for (let t = n - 2; t >= 0; t--)
      backward[t] = states.map(
        (i) =>
          logSum(
            states.map(
              (j) => transition[i][j] + emit[t + 1][j] + backward[t + 1][j],
            ),
          ) - logScales[t + 1],
      );
    for (let t = 0; t < n; t++) {
      const row = states.map((j) => forward[t][j] + backward[t][j]);
      const z = logSum(row);
      gamma.push(row.map((x) => Math.exp(x - z)));
    }
  }

  const logDisplay =
    possible &&
    (logScales.some((x) => x < -700) ||
      forward.some((row) => row.some((x) => isFinite(x) && x < -700)) ||
      backward.some((row) =>
        row.some((x) => isFinite(x) && Math.abs(x) > 700),
      ));
  return {
    o,
    logDisplay,
    logAlpha: forward,
    logBeta: backward,
    scores,
    pointers,
    candidates,
    path,
    possible,
    gamma,
    best: possible ? scores[n - 1][path[n - 1]] : -Infinity,
    alpha: forward.map((row) => row.map(Math.exp)),
    beta: backward.map((row) => row.map(Math.exp)),
    scales: logScales.map(Math.exp),
    logScales,
    logLikelihood: logScales.reduce((s, x) => s + x, 0),
  };
}
export type Result = ReturnType<typeof infer>;

export function simulate(n: number, seed: number, m: Model = defaults) {
  validate(m);
  if (
    !Number.isInteger(n) ||
    n < 1 ||
    n > 5000 ||
    !Number.isInteger(seed) ||
    seed < 0 ||
    seed > 4294967295
  )
    throw Error("Use a length of 1–5,000 and a seed from 0 to 4,294,967,295.");
  let s = seed >>> 0;
  const rand = () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  let state = rand() < m.pi[0] ? 0 : 1;
  let observations = "";
  const truth: number[] = [];
  for (let t = 0; t < n; t++) {
    if (t) state = rand() < m.a[state][0] ? 0 : 1;
    truth.push(state);
    observations += rand() < m.heads[state] ? "H" : "T";
  }
  return { observations, truth };
}
