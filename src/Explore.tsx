import { useState } from "react";
import { infer, letters } from "./hmm.ts";
import {
  lessons,
  modes,
  help,
  fmt,
  pct,
  type Mode,
  type Lesson,
} from "./lesson.ts";
import { Editor, Icon, Player } from "./Controls.tsx";
import { Trellis } from "./Trellis.tsx";
import { Inspector } from "./Inspector.tsx";

export function Explore() {
  const [lesson, load] = useState(lessons[0]),
    [edit, open] = useState(false);
  const [mode, setMode] = useState<Mode>("Compare"),
    [t, setT] = useState(lesson.t),
    [j, setJ] = useState(1);
  const [play, setPlay] = useState(false),
    [speed, setSpeed] = useState(1),
    [showTruth, reveal] = useState(false);
  const [before, save] = useState<{ original: Lesson; t: number; p: number }>();
  const { m, o, truth } = lesson,
    r = infer(o, m),
    n = o.length;
  function choose(l: Lesson) {
    setPlay(false);
    load(l);
    setT(l.t);
    setJ(1);
    setMode("Compare");
    save(undefined);
    reveal(false);
  }
  function change(next: Mode) {
    setMode(next);
    setPlay(false);
    if (next === "Traceback" || next === "Backward") setT(n - 1);
  }
  function flip() {
    const x = o.slice(0, t) + (o[t] === "H" ? "T" : "H") + o.slice(t + 1);
    save({ original: lesson, t, p: r.gamma[t][1] });
    setPlay(false);
    load({ m, o: x, t, title: "Edited tosses" });
  }
  const focus = { r, t, j, mode };
  const old = before && infer(before.original.o, before.original.m);
  const changes =
    old && r.possible ? r.path.filter((v, k) => v !== old.path[k]).length : 0;
  return (
    <>
      <div className="intro spread">
        <div>
          <h1>Which coin was tossed?</h1>
          <p>
            A dealer can switch between a fair and a biased coin. You see only
            heads (H) and tails (T).
          </p>
        </div>
        <button
          onClick={() => {
            setPlay(false);
            open(true);
          }}
        >
          <Icon name="edit" />
          Model &amp; data
        </button>
      </div>
      <div className="presets">
        <span>Examples</span>
        {lessons.map((l) => (
          <button
            key={l.title}
            aria-pressed={lesson === l}
            onClick={() => choose(l)}
          >
            {l.title}
          </button>
        ))}
        {!lessons.includes(lesson) && (
          <b>
            {lesson.title}
            {truth ? " · seed " + lesson.seed : ""}
          </b>
        )}
        {before && (
          <button
            onClick={() => {
              choose(before.original);
              setT(before.t);
            }}
          >
            Undo flip
          </button>
        )}
        {truth && (
          <button onClick={() => reveal(!showTruth)}>
            {showTruth ? "Hide" : "Show"} true coins
          </button>
        )}
      </div>
      {r.possible ? (
        <>
          <div className="workspace">
            <section className="panel board">
              <div className="tabs">
                {modes.map((v) => (
                  <button
                    key={v}
                    onClick={() => change(v)}
                    aria-pressed={mode === v}
                  >
                    {v}
                  </button>
                ))}
              </div>
              <p className="hint">{help[mode]}</p>
              {r.logDisplay && (
                <p className="notice">
                  Extreme probabilities detected. Forward, backward and scale
                  values are shown as natural logs. Posterior bars remain
                  probabilities.
                </p>
              )}
              <Trellis
                {...focus}
                truth={showTruth ? truth : undefined}
                select={(k, s) => {
                  setPlay(false);
                  setT(k);
                  setJ(s);
                }}
              />
              <Player
                position={t}
                total={n}
                go={setT}
                reverse={mode === "Backward" || mode === "Traceback"}
                {...{ play, setPlay, speed, setSpeed }}
              />
            </section>
            <Inspector
              {...focus}
              m={m}
              flip={flip}
              prior={before?.t === t ? before.p : undefined}
            />
          </div>
          {old && (
            <div className="notice" role="status">
              Flipping toss {before!.t + 1} changed {changes} of {n} Viterbi
              labels. The posterior for B at that toss went from{" "}
              {pct(old.gamma[before!.t][1])} to {pct(r.gamma[before!.t][1])}.
            </div>
          )}
          <div className="model">
            <div>
              <strong className="fair">F · Fair coin</strong>
              <span>Heads 50% · Switch to B {pct(m.a[0][1])}</span>
            </div>
            <div>
              <strong className="biased">B · Biased coin</strong>
              <span>
                Heads {pct(m.heads[1])} · Switch to F {pct(m.a[1][0])}
              </span>
            </div>
            <div>
              <strong>Starting coin</strong>
              <span>
                Fair {pct(m.pi[0])} · Biased {pct(m.pi[1])}
              </span>
            </div>
          </div>
          {m.heads[1] === 0.5 && (
            <p className="notice">
              Both coins emit heads with the same probability. The tosses give
              no evidence about the hidden state. Only the starting and
              transition probabilities matter.
            </p>
          )}
          <details>
            <summary>Path, likelihood &amp; calculation table</summary>
            <p>
              Best path <b>{r.path.map((s) => letters[s]).join(" ")}</b>. Its
              joint log probability is {fmt(r.best, 7)}. The observation log
              likelihood, which sums over every path before taking the natural
              log, is {fmt(r.logLikelihood, 7)}. The best path accounts for{" "}
              {pct(Math.exp(r.best - r.logLikelihood))} of the posterior mass.
            </p>
            <p>
              δ is a log score, α a filtered probability, β a scaled backward
              weight and γ a smoothed probability. Values are rounded only for
              display.
            </p>
            <div className="tableScroll">
              <table>
                <thead>
                  <tr>
                    {[
                      "Toss",
                      "Outcome",
                      "Path",
                      "δ F",
                      "δ B",
                      ...(r.logDisplay
                        ? ["ln α F", "ln α B", "ln scale", "ln β F", "ln β B"]
                        : ["α F", "α B", "Scale", "β F", "β B"]),
                      "γ F",
                      "γ B",
                    ].map((s) => (
                      <th key={s}>{s}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Array.from(o, (v, k) => (
                    <tr key={k} className={k === t ? "selected" : ""}>
                      <td>
                        <button
                          onClick={() => {
                            setPlay(false);
                            setT(k);
                          }}
                        >
                          {k + 1}
                        </button>
                      </td>
                      <td>{v}</td>
                      <td>{letters[r.path[k]]}</td>
                      {[
                        ...r.scores[k],
                        ...(r.logDisplay ? r.logAlpha : r.alpha)[k],
                        (r.logDisplay ? r.logScales : r.scales)[k],
                        ...(r.logDisplay ? r.logBeta : r.beta)[k],
                        ...r.gamma[k],
                      ].map((x, i) => (
                        <td key={i}>{fmt(x, 6)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </>
      ) : (
        <section className="panel impossible" role="alert">
          <h2>This observation is impossible</h2>
          <p>
            At toss {r.scales.length}, neither reachable coin can produce{" "}
            {o[r.scales.length - 1]}. There is no path or posterior to show.
            Change the model or load an example.
          </p>
        </section>
      )}
      {edit && (
        <Editor lesson={lesson} apply={choose} close={() => open(false)} />
      )}
    </>
  );
}
