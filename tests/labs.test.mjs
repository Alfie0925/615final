import { test } from "node:test";
import assert from "node:assert/strict";
import { infer, coinModel, simulate, defaults } from "../src/hmm.ts";
import { train, trainingExample, underflow } from "../src/labs.ts";

test("one flipped observation changes the marginal answer but leaves the best path intact", () => {
  const a = infer("HTTTTTTH"),
    b = infer("HTTHTTTH");
  assert.deepEqual(a.path, b.path);
  assert.equal(a.path[3], 0);
  assert.ok(a.gamma[3][1] > 0.63 && b.gamma[3][1] < 0.17);
});
test("a subnormal probability can recover without losing the only feasible path", () => {
  const m = coinModel(1e-315, 0, 0, 0);
  const r = infer("T".repeat(49) + "H", m);
  assert.ok(r.possible && Number.isFinite(r.logLikelihood));
  assert.equal(r.logDisplay, true);
  assert.ok(
    Math.abs(r.logLikelihood - (Math.log(1e-315) + 50 * Math.log(0.5))) < 1e-10,
  );
  assert.ok(r.gamma.every((row) => row[0] === 1));
});
test("direct probabilities underflow while scaled likelihood stays finite", () => {
  const trace = underflow(5000);
  assert.ok(Math.abs(trace[499].direct - trace[499].ll) < 1e-9);
  assert.equal(trace.find((s) => s.direct === -Infinity).step, 1004);
  assert.ok(Number.isFinite(trace.at(-1).ll));
});
test("EM agrees with explicit two-toss expected counts", () => {
  const rows = [];
  for (const i of [0, 1])
    for (const j of [0, 1])
      rows.push({
        i,
        j,
        w:
          defaults.pi[i] *
          (1 - defaults.heads[i]) *
          defaults.a[i][j] *
          defaults.heads[j],
      });
  const mass = (predicate) =>
    rows.filter(predicate).reduce((sum, r) => sum + r.w, 0);
  const next = train("TH", defaults, 1)[1];
  const expected = [
    mass((r) => !r.i && r.j) / mass((r) => !r.i),
    mass((r) => r.i && !r.j) / mass((r) => r.i),
    mass((r) => r.j) / (mass((r) => r.i) + mass((r) => r.j)),
  ];
  expected.forEach((v, i) => assert.ok(Math.abs(v - next.values[i]) < 1e-12));
});
test("two starts improve monotonically within tolerance, even with short samples", () => {
  for (const n of [50, 500])
    for (const trace of trainingExample(n, 42)) {
      trace.forEach(({ step, ll, values }) => {
        assert.ok(values.every((p) => p >= 0 && p <= 1));
        assert.ok(Number.isFinite(ll));
        if (step) assert.ok(ll >= trace[step - 1].ll - 1e-8);
      });
    }
  assert.throws(() => simulate(20, -1));
});
