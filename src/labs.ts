import {
  coinModel,
  defaults,
  emission,
  simulate,
  solve,
  states,
  type Model,
} from "./hmm.ts";

// A constrained M-step keeps the fair coin and initial distribution known.
// Only the three interior parameters are fitted. Retain an unobserved row.
export function train(o: string, start: Model, limit = 60) {
  if (start.heads[0] !== 0.5) throw Error("The fair coin is fixed.");
  let m = start;
  const trace = [];
  for (let step = 0; step <= limit; step++) {
    const r = solve(o, m);
    if (!r.possible)
      throw Error("The starting model cannot produce this sequence.");
    trace.push({
      step,
      ll: r.logLikelihood,
      values: [m.a[0][1], m.a[1][0], m.heads[1]],
    });
    if (step === limit) break;
    const counts = [
      [0, 0],
      [0, 0],
    ];
    let biased = 0,
      heads = 0;
    for (let t = 0; t < o.length; t++) {
      biased += r.gamma[t][1];
      if (o[t] === "H") heads += r.gamma[t][1];
      if (t === o.length - 1) continue;
      for (const i of states)
        for (const j of states) {
          counts[i][j] +=
            (r.alpha[t][i] *
              m.a[i][j] *
              emission(m, o[t + 1], j) *
              r.beta[t + 1][j]) /
            r.scales[t + 1];
        }
    }
    const change = counts.map((row, i) => {
      const total = row[0] + row[1];
      return total ? row[1 - i] / total : m.a[i][1 - i];
    });
    m = coinModel(
      m.pi[0],
      change[0],
      change[1],
      biased ? Math.min(1, heads / biased) : m.heads[1],
    );
  }
  return trace;
}

export const starts = [
  coinModel(0.5, 0.25, 0.4, 0.3),
  coinModel(0.5, 0.45, 0.1, 0.8),
];
export const generating = coinModel(0.5, 0.06, 0.17, 0.1);
export function trainingExample(n: number, seed: number) {
  const o = simulate(n, seed, generating).observations;
  return starts.map((m) => train(o, m));
}

export function underflow(n: number) {
  // At every toss the two forward messages are summed before taking the log.
  // Keep the direct product in IEEE double precision to expose rounding to zero.
  const o = "H".repeat(n);
  const stable = solve(o, defaults);
  let raw = defaults.pi.slice(),
    ll = 0;
  return stable.logScales.map((logC, t) => {
    const prediction =
      t === 0
        ? raw
        : states.map(
            (j) => raw[0] * defaults.a[0][j] + raw[1] * defaults.a[1][j],
          );
    raw = prediction.map((p, i) => p * defaults.heads[i]);
    ll += logC;
    return { step: t + 1, ll, direct: Math.log(raw[0] + raw[1]) };
  });
}
