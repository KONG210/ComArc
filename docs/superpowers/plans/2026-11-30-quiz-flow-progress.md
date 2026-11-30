# SDD ledger — plan: docs/superpowers/plans/2026-11-30-quiz-flow.md

Baseline: e33b132b08ce53d3df4ac7fb11a1c2c7dacbb7ac. node --test tests/*.test.cjs: 19 passed, 0 failed.

Workspace: fresh clone C:/Users/kongk/Downloads/ComArc, branch codex/comarc-quiz-flow; existing downloaded website copies are untouched. No additional worktree is needed.

Pre-flight: Tasks 1–3 share existing SUBJECTS chapter IDs, quiz JSON schema, and wrong-answer keys. Preserve L1–L5 array ordering and use os-6/os-7 for new questions. Task 2 can expose L6/L7 empty-state quizzes before Task 3 supplies content.

Execution: User's 'เอาเลยแก้' authorizes implementing the proposed first three priorities without further design questions. Inline implementation with a final independent review.

Task 1: complete. Browser regression suite: 4/4 pass after failing 4/4 against the original code (default/stale exam crashes). Existing suite: 19/19 pass. Tests run with bundled Playwright and installed Edge executable.

Scope update from user: use real homework problem images or faithfully reproduce their layout in the calculator page. Found original HW2–HW5 PDFs in the connected Drive Com Arc folder. Downloaded authenticated copies outside the repository to ComArc-work/source. Will inspect and use question-only crops with source attribution, keeping original answer annotations out of the initial practice view.
