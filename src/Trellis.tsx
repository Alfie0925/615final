import { useRef, useEffect } from "react";
import { states, letters, type Result } from "./hmm.ts";
import { fmt, names, pct, type Mode } from "./lesson.ts";

export type Focus = { r: Result; t: number; j: number; mode: Mode };
export function Trellis({
  r,
  t,
  j,
  mode,
  select,
  truth,
}: { select: (t: number, j: number) => void; truth?: number[] } & Focus) {
  const el = useRef<HTMLDivElement>(null);
  const n = r.o.length,
    compare = mode === "Compare",
    track = mode === "Traceback",
    back = mode === "Backward";
  const table =
    mode === "Forward"
      ? r.logDisplay
        ? r.logAlpha
        : r.alpha
      : back
        ? r.logDisplay
          ? r.logBeta
          : r.beta
        : mode === "Posterior"
          ? r.gamma
          : r.scores;
  const length = Math.max(n, 5);
  useEffect(() => {
    const parent = el.current!;
    function keepVisible() {
      const w = parent.scrollWidth / n;
      if (
        (t + 1) * w > parent.scrollLeft + parent.clientWidth ||
        t * w < parent.scrollLeft
      )
        parent.scrollLeft = (t + 0.5) * w - parent.clientWidth / 2;
    }
    keepVisible();
    const observer = new ResizeObserver(keepVisible);
    observer.observe(parent);
    return () => observer.disconnect();
  }, [t, n, mode]);
  function edge(k: number, a: number, b: number) {
    if (compare || track)
      return r.path[k] === a && r.path[k + 1] === b && (!track || k >= t)
        ? "route"
        : "";
    if (back && k === t && j === a) return "source";
    if (k !== t - 1 || j !== b) return "";
    if (mode === "Forward") return "source";
    if (mode === "Viterbi" && isFinite(r.scores[t][b]))
      return r.pointers[t][b] === a ? "source" : "other";
    return "";
  }
  const label = compare
    ? "Best path"
    : mode === "Viterbi"
      ? "Log score"
      : track
        ? "Traceback"
        : mode === "Forward"
          ? "Filtered"
          : back
            ? "Scaled β"
            : "Smoothed";
  return (
    <div className="graph">
      <div className="axis">
        <span>Toss</span>
        <strong>Observed</strong>
        <b className="fair">Fair</b>
        <b className="biased">Biased</b>
        <div>
          P(B)<small>Posterior</small>
        </div>
        {truth && <strong>Actual</strong>}
      </div>
      <div className="viewport" ref={el}>
        <div
          className="matrix"
          style={{
            minWidth: length * 78,
            gridTemplateColumns: "repeat(" + n + ",1fr)",
          }}
        >
          {Array.from(r.o, (obs, k) => (
            <div className={"column" + (k === t ? " current" : "")} key={k}>
              <button
                className="toss"
                aria-label={"Select toss " + (k + 1) + ", " + obs}
                aria-pressed={k === t}
                onClick={() => select(k, j)}
              >
                <span>{k + 1}</span>
                <strong>{obs}</strong>
              </button>
              {k < n - 1 && (
                <svg
                  className="wires"
                  aria-hidden
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                >
                  {["", "other", "source", "route"].map((layer) =>
                    states.map((a) =>
                      states.map(
                        (b) =>
                          edge(k, a, b) === layer && (
                            <line
                              className={layer}
                              key={a + "-" + b}
                              x1="0"
                              y1={a * 100}
                              x2="100"
                              y2={b * 100}
                            />
                          ),
                      ),
                    ),
                  )}
                </svg>
              )}
              {states.map((s) => {
                const path =
                  (compare || track) && r.path[k] === s && (!track || k >= t);
                const focus =
                  k === t && (track ? r.path[k] === s : j === s) && !compare;
                const chosen = path || focus;
                const pending = !compare && (back || track ? k < t : k > t);
                const showNumber = !compare && !track;
                return (
                  <button
                    key={s}
                    onClick={() => select(k, s)}
                    aria-label={
                      names[s] +
                      " at toss " +
                      (k + 1) +
                      ", " +
                      label +
                      " " +
                      (compare || track
                        ? path
                          ? "selected"
                          : "off path"
                        : fmt(table[k][s], 6))
                    }
                    title={
                      names[s] +
                      " · " +
                      label +
                      " " +
                      (compare || track
                        ? path
                          ? "selected"
                          : "off path"
                        : fmt(table[k][s], 6))
                    }
                    className={
                      "node " +
                      (s ? "b" : "f") +
                      (chosen ? " chosen" : "") +
                      (pending ? " pending" : "") +
                      (focus ? " focus" : "")
                    }
                  >
                    <span>{letters[s]}</span>
                    {showNumber && !pending && (
                      <small>{fmt(table[k][s], 3)}</small>
                    )}
                  </button>
                );
              })}
              <button
                className="mass"
                aria-label={
                  "Posterior B at toss " + (k + 1) + " is " + pct(r.gamma[k][1])
                }
                onClick={() => select(k, 1)}
              >
                <div>
                  <i style={{ height: r.gamma[k][1] * 100 + "%" }} />
                </div>
                <span className={r.gamma[k][1] > 0.5 ? "biased" : ""}>
                  {pct(r.gamma[k][1])}
                </span>
              </button>
              {truth && <div className="truth">{letters[truth[k]]}</div>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
