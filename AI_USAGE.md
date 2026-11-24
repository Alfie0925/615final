# AI usage record

## Proposal
The author used OpenAI Codex (the model selector showed GPT-6.1 Sol) to inspect assignment/course materials and conduct a conversational interview. The author chose a two-state HMM educational application, confirmed the audience and interactions, and approved the technical direction. SPEC.md is the AI-generated proposal. Instructor feedback noted that the initial prompt and implementation/UI discussion were insufficiently detailed.

## November 23 checkpoint
The author requested completion of the checkpoint and provided the instructions and instructor feedback. Codex read the checkpoint instructions, cloned the existing repository (which contained only a README), and wrote the initial React/TypeScript/Vite application, inference modules, independent exhaustive-enumeration tests, and documentation. This entry does not claim the author wrote or independently reviewed every line.

Implementation decisions: separate algorithm modules from React; start with numerical tables and position navigation; keep stable inference as the default; postpone animations, full numerical formula explanations, deployment, and optional EM. The current UI is a scaffold and still needs a browser walkthrough.

Verification actually run: five automated test groups pass, including exhaustive hidden-path enumeration for all observation sequences of lengths 1-7 under two model settings; TypeScript compilation and Vite production build pass. These are automated checks, not evidence that the author has personally mastered every implementation detail. A separate Python reference and the long-sequence experiment from the proposal are not implemented yet.

Tool issues: sandboxed GitHub access failed, so repository cloning needed approved network access. Initial dependency installation hit a sandbox store permission error; after approved installation pnpm reported an ignored esbuild script. Type checking and production build nevertheless succeeded.

Future development should append actual prompts/decisions, failures, fixes, browser checks, instructor feedback, and author verification. Do not retrospectively invent successful tests or UI reviews.
