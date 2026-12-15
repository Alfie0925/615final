import { Fragment } from "react";
import { type Focus } from "./Trellis.tsx";
import { emission, states, letters, type Model } from "./hmm.ts";
import { fmt, names, pct } from "./lesson.ts";
import { Icon } from "./Controls.tsx";
const f = (x: number) => fmt(x, 5);
export function Inspector({
  r,
  t,
  j,
  mode,
  m,
  flip,
  prior,
}: { m: Model; flip: () => void; prior?: number } & Focus) {
  const e = emission(m, r.o[t], j),
    n = r.o.length,
    s = letters[j],
    p = r.gamma[t][1];
  const path = r.path[t],
    local = +(p > 0.5);
  const tied = Math.abs(p - 0.5) < 1e-12;
  const disagree = path !== local && !tied;
  const forward = mode === "Forward";
  const isLast = t === n - 1;
  const viterbi = mode === "Viterbi";
  const incoming =
    t > 0 ? states.map((i) => r.alpha[t - 1][i] * m.a[i][j]) : [];
  const lines = (body: string) => <div className="equation">{body}</div>;
  return (
    <aside className="panel inspector" aria-live="polite">
      <div className="eyebrow">
        <span className="dot" /> Toss {t + 1} of {n}{" "}
        <span className="sep">/</span> {r.o[t] === "H" ? "Heads" : "Tails"}
      </div>
      {mode === "Compare" ? (
        <>
          <h2>
            {tied
              ? "An even split"
              : disagree
                ? "Two different answers"
                : "Both favor " + names[path].toLowerCase()}
          </h2>
          <div className="answers">
            <div>
              <span>Best path at this toss</span>
              <strong className={path ? "biased" : "fair"}>
                {names[path]}
              </strong>
            </div>
            <div>
              <span>Posterior for B</span>
              <strong className={p > 0.5 ? "biased" : "fair"}>{pct(p)}</strong>
            </div>
          </div>
          <p>
            {tied
              ? "The data leave both coins equally likely here. An exact Viterbi tie goes to F."
              : disagree
                ? "The single most likely path uses " +
                  letters[path] +
                  " here. But adding up all paths through " +
                  letters[local] +
                  " gives " +
                  pct(r.gamma[t][local]) +
                  " of the total probability."
                : "The most likely full path uses " +
                  letters[path] +
                  " here. Paths through " +
                  letters[path] +
                  " also carry more than half the posterior probability at this toss."}
          </p>
          <div className="challenge">
            {prior === undefined ? (
              <>
                <b>Try changing one toss</b>
                <p>
                  Would a {r.o[t] === "H" ? "tail" : "head"} change the best
                  path, the probability, or both?
                </p>
              </>
            ) : (
              <>
                <b>After flipping toss {t + 1}</b>
                <p>
                  P(B) changed from {pct(prior)} to {pct(p)}.
                </p>
              </>
            )}
            <button onClick={flip}>
              <Icon name="flip" />
              Flip {r.o[t]} to {r.o[t] === "T" ? "H" : "T"}
            </button>
          </div>
        </>
      ) : mode === "Traceback" ? (
        <>
          <h2>{isLast ? "Pick the final coin" : "Follow the saved link"}</h2>
          {isLast ? (
            <>
              <p>Choose the larger final log score to start the walk back.</p>
              {lines("F  " + f(r.scores[t][0]) + "    B  " + f(r.scores[t][1]))}
            </>
          ) : (
            <p>
              The best path reaching {letters[r.path[t + 1]]} at toss {t + 2}{" "}
              came from {letters[path]} at toss {t + 1}. Follow that pointer,
              even if the other node has a larger score in this column.
            </p>
          )}
          <h3>Recovered path</h3>
          {lines(r.path.map((i, k) => (k < t ? "·" : letters[i])).join(" "))}
          <p>
            {t === 0
              ? "The full path is now known. Its posterior probability is " +
                pct(Math.exp(r.best - r.logLikelihood)) +
                "."
              : "Step back to trace the rest of the path."}
          </p>
        </>
      ) : r.logDisplay && !viterbi ? (
        <>
          <h2>
            {mode} · {s}
            {t + 1}
          </h2>
          <p>
            Some weights exceed the range of ordinary arithmetic. Keep the
            messages in log space until normalization.
          </p>
          {lines(
            "ln α = " +
              f(r.logAlpha[t][j]) +
              "\nln β = " +
              f(r.logBeta[t][j]) +
              "\nln c = " +
              f(r.logScales[t]),
          )}
          <p>
            Adding the two log weights and normalizing over both coins gives a
            posterior of {pct(r.gamma[t][j])} for {s}.
          </p>
        </>
      ) : (
        <>
          <h2>
            {mode} · {s}
            {t + 1}
          </h2>
          {(forward || viterbi) && (
            <>
              {t === 0 ? (
                <>
                  <p>
                    Start with the initial chance of {s} and its probability of
                    producing {r.o[t]}.
                  </p>
                  {lines(
                    viterbi
                      ? "ln(" + f(m.pi[j]) + ") + ln(" + f(e) + ")"
                      : "u = " + f(m.pi[j]) + " × " + f(e),
                  )}
                </>
              ) : (
                <>
                  <p>
                    {viterbi
                      ? "Add the log transition to each previous score. Keep the larger value."
                      : "Weight both filtered probabilities by the chance of moving into " +
                        s +
                        ". Add the two contributions."}
                  </p>
                  {states.map((i) => (
                    <Fragment key={i}>
                      {lines(
                        letters[i] +
                          " → " +
                          s +
                          "   " +
                          (viterbi
                            ? f(r.scores[t - 1][i]) +
                              " + ln(" +
                              f(m.a[i][j]) +
                              ")\n= " +
                              f(r.candidates[t][j][i])
                            : f(r.alpha[t - 1][i]) +
                              " × " +
                              f(m.a[i][j]) +
                              " = " +
                              f(incoming[i])),
                      )}
                    </Fragment>
                  ))}
                  {viterbi
                    ? lines(
                        "max + ln P(" +
                          r.o[t] +
                          " | " +
                          s +
                          ")\n= " +
                          f(Math.max(...r.candidates[t][j])) +
                          " + ln(" +
                          f(e) +
                          ")",
                      )
                    : lines(
                        "u = " + f(incoming[0] + incoming[1]) + " × " + f(e),
                      )}
                </>
              )}
              {viterbi ? (
                <>
                  <h3>Best joint log score</h3>
                  {lines("δ = " + f(r.scores[t][j]))}
                  <p>
                    {!isFinite(r.scores[t][j])
                      ? "No possible path reaches this node."
                      : t
                        ? "The saved predecessor is " +
                          letters[r.pointers[t][j]] +
                          "."
                        : "The first column has no predecessor."}
                  </p>
                </>
              ) : (
                <>
                  <h3>Normalize both states</h3>
                  {lines(
                    "c = " +
                      f(r.scales[t]) +
                      "\nα = " +
                      f(r.alpha[t][j] * r.scales[t]) +
                      " / " +
                      f(r.scales[t]) +
                      " = " +
                      f(r.alpha[t][j]),
                  )}
                  <p>Only tosses 1 through {t + 1} enter this estimate.</p>
                </>
              )}
            </>
          )}
          {mode === "Backward" &&
            (isLast ? (
              <>
                <p>
                  No observations remain after the last toss. Both states start
                  with a backward weight of one.
                </p>
                {lines("β = 1")}
              </>
            ) : (
              <>
                <p>
                  Use the transition, the next emission ({r.o[t + 1]}) and the
                  next backward weight.
                </p>
                {states.map((i) => (
                  <Fragment key={i}>
                    {lines(
                      s +
                        " → " +
                        letters[i] +
                        "   " +
                        f(m.a[j][i]) +
                        " × " +
                        f(emission(m, r.o[t + 1], i)) +
                        " × " +
                        f(r.beta[t + 1][i]) +
                        "\n= " +
                        f(
                          m.a[j][i] *
                            emission(m, r.o[t + 1], i) *
                            r.beta[t + 1][i],
                        ),
                    )}
                  </Fragment>
                ))}
                <h3>Divide by the next scale</h3>
                {lines(
                  "β = " +
                    f(r.beta[t][j] * r.scales[t + 1]) +
                    " / " +
                    f(r.scales[t + 1]) +
                    "\n= " +
                    f(r.beta[t][j]),
                )}
                <p>A scaled weight can exceed one.</p>
              </>
            ))}
          {mode === "Posterior" && (
            <>
              <p>
                Multiply each filtered probability by its backward weight.
                Divide by their combined mass.
              </p>
              {states.map((i) => (
                <Fragment key={i}>
                  {lines(
                    letters[i] +
                      "   " +
                      f(r.alpha[t][i]) +
                      " × " +
                      f(r.beta[t][i]) +
                      "\n= " +
                      f(r.alpha[t][i] * r.beta[t][i]),
                  )}
                </Fragment>
              ))}
              <h3>All {n} tosses included</h3>
              {lines(
                "P(" +
                  s +
                  " | data) = " +
                  f(r.gamma[t][j]) +
                  " ≈ " +
                  pct(r.gamma[t][j]),
              )}
              <p>
                Using only the first {t + 1} tosses gave {pct(r.alpha[t][j])}{" "}
                for {s}.
              </p>
            </>
          )}
        </>
      )}
    </aside>
  );
}
