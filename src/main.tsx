import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Explore } from "./Explore.tsx";
import { Labs } from "./Labs.tsx";
import { Guide, Icon } from "./Controls.tsx";
import "./style.css";
function App() {
  const [tab, change] = useState(0),
    [guide, show] = useState(false);
  return (
    <>
      <header>
        <div className="bar">
          <div className="logo">
            <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
              <rect width="36" height="36" rx="10" fill="#3746c7" />
              <path
                d="M8 24 18 11 28 22"
                fill="none"
                stroke="#fff"
                strokeWidth="2.5"
              />
              <circle cx="8" cy="24" r="3.6" fill="white" />
              <circle cx="18" cy="11" r="3.6" fill="#ffc078" />
              <circle cx="28" cy="22" r="3.6" fill="white" />
            </svg>
            HMM Explorer
          </div>
          <nav>
            {["Explore", "Baum–Welch", "Underflow"].map((s, i) => (
              <button
                key={s}
                aria-pressed={tab === i}
                onClick={() => change(i)}
              >
                {s}
              </button>
            ))}
          </nav>
          <button className="guide" onClick={() => show(true)}>
            <Icon name="book" />
            Quick guide
          </button>
        </div>
      </header>
      <main>{tab === 0 ? <Explore /> : <Labs key={tab} em={tab === 1} />}</main>
      <footer>
        <span>Shuchen Wu · BIOSTAT 615</span>
        <a href="https://github.com/Alfie0925/615final">
          Source &amp; documentation
        </a>
      </footer>
      {guide && <Guide close={() => show(false)} />}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
