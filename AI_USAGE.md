# Building HMM Explorer with Codex

Shuchen Wu · BIOSTAT 615 · Fall 2026

[Original brief](SPEC.md) · [Checkpoint](https://github.com/Alfie0925/615final/commit/39f5298) · [Inference and tests](https://github.com/Alfie0925/615final/commit/7901ce9) · [Interface](https://github.com/Alfie0925/615final/commit/2684ff3) · [Numerical display fix](https://github.com/Alfie0925/615final/commit/e4e6533)

## Division of work

I used OpenAI Codex in the desktop app with a local Git checkout. The proposal model selector showed GPT-6.1 Sol. The final development session used GPT-6.3 Astra. The checkpoint session used Codex too, but I did not separately record its model version.

I chose the HMM topic, the fair and biased coin example, the beginner audience and step-by-step teaching as the main goal. I also chose to include manual and simulated inputs, both inference passes and a numerical stability experiment. I provided the course materials and instructor feedback. Codex wrote most of the code, tests and documentation, executed the automated checks and prepared the deployment. The browser walkthrough and the comparisons below were run by the agent. They are not claims of independent manual testing by the student.

## How the work evolved

**1. A vague prompt left the design open.** My initial request asked the agent to follow the assignment screenshot. The interview established a topic and algorithms, but the instructor pointed out that the conversation said too little about what users would see. The [original proposal](SPEC.md) gave the agent a starting specification. The first implementation separated TypeScript calculations from React views and displayed scores in tables. At the checkpoint the build passed, but the teaching interface still needed browser testing.

**2. A concrete prediction replaced a table-first opening.** I supplied the checkpoint comments about intuitive examples, differentiation and possible EM work. Codex evaluated short sequences and found one where a student could see a disagreement. On HTTTTTTH, Viterbi stays fair. Yet at toss 4 the biased coin has 63.5% posterior probability. The revised interaction asks the learner to predict what a single head would change. It recomputes the same diagram and reports the changed probability and path labels. The automated check verifies both parts of the claim. This gave the interface a testable teaching goal.

**3. A numerical check exposed a real failure.** A valid two-coin model starts with probability 10⁻³¹⁵ on F, forbids switching and lets B emit only tails. For 49 tails followed by one head, the only possible path is all F. Running the same case through the checkpoint solver produced a finite Viterbi score but an impossible-sequence result from the forward pass. Scaling alone had lost the tiny F contribution. Codex moved scaled messages into log space and compared the new likelihood against ln P(start F) + 50 ln(0.5). A second issue remained. Exponentiating for display could still produce zero or infinity. The inspector now switches those messages to log units. The [regression test](tests/labs.test.mjs) keeps this case.

**4. A fitting experiment needed its own checks.** The agent added a constrained Baum–Welch lab after the core example worked. It fixes the fair emission and start distribution and updates the remaining three parameters. A two-observation test enumerates the four paths to verify the first update. Additional checks test nondecreasing log likelihood within a numerical tolerance. The interface compares sample sizes and starting points because agreement on a single run gives limited evidence of parameter recovery.

**5. A build passed before the layout did.** The first 390-pixel browser capture showed the method labels crowded together. Resizing could also leave the selected column partially outside the viewport. Codex changed the mobile layout to two rows of method buttons, added a resize observer and exercised the app again in Chrome. The production build uses the repository subpath and a separate Pages branch. A fresh browser context loaded the public URL and exercised the release, including the extreme input.

## Evidence and lessons

The [Node suite](tests/) uses exhaustive path enumeration on short sequences, independently of the dynamic programming recurrence. A [Python reference](tests/reference.py) checks selected examples using rational arithmetic and a separate integer recurrence for a long run of heads. The [teaching guide](GUIDE.md) records reproducible inputs, expected outputs and the limits of these checks. Both references were agent-written, so they give independent computational approaches, not an external review.

A useful way to direct an agent is to give it a small experiment with an answer that can be checked by another method. For a visualization, also specify exactly what should change and what should stay fixed. Here the most useful requirement was that one changed toss should visibly alter the posterior even when the best path stays the same. It connected algorithm tests to something a learner can actually see.

Codex also prepared the accompanying presentation using genuine browser captures, an English script and a generic synthesized voice. The software views were captured from the running app. The separate explanatory frames contain text and verified results.
