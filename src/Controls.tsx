import { useState, useRef, useEffect, type ReactNode } from "react";
import { coinModel, parse, simulate, validate } from "./hmm.ts";
import { type Lesson } from "./lesson.ts";

const paths = {
  book: "M12 6C9 4 4 4 2 5v14q5-2 10 0 5-2 10 0V5q-5-2-10 1v13",
  edit: "M3 7h9m4 0h5M3 17h4m4 0h10M16 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM11 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
  play: "M7 4l13 8-13 8z",
  pause: "M8 5v14M16 5v14",
  prev: "M15 5l-7 7 7 7",
  next: "M9 5l7 7-7 7",
  flip: "M3 7h13l-3-3m3 3-3 3M21 17H8l3 3m-3-3 3-3",
  close: "M5 5l14 14M19 5 5 19",
  reset: "M3 11a9 9 0 1 1 2 7M3 5v6h6",
  down: "M6 9l6 6 6-6",
  dice: "M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3ZM7 7h.5M12 12h.5M16.5 17h.5",
};
export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill={name === "play" ? "currentColor" : "none"}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={name === "pause" ? 4 : 1.9}
    >
      <path d={paths[name]} />
    </svg>
  );
}
export function Dialog({
  title,
  children,
  close,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="dialogTitle"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="modal">
        <div className="spread">
          <h2 id="dialogTitle">{title}</h2>
          <button aria-label="Close" onClick={close}>
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function Guide({ close }: { close: () => void }) {
  return (
    <Dialog title="How to read the experiment" close={close}>
      <h3>What is hidden?</h3>
      <p>
        You observe heads (H) and tails (T). Before each toss, a dealer can keep
        or switch coins. The hidden state is the coin in use. The next coin
        depends only on the current one. Each outcome depends only on its coin.
      </p>
      <h3>Start with Six tails</h3>
      <p>
        Read the solid line across the two rows. This is Viterbi’s most probable
        full sequence. Now look at the bars below. Their orange share is the
        probability of B at that toss after seeing every outcome.
      </p>
      <h3>Try a prediction</h3>
      <p>
        At toss 4, would one head interrupt the run enough to change your
        answer? Select the toss, flip it and compare the new probability with
        the old one. Restore the example to try again.
      </p>
      <h3>Look inside the algorithms</h3>
      <p>
        Choose a method, then select a node to see its calculation. Viterbi
        keeps a maximum. Forward sums all incoming contributions. Backward
        brings in later evidence. Posterior combines the two passes. Traceback
        follows the saved winners.
      </p>
      <p>
        Try the identical coins to see what the data cannot tell you. The two
        labs are separate experiments with fixed settings.
      </p>
      <button className="primary" onClick={close}>
        Explore the tosses
      </button>
    </Dialog>
  );
}
export function Editor({
  lesson,
  apply,
  close,
}: {
  lesson: Lesson;
  apply: (x: Lesson) => void;
  close: () => void;
}) {
  const { m } = lesson;
  const [values, set] = useState(
    [m.pi[0], m.a[0][1], m.a[1][0], m.heads[1]].map(String),
  );
  const [seq, setSeq] = useState(lesson.o),
    [random, toggle] = useState(false);
  const [seed, setSeed] = useState(String(lesson.seed ?? 42)),
    [len, setLen] = useState("20"),
    [error, warn] = useState("");
  return (
    <Dialog title="Model & observations" close={close}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          try {
            const model = coinModel(
              +values[0],
              +values[1],
              +values[2],
              +values[3],
            );
            validate(model);
            if (random) {
              const sample = simulate(+len, +seed, model);
              apply({
                m: model,
                o: sample.observations,
                seed: +seed,
                truth: sample.truth,
                title: "Simulation",
                t: 0,
              });
            } else apply({ m: model, o: parse(seq), title: "Custom", t: 0 });
            close();
          } catch (e) {
            warn((e as Error).message);
          }
        }}
      >
        <p>
          F always gives heads half the time. Each unlisted alternative has the
          remaining probability.
        </p>
        <div className="fields">
          {["Start with F", "Switch F → B", "Switch B → F", "Heads with B"].map(
            (label, i) => (
              <label key={label}>
                {label}
                <input
                  required
                  type="number"
                  min="0"
                  max="1"
                  step="any"
                  value={values[i]}
                  onChange={(e) =>
                    set(values.map((v, j) => (j === i ? e.target.value : v)))
                  }
                />
              </label>
            ),
          )}
        </div>
        <div className="switch">
          {["Enter tosses", "Simulate"].map((str, i) => (
            <button
              type="button"
              key={str}
              aria-pressed={random === !!i}
              onClick={() => {
                toggle(!!i);
                warn("");
              }}
            >
              {str}
            </button>
          ))}
        </div>
        {random ? (
          <div className="fields">
            <label>
              Number of tosses
              <input
                type="number"
                required
                min="1"
                max="50"
                value={len}
                onChange={(e) => setLen(e.target.value)}
              />
            </label>
            <label>
              Seed
              <input
                type="number"
                min="0"
                max="4294967295"
                required
                value={seed}
                onChange={(e) => setSeed(e.target.value)}
              />
            </label>
          </div>
        ) : (
          <label>
            Observed sequence
            <input
              required
              value={seq}
              onChange={(e) => setSeq(e.target.value)}
            />
            <small>
              Enter 1–50 heads (H) or tails (T). Commas and spaces are fine.
            </small>
          </label>
        )}
        {error && <p role="alert">{error}</p>}
        <div className="bottom">
          <button type="button" onClick={close}>
            Cancel
          </button>
          <button className="primary">
            {random ? "Generate tosses" : "Apply changes"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
export function Player({
  position,
  total,
  go,
  play,
  setPlay,
  speed,
  setSpeed,
  unit = "Toss",
  reverse = false,
}: {
  position: number;
  total: number;
  go: (v: number) => void;
  play: boolean;
  setPlay: (v: boolean) => void;
  speed: number;
  setSpeed: (v: number) => void;
  unit?: string;
  reverse?: boolean;
}) {
  const dir = reverse ? -1 : 1,
    first = reverse ? total - 1 : 0,
    last = reverse ? 0 : total - 1;
  useEffect(() => {
    if (!play) return;
    if (position === last) {
      setPlay(false);
      return;
    }
    const timer = setTimeout(() => go(position + dir), 1350 / speed);
    return () => clearTimeout(timer);
  }, [position, play, speed, last, dir]);
  function jump(p: number) {
    setPlay(false);
    go(p);
  }
  return (
    <div className="player">
      <button title="Reset" aria-label="Reset" onClick={() => jump(first)}>
        <Icon name="reset" />
      </button>
      <button
        aria-label="Previous step"
        disabled={position === first}
        onClick={() => jump(position - dir)}
      >
        <Icon name="prev" />
      </button>
      <button
        className="primary"
        disabled={total === 1}
        onClick={() => {
          if (position === last) go(first);
          setPlay(!play);
        }}
      >
        <Icon name={play ? "pause" : "play"} />
        {play ? "Pause" : "Play"}
      </button>
      <button
        aria-label="Next step"
        disabled={position === last}
        onClick={() => jump(position + dir)}
      >
        <Icon name="next" />
      </button>
      <span>
        {unit} {unit === "Toss" ? position + 1 : position} /{" "}
        {unit === "Toss" ? total : total - 1}
      </span>
      <input
        aria-label={unit}
        type="range"
        min={0}
        max={total - 1}
        value={position}
        onChange={(e) => jump(+e.target.value)}
      />
      <select
        aria-label="Playback speed"
        value={speed}
        onChange={(e) => setSpeed(+e.target.value)}
      >
        {[0.5, 1, 2, 4].map((s) => (
          <option key={s} value={s}>
            {s}×
          </option>
        ))}
      </select>
    </div>
  );
}
