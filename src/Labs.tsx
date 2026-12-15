import { useMemo, useState } from "react";
import { trainingExample, underflow } from "./labs.ts";
import { Player } from "./Controls.tsx";
import { fmt } from "./lesson.ts";

function Plot({
  curves,
  at,
  labels,
  axis,
  marker,
}: {
  curves: number[][];
  at: number;
  labels: string[];
  axis: string;
  marker?: number;
}) {
  const w = 664,
    h = 242,
    n = curves[0].length;
  const vals = curves.flat().filter(isFinite),
    top = Math.max(...vals),
    bot = Math.min(...vals);
  const x = (k: number) => 66 + (w * k) / (n - 1),
    y = (v: number) => 16 + (h * (top - v)) / (top - bot || 1);
  const ticks = [0, 1, 2, 3, 4, 5];
  return (
    <>
      <div className="legend">
        {labels.map((s, i) => (
          <span key={s} className={i ? "biased" : "fair"}>
            {s}
          </span>
        ))}
      </div>
      <svg
        className="plot"
        role="img"
        aria-label={
          axis + " versus natural log likelihood. " + labels.join(" and ")
        }
        viewBox="0 0 750 316"
      >
        {ticks.map((i) => (
          <g key={i}>
            <line
              x1="66"
              y1={16 + (h * i) / 5}
              x2={730}
              y2={16 + (h * i) / 5}
              stroke="#e1e5ee"
            />
            <text x="56" y={21 + (h * i) / 5} textAnchor="end">
              {(top - ((top - bot) * i) / 5).toFixed(1)}
            </text>
            <text x={66 + (w * i) / 5} y={282} textAnchor="middle">
              {Math.round(((n - 1) * i) / 5) + (marker ? 1 : 0)}
            </text>
          </g>
        ))}
        {curves.map((row, i) => (
          <polyline
            key={i}
            fill="none"
            stroke={i ? "#d86421" : "#4151d5"}
            strokeWidth={i ? 3 : 3.8}
            strokeDasharray={i ? "7 5" : undefined}
            points={row
              .map((v, k) => (isFinite(v) ? x(k) + "," + y(v) : ""))
              .join(" ")}
          />
        ))}
        {marker && (
          <>
            <line
              x1={x(marker - 1)}
              x2={x(marker - 1)}
              y1={16}
              y2={258}
              stroke="#b9440c"
              strokeDasharray="4 3"
            />
            <text x={x(marker - 1) + 7} y="38">
              Zero at {marker}
            </text>
          </>
        )}
        <line
          x1={x(at)}
          x2={x(at)}
          y1={16}
          y2={258}
          stroke="#1d2848"
          strokeDasharray="3 3"
        />
        {curves.map(
          (row, i) =>
            isFinite(row[at]) && (
              <circle
                key={i}
                cx={x(at)}
                cy={y(row[at])}
                r="6"
                stroke="white"
                strokeWidth="2"
                fill={i ? "#d86421" : "#4151d5"}
              />
            ),
        )}
        <text x="395" y="310" textAnchor="middle">
          {axis}
        </text>
      </svg>
    </>
  );
}
export function Labs({ em }: { em: boolean }) {
  const [n, setN] = useState(500),
    [k, setK] = useState(em ? 10 : 1199);
  const [play, setPlay] = useState(false),
    [speed, setSpeed] = useState(2);
  const traces = useMemo(() => (em ? trainingExample(n, 42) : []), [n, em]);
  const data = useMemo(() => (em ? [] : underflow(5000)), [em]);
  const zero = data.find((v) => !isFinite(v.direct))?.step;
  const a = traces[0]?.[k],
    b = traces[1]?.[k],
    row = data[k];
  const curves = em
    ? traces.map((s) => s.map((x) => x.ll))
    : [data.map((x) => x.ll), data.map((x) => x.direct)];
  const options = em ? [50, 500, 1500] : [100, 1003, 1004, 2000, 5000];
  return (
    <>
      <div className="intro">
        <h1>
          {em ? "Can we learn the coins?" : "When does a probability vanish?"}
        </h1>
        <p>
          {em
            ? "Fit the same sequence from two starting points. Watch how the log likelihood and parameter estimates change."
            : "Keep observing heads. Compare direct probability arithmetic with a scaled forward pass."}
        </p>
      </div>
      <div className="presets">
        <span>{em ? "Sample size" : "Jump to toss"}</span>
        {options.map((v) => (
          <button
            key={v}
            aria-pressed={em ? n === v : k + 1 === v}
            onClick={() => {
              setPlay(false);
              if (em) setN(v);
              else setK(v - 1);
            }}
          >
            {v}
          </button>
        ))}
      </div>
      <div className="workspace labs">
        <section className="panel board">
          <div className="charthead">
            <h2>Observation log likelihood</h2>
            <small>
              {em ? "Baum–Welch · seed 42" : "All heads · default model"}
            </small>
          </div>
          <Plot
            curves={curves}
            labels={em ? ["Start A", "Start B"] : ["Scaled", "Direct"]}
            axis={em ? "EM iteration" : "Number of tosses"}
            at={k}
            marker={zero}
          />
          {em ? (
            <Player
              position={k}
              total={61}
              go={setK}
              unit="Iteration"
              {...{ play, setPlay, speed, setSpeed }}
            />
          ) : (
            <div className="player">
              <span>Toss {k + 1} / 5000</span>
              <input
                aria-label="Toss"
                type="range"
                min={1}
                max={5000}
                value={k + 1}
                onChange={(e) => setK(+e.target.value - 1)}
              />
            </div>
          )}
        </section>
        <aside className="panel inspector">
          <div className="eyebrow">
            <span className="dot" />
            {em ? "Iteration " + k : "Toss " + (k + 1)}
          </div>
          <h2>
            {em
              ? "Two starting points"
              : !isFinite(row.direct)
                ? "Rounded to zero"
                : "Still representable"}
          </h2>
          <div className="answers">
            {[0, 1].map((i) => (
              <div key={i}>
                <span>
                  {em ? ["Start A", "Start B"][i] : ["Scaled", "Direct"][i]}
                </span>
                <strong className={i ? "biased" : "fair"}>
                  {fmt(curves[i][k], 3)}
                </strong>
              </div>
            ))}
          </div>
          {em ? (
            <>
              <table>
                <thead>
                  <tr>
                    <th>Parameter</th>
                    <th>True</th>
                    <th>A</th>
                    <th>B</th>
                  </tr>
                </thead>
                <tbody>
                  {["F → B", "B → F", "H given B"].map((s, i) => (
                    <tr key={s}>
                      <th>{s}</th>
                      <td>{[0.06, 0.17, 0.1][i]}</td>
                      <td>{a.values[i].toFixed(3)}</td>
                      <td>{b.values[i].toFixed(3)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p>
                {k === 0
                  ? "Both fits see identical outcomes. Only the starting parameters differ."
                  : Math.abs(a.ll - b.ll) < 0.01
                    ? "The fits have nearly equal likelihoods. Compare each estimate with the generating value."
                    : "A larger log likelihood means a better fit to these observations. It does not guarantee recovery of the true parameters."}
              </p>
              <b>Try 50 tosses at iteration 60.</b>
              <p>Do the estimates still agree?</p>
            </>
          ) : (
            <>
              <p>
                {!isFinite(row.direct)
                  ? "Both unscaled forward values are zero. Taking the log afterward gives −∞. The sequence is still possible."
                  : "The solid curve sums log scale factors. The dashed curve takes the log only after computing the likelihood. They overlap until rounding matters."}
              </p>
              <div className="challenge">
                <b>Find the breaking point</b>
                <p>
                  Compare tosses 1,003 and 1,004. Near zero, double precision
                  can no longer distinguish every small value.
                </p>
              </div>
            </>
          )}
        </aside>
      </div>
      <section className="notes">
        {em ? (
          <>
            <h2>What changes in each iteration?</h2>
            <p>
              <b>E-step.</b> Run forward–backward on the observed sequence to
              estimate how often each coin was used and how often the dealer
              switched. The hidden simulation labels are withheld.
            </p>
            <p>
              <b>M-step.</b> Divide expected switches by expected departures
              from each state. Estimate the B coin’s head probability from
              expected heads with B divided by expected uses of B. The initial
              fair probability and the fair head probability stay at 0.5.
            </p>
            <p>
              Start A uses (0.25, 0.40, 0.30) and B uses (0.45, 0.10, 0.80) in
              table order. Each run makes 60 updates. A flat curve can reflect a
              local optimum. Sample sizes use nested prefixes from the same
              simulation.
            </p>
          </>
        ) : (
          <>
            <h2>Why does scaling help?</h2>
            <p>
              Each new observation multiplies already small numbers. Divide each
              forward column by its sum cₜ to keep its entries near a useful
              scale. The sum of ln(cₜ) gives the same log likelihood in exact
              arithmetic.
            </p>
            <p>
              The model starts with equal odds, switches from F to B with
              probability 0.05 and back with probability 0.20. Head
              probabilities are 0.50 and 0.10. Every run of heads is possible
              here.
            </p>
          </>
        )}
      </section>
    </>
  );
}
