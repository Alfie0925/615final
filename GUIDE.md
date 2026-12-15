# The hidden coin experiment

[Open HMM Explorer](https://alfie0925.github.io/615final/) · [Run the project](README.md#run-from-a-fresh-clone)

A hidden Markov model has an unobserved state at each time and an observable outcome. The hidden state here is a coin. You see H or T. The dealer’s next coin depends only on the current coin. Given the current coin, earlier tosses have no effect on the next emission from that coin.

The default starting probabilities are 0.5 each. Read transitions across a row.

| Coin now | Next F | Next B | Heads | Tails |
|---|---:|---:|---:|---:|
| F | 0.95 | 0.05 | 0.50 | 0.50 |
| B | 0.20 | 0.80 | 0.10 | 0.90 |

## Predict before you flip

Select **Six tails**. At toss 4, the most likely complete history and the most likely individual state disagree. Imagine listing all 256 coin histories for HTTTTTTH. Score each history by multiplying its starting probability, all emissions and the seven transitions.

- **One row.** The largest joint probability is 0.0013639400, for FFFFFFFF. Dividing by the observation likelihood 0.0059772672 gives about 22.8% of posterior mass. A winning path need not have a majority.
- **A group of rows.** Sum every score with B at toss 4 and divide by the sum over all rows. This gives 63.5%. Many histories can collectively outweigh the single best one.
- **Change a single outcome.** Flip the fourth toss to H. The all-F joint score stays fixed because heads and tails are equally likely with F. Histories using B at toss 4 lose a factor of nine. After normalization P(B at 4) falls to 16.2%. The line stays put.

Try the reverse. Restore the example and change a different toss. Look at the orange segments on both sides of the edit. Smoothing lets evidence change the interpretation of earlier tosses too.

## Follow one column

Choose **Three tosses** (TTH) and the lower node of column 2. The methods share this input. Click a node to inspect either coin. Use Reset to return to the beginning of a pass or Play to follow its direction.

| View | Quantity to read | B at toss 2 |
|---|---|---|
| Viterbi | Largest joint prefix score ending in B | max(0.25 × 0.05, 0.45 × 0.8) × 0.9 = 0.324. The display uses ln(0.324) ≈ −1.12701. |
| Forward | B given the first two tails | Add the two incoming masses, multiply by 0.9 and normalize across coins. The result is about 0.67184. |
| Backward | Weight of the last head, conditional on B now | (0.2 × 0.5 + 0.8 × 0.1) / 0.27845 ≈ 0.64644. |
| Posterior | B given TTH | Normalizing the two products of forward and backward weights gives about 0.43431 for B. |

The last head is surprising for B. The downward revision from 67.2% to 43.4% is the effect of future evidence. The bottom bars always give the full-data posterior, even while inspecting a partial calculation.

In **A late switch**, use **Traceback**. Starting from F at toss 5 and following saved links yields BBBBF. For **Identical coins**, the emissions are equal and the start and transition probabilities are symmetric. The observations cannot discriminate between coins. The posterior stays at 50%. An exact tie is broken in favor of F.

## What the implementation computes

Write π for the initial distribution, A for transitions, e for emission probabilities and y for observations. Indices below start at one. The code uses natural logs, with log(0) equal to negative infinity.

- Viterbi starts with δ₁(j) = ln πⱼ + ln eⱼ(y₁). Each subsequent score is ln eⱼ(yₜ) + maxᵢ [δₜ₋₁(i) + ln Aᵢⱼ]. Save the maximizing i, select the best final state and walk back.
- Forward starts with u₁(j) = πⱼ eⱼ(y₁). Later uₜ(j) = eⱼ(yₜ) Σᵢ αₜ₋₁(i) Aᵢⱼ. The scale cₜ is the sum of the two u values. Divide by cₜ to obtain αₜ. The observation log likelihood is Σₜ ln cₜ.
- Backward starts at βₙ(i) = 1. At each earlier toss, βₜ(i) = Σⱼ Aᵢⱼ eⱼ(yₜ₊₁) βₜ₊₁(j) / cₜ₊₁. These are scaled weights and may exceed one. Normalize αₜ(j)βₜ(j) across states for the posterior.
- The solver uses log-sum-exp for additions and subtraction for scaling. For extreme inputs, the inspector switches to log weights. If the sequence has zero probability under the selected model, the app suppresses the path and posterior.

Each pass costs O(n K²) time and O(n K) stored values for K = 2. Enumeration costs exponentially more and is reserved for short tests. The app rounds values for display, so products of displayed numbers can differ slightly from the reported result.

## Try both labs

**Baum–Welch.** The model used to simulate data has switch probabilities 0.06 and 0.17 and a B head probability of 0.10. The algorithm sees only the observations. The fair emission and starting distribution stay fixed. The E-step estimates expected transition counts by summing αₜ(i) Aᵢⱼ eⱼ(yₜ₊₁) βₜ₊₁(j) / cₜ₊₁ over t. The M-step normalizes each expected transition row and estimates the B head probability by weighting heads by the B posterior. An empty row retains its old value.

Slide to iteration 60 at sample size 500. The two likelihoods nearly coincide. Switch to 50 and compare the estimates, especially B to F. Similar likelihoods need not mean identical parameters. The three samples share seed 42 and each shorter sample is a prefix of the next. Compare fits within a sample size. Raw likelihoods for different sequence lengths are on different scales. Sixty updates do not guarantee a global optimum.

**Underflow.** At toss 1,003 the direct result for all heads is near the smallest positive double. At 1,004 the direct probability rounds to zero. The scaled result is about −745.34 in natural logs. Every all-heads sequence remains possible under the default model. The break point depends on the model and data.

## Verification record

On December 15, 2026, the automated Chrome walkthrough exercised the live site in a fresh browser context. It checked the single-flip result and undo, mode changes, reverse steps, traceback, playback, manual input rejection, impossible observations, simulation labels, the two EM sample sizes and the underflow boundary. A 390-pixel viewport was checked for horizontal page overflow. The diagram itself scrolls for long inputs. Other browser engines and screen readers have not been systematically tested.

The [exact reference](tests/reference.py) compares five strings against the running TypeScript solver. A separate integer recurrence represents 5,000 heads with a common denominator. The absolute log-likelihood difference was below 3 × 10⁻¹⁰ in the recorded run. The [test suite](tests/) also checks a reachable state with vanishingly small mass. These checks establish agreement on the tested inputs, not every possible parameter combination.

The explorer deliberately uses only two states and two possible outcomes. The labs use fixed experiments independent of the editable model. Simulated histories are examples of what could have happened. Even correct inference can disagree with them.
