# HMM Explorer

An educational React + TypeScript application for exploring two-state hidden Markov models. BIOSTAT 615 project by Shuchen Wu (wusc).

## Checkpoint, November 23, 2026
Implemented: validated two-state model, H/T parsing, seeded simulation, log-space Viterbi, scaled forward-backward, calculation tables and position navigation, and posterior meters. The initial UI builds successfully but has not yet undergone a browser interaction/accessibility walkthrough. This is a work in progress, not a completed teaching application.

Not yet implemented: animated trellis/edges, explicit backtracking playback, fully substituted numerical formulas, autoplay, long-sequence underflow experiment, and public hosting. Baum-Welch / EM is optional after the core is complete.

## Run locally
Requires Node.js 22.6+ and pnpm (tested with Node's TypeScript stripping).

```sh
pnpm install
pnpm dev
pnpm test
pnpm build
```

Vite uses `/615final/` as its base path. Open the local URL including that path. `dist/` is the static output; no backend or API keys are needed. GitHub Pages is planned but has not been enabled.

If pnpm reports an ignored esbuild install script, inspect and approve that dependency using `pnpm approve-builds` if your platform needs its installation script. The production build succeeded in the checkpoint environment without running it.

## Verification
`tests/hmm.test.mjs` independently enumerates all hidden paths for every observation sequence of lengths 1-7 under two models and checks likelihoods, maximum joint scores, and posterior probabilities. Other tests cover impossible sequences, deterministic boundary values, ties, input validation and reproducible simulation. Five test groups pass. `tsc --noEmit` and `vite build` pass. Browser behavior and accessibility remain to be verified.

Default TTH: P(observations)=0.138945, best path FFF, best joint probability=0.05640625. Natural logs are used; impossible data return undefined posteriors rather than a fabricated path. Ties favor F. Scaled backward values are not probabilities.

See SPEC.md for the original proposal and AI_USAGE.md for the development record. No license has been selected yet; this is planned before final submission.
