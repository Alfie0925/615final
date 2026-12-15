# HMM Explorer

**[Open the live app](https://alfie0925.github.io/615final/)** · [Teaching guide and verification](GUIDE.md) · [How we used Codex](AI_USAGE.md) · [Automated checks](tests/) · [Original project specification](SPEC.md)

Shuchen Wu · University of Michigan · BIOSTAT 615

A dealer secretly switches between two coins. You see a head, six tails, then a head. Which coin was used on toss four? A student who knows basic probability can try two ways to answer that question and see why they disagree.

## Try it in two minutes

1. Open **Six tails**. The blue line stays on the fair coin for all eight tosses. The orange segment under toss 4 says **63.5%** for the biased coin. One answer describes the most probable complete history. The other pools every history that used B at that toss.
2. Predict what a head would change. Click **Flip T to H**. The fourth posterior falls to **16.2%**. All eight labels on the best path stay the same. Use **Undo flip** to repeat the experiment.
3. Choose **Three tosses** and select **Viterbi**. Click the B node at toss 2. Compare the winning edge with the two contributions in **Forward**. In **Backward**, step left once, then choose **Posterior**. The final head revises the estimate for the preceding toss.
4. Choose **A late switch**, then **Traceback** and **Play**. Starting at the last node reconstructs B B B B F. Open the calculation table below the diagram for the raw scores and probabilities.
5. In **Model & data**, enter 1–50 tosses or simulate a reproducible example. **Show true coins** is available for simulations. A manual change removes the simulation labels. The two labs use their own fixed examples.

The interface runs in the browser. No sign-in, API key or dataset is needed. Use the quick guide for definitions. On small screens, scroll the trellis horizontally or use the playback controls.

## Methods

The two-state hidden Markov model has Bernoulli emissions. F is fair. B has an adjustable probability of heads. Viterbi maximizes the joint log score and saves predecessors. Scaled forward–backward sums over paths, keeps the scaled messages in log space and returns the likelihood and smoothed probabilities. The diagram and inspector read the same inference result.

**Baum–Welch** estimates two switch probabilities and the B head probability from one simulated sequence. It compares two initializations over 60 updates at three sample sizes. **Underflow** compares a direct forward calculation with accumulated log scales for up to 5,000 heads. See the [worked examples and equations](GUIDE.md) for assumptions and limits.

## Run from a fresh clone

**[Open the live app](https://alfie0925.github.io/615final/)** to try the examples without installing anything.

To run your own copy on your computer, use Node.js 24, pnpm 11 and Git. Run these commands in a terminal.

```sh
git clone https://github.com/Alfie0925/615final.git
cd 615final
pnpm install --frozen-lockfile
pnpm dev
```

Keep the terminal open and copy the **Local** URL printed by Vite into your browser. It usually looks like `http://127.0.0.1:5173/615final/`. This address only works on the computer running the server, and Vite may choose a different port. Press Ctrl+C to stop the server.

To check the code and preview the production build, run the following commands in the project directory. The Python reference check uses only the standard library and requires Python 3.10 or newer. Use `python3` if that is the command on your system.

```sh
pnpm test
python tests/reference.py
pnpm build
pnpm exec vite preview --host 127.0.0.1
```

Open the URL printed by the preview command. Press Ctrl+C when you are done.

The [Pages branch](https://github.com/Alfie0925/615final/tree/gh-pages) serves the contents of `dist/` at its root, with a `.nojekyll` file. To release a change, run the checks, build and copy the contents of `dist/` to a separate checkout of that branch. Commit and push the release there. Pushing source to `main` alone does not refresh the live site.

## How to check the answers

- [Node tests](tests/hmm.test.mjs) enumerate every hidden path for every H/T string of length 1–7 with two parameter sets, giving 508 observation/model cases. They check likelihoods, best joint scores and both posterior probabilities at every position. They also exercise ties, invalid inputs, impossible observations and seeded simulation.
- [Lab tests](tests/labs.test.mjs) cover the one-toss intervention, an extreme but possible sequence, the direct underflow point, a hand-enumerable EM update and nondecreasing likelihoods.
- [Independent Python check](tests/reference.py) uses exact rational arithmetic for five short inputs, including the displayed examples, and a shared integer denominator for 5,000 heads. For TTH the likelihood is 0.138945 and the best joint probability is 0.05640625.
- [Browser checks and limitations](GUIDE.md#verification-record) describe what was exercised in Chrome.

## Sources and credits

The coin example, default probabilities and numerical motivation come from Hyun Min Kang’s BIOSTAT 615 lectures *Dynamic Programming and Hidden Markov Models* and *Numerical Precision and Relative Errors*. The standard algorithms are described by L. R. Rabiner (1989), “A tutorial on hidden Markov models and selected applications in speech recognition,” *Proceedings of the IEEE*, 77(2), 257–286. All examples are explicit sequences or simulations. No external data or HMM library is used.

The interface uses React and React DOM with TypeScript and Vite. See [third-party notices](public/THIRD_PARTY_NOTICES.txt) and the [MIT license](LICENSE). OpenAI Codex assisted with implementation, testing, documentation and release. The development record distinguishes student decisions from agent work.
