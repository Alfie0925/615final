# HMM Explorer: An Interactive Guide to Hidden-State Inference

## Project identity
- Author: Shuchen Wu (wusc)
- Course: BIOSTAT 615
- Track: A - Interactive web application
- Repository: https://github.com/Alfie0925/615final
- Planned implementation: React and TypeScript; static deployment on GitHub Pages.

## Instructions to the implementing coding agent
Build the educational application specified below. This proposal describes planned work, not an already implemented artifact. Prioritize a correct, demonstrable core before extensions. Keep numerical algorithms separate from UI code and document actual AI-assisted development in AI_USAGE.md. Do not implement parameter learning until the core is complete and verified.

## Goal and audience
Teach students who know basic probability but have not studied hidden Markov models how dynamic programming performs hidden-state inference. Use a two-state fair/biased coin model to connect observations, latent states, transition probabilities, and emission probabilities. The main experience is a synchronized, step-by-step trellis, numerical table, and explanation of each calculation.

Students should learn why the most probable complete state sequence differs from choosing the most probable state independently at each position; why Viterbi uses maximization while forward-backward uses summation; and why long sequences require numerically stable arithmetic. Do not suggest that either inference procedure necessarily recovers the true simulated states.

## Scope
### Required core
1. English-language introduction and explanation of the two-state model.
2. Built-in examples, manual H/T input, and reproducible random simulation.
3. Editable valid model parameters.
4. Step-by-step Viterbi calculation and backtracking.
5. Step-by-step forward and backward passes and posterior calculation.
6. Linked trellis, formula, table, and state-probability views.
7. A separate long-sequence underflow comparison experiment.
8. Correctness checks, usage documentation, and publicly accessible deployment.

### Optional extension
After the verified core works, add Baum-Welch / EM parameter learning from an observed sequence. If pursued, show iteration number, log-likelihood, and parameter changes; handle state-label ambiguity and explain local optima. It is not required for the November 23 checkpoint or for the core project's completion. Reassess its feasibility after core development and instructor feedback.

### Exclusions from the core
Arbitrary numbers of states, Gaussian emissions, real-data collection, accounts, databases, paid servers, model selection, and a general-purpose inference framework. No user uploads or external datasets are needed.

## Model and notation
Hidden states are F (fair) and B (biased); observations are H and T. For sequence length T, initial probabilities are pi_j, transition probabilities are A_ij = P(z_t=j | z_(t-1)=i), and emissions are E_j(o) = P(o_t=o | z_t=j).

Default model:
- pi = (0.5, 0.5).
- A = [[0.95, 0.05], [0.20, 0.80]], with rows denoting the current state and columns the next state.
- E_F(H)=E_F(T)=0.5.
- E_B(H)=0.1 and E_B(T)=0.9.

Expose pi_F, P(F to B), P(B to F), and E_B(H); compute complementary probabilities automatically. Keep fair emissions fixed. Accept probabilities in [0,1], including zero and one, and explain that B is a label even when the user sets its head probability to 0.5. Reject non-finite or out-of-range input.

## Algorithms
Use natural logarithms internally and label them explicitly. Never silently replace exact zero probabilities with an epsilon.

### Viterbi in log space
Let d_t(j) be the best joint log-probability of a state path ending in j with observations through t.
- Initialization: d_1(j) = log(pi_j) + log(E_j(o_1)).
- Recursion: d_t(j) = log(E_j(o_t)) + max_i[d_(t-1)(i) + log(A_ij)].
- Store the maximizing predecessor psi_t(j).
- Select the largest final score, then follow predecessor pointers backward.
- Use log(0) = -Infinity. Break genuine ties deterministically by state order F, then B, and explain the tie rule.
- If no path has finite probability, report that the observations are impossible under the model and do not display a fabricated decoded path.

Display the best joint log-probability as such; do not label it a posterior probability or the observation log-likelihood.

### Scaled forward pass
- u_1(j) = pi_j E_j(o_1); c_1 = sum_j u_1(j); alpha_1(j) = u_1(j)/c_1.
- For t>1, u_t(j) = E_j(o_t) sum_i alpha_(t-1)(i) A_ij.
- c_t = sum_j u_t(j); alpha_t(j) = u_t(j)/c_t.
- Observation log-likelihood = sum_t log(c_t).
If c_t is zero, report an impossible sequence, log-likelihood -Infinity, and undefined posterior probabilities. Stop the posterior calculation cleanly.

### Scaled backward pass and smoothing
- beta_T(j) = 1.
- beta_t(i) = sum_j A_ij E_j(o_(t+1)) beta_(t+1)(j) / c_(t+1).
- gamma_t(j) is alpha_t(j) beta_t(j), normalized across states to remove rounding drift.
Explain that alpha represents filtering using observations through the current position, while gamma represents smoothing using the entire sequence. The displayed backward quantities are scaled recursion values, not standalone probabilities constrained to [0,1].

Viterbi and forward-backward take O(T K^2) time with K=2; retain O(T K) scores and pointers to support visualization. Contrast this with enumerating K^T paths only on short examples.

## Inputs and simulation
- Built-in examples: the short sequence TTH, a longer sequence illustrating a state switch, and an example where posterior state choices and the Viterbi path differ. Verify examples before labeling them.
- Manual input: case-insensitive H/T, allowing whitespace and commas as separators. Reject other characters, empty input, and inputs beyond the stated length limit without silently altering observations.
- Step-through mode: 1-50 observations; default to a short sequence, such as TTH.
- Simulation: sample the first state from pi, emit its observation, then transition and emit repeatedly. Use a documented seeded pseudorandom generator. Preserve the seed, parameters, observations, and true states in the session so a run is reproducible.
- Long-sequence experiment: support up to 5,000 observations without rendering a full trellis.
- True hidden states are shown only for simulations, with a show/hide control. Manual and preset observations do not acquire invented ground truth.

## User experience
1. Briefly introduce hidden states, observed outcomes, and the model assumptions.
2. Let the user select a preset, enter observations, or simulate data.
3. Show the initial distribution, transition diagram/matrix, and emission probabilities.
4. Offer Viterbi and Forward-Backward modes, using the same model and sequence.
5. Provide Next, Previous, Play/Pause, Reset, and playback-speed controls. Reaching a new algorithm phase should be explicit.
6. Selecting the current node shows the recurrence, substituted numbers, candidate contributions, and resulting value. Highlight all contributing edges for sums and the selected predecessor for maxima. Show previous steps without recomputing a different model.
7. In Viterbi mode, animate the final-state selection and backward pointer traversal as a separate phase.
8. In forward-backward mode, show the forward pass, right-to-left backward pass, and posterior construction separately. Label scaled quantities and their scaling factors.
9. Compare the decoded path and posterior probability chart; show simulated truth when available. Explain that independent posterior argmax labels need not form the globally most probable path.
10. Changing observations or parameters clears stale calculations and returns playback to the beginning.

Use readable numerical formatting with full precision retained internally. Distinguish 0 from a very small rounded display value and -Infinity from invalid arithmetic. Use text labels as well as colors, keyboard-operable controls, and horizontally scrollable trellises. Prioritize laptop browsers and provide a usable narrow-screen layout.

## Numerical underflow experiment
Run the same long sequence through naive unscaled probability-space inference and stable inference. Display log-likelihoods, the first observed underflow/invalid step if one occurs, and a compact chart of forward magnitudes or scale factors. Label the naive implementation as a teaching comparison, not the default solver. Do not guarantee underflow for every model; deterministic settings may avoid it. Use a verified default example that does underflow, and explain that a zero machine result does not imply an impossible event. Keep the long-sequence mode separate from the 50-position instructional trellis.

## Correctness and acceptance criteria
Implement independent Python reference checks using exhaustive enumeration for short sequences (for example, lengths 1-10). Export or save fixtures for TypeScript tests. Compare the sum of path joint probabilities to the forward likelihood, the largest path score to Viterbi, and normalized state-specific sums to smoothed posteriors. Permit multiple optimal paths but verify the documented tie rule.

At minimum verify:
- TTH with the default model: observation likelihood 0.138945, best path FFF, and best-path joint probability 0.05640625.
- Length-one sequences, exact zero/one parameters, ties, impossible observations, malformed input, and reproducible simulation.
- Posterior rows sum to 1 and remain within [0,1] within numerical tolerance when defined.
- A separate log-space reference forward calculation agrees with the scaled implementation on long sequences.
- The Viterbi joint log-probability is no larger than the observation log-likelihood within tolerance.
- Use absolute/relative tolerances appropriate to each quantity (initial target 1e-10 for short fixtures); document exceptions rather than relying on exact floating-point equality.
- UI walkthroughs confirm that each highlighted candidate and substituted formula matches the current algorithm step; editing inputs invalidates old results.
- The published app loads from the repository subpath on GitHub Pages and supports all required interactions.

## Technical plan
Use React, TypeScript, and Vite. Keep model validation, simulation, Viterbi, and forward-backward in framework-independent modules. Generate trace records in the algorithm modules for the UI instead of duplicating recurrence logic inside components. Use SVG or ordinary web elements for the small trellis and a lightweight chart solution as needed. Use a suitable unit-test runner such as Vitest and Python reference fixtures. Avoid a backend and paid dependencies. Configure build asset paths for the 615final repository and publish a static build through GitHub Pages; deployment details should be checked during implementation.

## Milestones
- Proposal, October 26, 2026: submit this AI-generated SPEC.md and the completed Google Doc link. No application implementation is required for this milestone.
- Checkpoint, November 23, 2026: a working prototype with model validation, presets/manual input/simulation, verified inference algorithms, and basic step-through views for both methods. Aim to make the prototype accessible online and report incomplete features honestly.
- After checkpoint: complete formula/trellis synchronization, underflow comparison, accessibility, deployment checks, documentation, and presentation preparation. Consider EM only after required functionality is complete.
- Final submission, December 17, 2026 at 3:30 PM ET: working public repository and application, README, license, AI_USAGE.md, and the required 5-10 minute video according to the course's final submission guidelines.

## Risks and mitigations
- Visualization can obscure mathematical differences: keep joint path scores, likelihoods, filtered probabilities, and smoothed probabilities explicitly labeled.
- Backward scaling mistakes: verify against exhaustive enumeration and an independent log-space reference.
- Scope growth: retain the two-state discrete model and postpone EM until core acceptance criteria pass.
- Large traces can overwhelm the page: enforce separate teaching and long-sequence modes.
- The author is more familiar with Python/R than TypeScript: preserve small algorithm modules, Python reference checks, and explanations that support independent understanding.
- AI-generated code can be plausible but wrong: record checks, failures, and corrections in AI_USAGE.md throughout development, and ensure the author can explain the algorithms and evidence for correctness.

