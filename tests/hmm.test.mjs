import { test } from "node:test";
import assert from "node:assert/strict";
import { infer, defaults, parse, simulate } from "../src/hmm.ts";
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-10, `${a} != ${b}`);
function enumerate(o, m) {
  const n = o.length,
    rows = [];
  for (let b = 0; b < 2 ** n; b++) {
    const z = Array.from({ length: n }, (_, t) => (b >> (n - 1 - t)) & 1);
    let p = m.pi[z[0]];
    for (let t = 0; t < n; t++) {
      if (t) p *= m.a[z[t - 1]][z[t]];
      p *= o[t] === "H" ? m.heads[z[t]] : 1 - m.heads[z[t]];
    }
    rows.push({ z, p });
  }
  const likelihood = rows.reduce((s, r) => s + r.p, 0);
  return {
    likelihood,
    best: Math.max(...rows.map((r) => r.p)),
    gamma: Array.from({ length: n }, (_, t) =>
      [0, 1].map(
        (j) =>
          rows.filter((r) => r.z[t] === j).reduce((s, r) => s + r.p, 0) /
          likelihood,
      ),
    ),
  };
}
test("default TTH fixture", () => {
  const r = infer("TTH");
  close(Math.exp(r.logLikelihood), 0.138945);
  close(Math.exp(r.best), 0.05640625);
  assert.deepEqual(r.path, [0, 0, 0]);
});
test("independent exhaustive enumeration for every sequence through length 7", () => {
  for (const m of [
    defaults,
    {
      pi: [0.3, 0.7],
      a: [
        [0.4, 0.6],
        [0.8, 0.2],
      ],
      heads: [0.5, 0.8],
    },
  ])
    for (let n = 1; n <= 7; n++)
      for (let b = 0; b < 2 ** n; b++) {
        const o = Array.from({ length: n }, (_, t) =>
          (b >> t) & 1 ? "H" : "T",
        ).join("");
        const r = infer(o, m),
          e = enumerate(o, m);
        close(Math.exp(r.logLikelihood), e.likelihood);
        close(Math.exp(r.best), e.best);
        r.gamma.forEach((g, t) => g.forEach((p, j) => close(p, e.gamma[t][j])));
        assert.ok(r.best <= r.logLikelihood + 1e-10);
      }
});
test("impossible data, deterministic boundaries, and tie handling", () => {
  const m = {
    pi: [0, 1],
    a: [
      [1, 0],
      [0, 1],
    ],
    heads: [0.5, 0],
  };
  assert.equal(infer("H", m).possible, false);
  assert.deepEqual(infer("TTT", m).path, [1, 1, 1]);
  const tie = {
    pi: [0.5, 0.5],
    a: [
      [0.5, 0.5],
      [0.5, 0.5],
    ],
    heads: [0.5, 0.5],
  };
  assert.deepEqual(infer("HTH", tie).path, [0, 0, 0]);
});
test("validation and parsing", () => {
  assert.equal(parse(" h, t H "), "HTH");
  for (const s of ["", "HTX", "H".repeat(51)]) assert.throws(() => infer(s));
  assert.throws(() => infer("H", { ...defaults, pi: [NaN, 1] }));
  assert.throws(() => infer("H", { ...defaults, pi: [0.5, 0.6] }));
});
test("simulation is reproducible and valid", () => {
  assert.deepEqual(simulate(20, 42), simulate(20, 42));
  const s = simulate(50, 8);
  assert.equal(s.truth.length, 50);
  assert.match(s.observations, /^[HT]{50}$/);
});
