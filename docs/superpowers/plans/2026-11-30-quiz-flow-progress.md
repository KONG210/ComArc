# SDD ledger — plan: docs/superpowers/plans/2026-11-30-quiz-flow.md

Baseline: e33b132b08ce53d3df4ac7fb11a1c2c7dacbb7ac. node --test tests/*.test.cjs: 19 passed, 0 failed.

Workspace: fresh clone C:/Users/kongk/Downloads/ComArc, branch codex/comarc-quiz-flow; existing downloaded website copies are untouched. No additional worktree is needed.

Pre-flight: Tasks 1–3 share existing SUBJECTS chapter IDs, quiz JSON schema, and wrong-answer keys. Preserve L1–L5 array ordering and use os-6/os-7 for new questions. Task 2 can expose L6/L7 empty-state quizzes before Task 3 supplies content.

Execution: User's 'เอาเลยแก้' authorizes implementing the proposed first three priorities without further design questions. Inline implementation with a final independent review.

Task 1: complete. Browser regression suite: 4/4 pass after failing 4/4 against the original code (default/stale exam crashes). Existing suite: 19/19 pass. Tests run with bundled Playwright and installed Edge executable.

Scope update from user: use real homework problem images or faithfully reproduce their layout in the calculator page. Found original HW2–HW5 PDFs in the connected Drive Com Arc folder. Downloaded authenticated copies outside the repository to ComArc-work/source. Will inspect and use question-only crops with source attribution, keeping original answer annotations out of the initial practice view.

Task 2: complete. Browser RED observed for missing home quiz/exam/review entry points, quiz tab, notebook entry/count. Added chapter picker and all four tabs, home cards, persistent notebook badge. Wrong answer persisted and was removed on correct review in the browser.

Task 3: complete. Independent content task added exactly 14 L6 and 16 L7 questions after observing missing-bank test failures. Content tests 3/3, full unit suite 22/22. Existing banks (including arch-8) unchanged in content/order. Calculator numeric cases independently checked.

Original homework task: seven PNGs extracted by retaining printed text and original diagram image XObjects, excluding separate raster handwriting layers. Inspected original PDFs and clean rendered pages; no redraw of problem data. Browser checks passed for image dimensions/source links, CSV hidden initially, editable process table/reset, and paged tutor startup. Assets and source manifest stay in the repo; PDFs and temporary download URLs stay outside it.

Additional exam regression: existing default revealed answers immediately despite setup promising answers after submission. Added a failing browser test (3 feedback elements visible), changed default instant feedback to false, preserving an explicit saved preference.

User-added UI refinement: consulted [Anthropic frontend-design](https://github.com/anthropics/skills/tree/main/skills/frontend-design) and searched available design plugins. Figma is available but not connected; no external design account is required for these changes. Workbench now pairs the printed handout with one task's controls, uses quiet topic tabs and one primary action, and hides empty results. Paging page selection synchronizes the image, address/reference editor, algorithm selector, and action. Reset affects only the active Paging task. Both new behavior tests failed before implementation and passed afterward.

Final independent review (review_quiz_homework): no Critical/Important/Minor findings in quiz/settings/content/source integration. Reviewer independently checked source hiding, explicit instant-feedback preference, 100 shuffle mappings, and existing bank preservation. Later UI refinement was excluded from that review and was verified separately through targeted browser tests and screenshot inspection. External Drive permissions and unrelated preexisting legacy/storage behavior were outside the code review; authenticated source reads/downloads were verified during implementation.

Final verification: npm test 22/22; npm run test:browser 13/13 with the locked Playwright package and installed Edge. node --check homework-questions.js passed. git diff --check with cr-at-eol passed (the existing HTML uses CRLF). Inspected desktop 1440px and phone 390px, light/dark, original CPU source and editable table, and both Paging tasks. Phone document width is exactly 390px; no page overflow. Six existing banks still deep-equal the original commit.

Delivery: feature branch and PR; main remains unchanged. Local preview screenshots are outside the repo in ComArc-work/screenshots.

Delivered: https://github.com/KONG210/ComArc/pull/1 (open, not merged).
