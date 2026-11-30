# Complete homework teaching coverage

User correction: audit and fix every HW2–HW5 problem, including all five HW3 Q1 subquestions. Continue the previously authorized merge/deploy workflow after verification.

Root causes: the HW3 picture has five questions but launches only generic VA translation; HW4 source selection does not choose a corresponding FAT/inode lesson; homework currently forces an answer before displaying instruction. Audit confirmed default mathematics is correct under declared conventions.

Design: keep the current uncluttered workbench and source images. Under each source page list its actual subquestions/algorithms. One selected task determines inputs, title and tutorial. Homework defaults to visible worked instruction one step at a time, with Next available after reading; randomized practice keeps answer checking/gating. Add sequential continuation within each homework panel. Preserve explicit binary-unit, NRU, LOOK and free-list assumptions. Add source-style frame diagrams for page replacement.

- [ ] Write failing browser/content tests for five HW3 Q1 lessons, 21 selectable homework tasks, instruction-first navigation, FAT/inode and list/bitmap scopes.
- [ ] Add geometry lessons deriving sizes from diagram bits; reuse verified translation for VA1000/30000.
- [ ] Connect every source subquestion to its own lesson and controls; provide next-question continuation.
- [ ] Add frame diagrams, complete reference-bit instructions and per-round disk selection explanations; pin audited numeric results.
- [ ] Run full unit/browser suite, independent review and visual QA; then PR, merge, deploy and verify live.

Audited references: original question images in assets/homework; source summaries content/os-3.md through os-6.md. CPU/file and replacement/disk/free-space audits were performed independently, read-only. No wrong default engine answers were found. New code must keep randomized exercises and existing question banks intact.

Implementation and checks: first four implementation steps complete. The five HW3 Q1 lessons, question/algorithm menu, scoped file/free-space lessons, frame diagrams and teaching-first navigation are implemented. Added tests first and observed missing-task/missing-geometry/incorrect-scope failures before fixes. An additional regression confirmed and fixed hidden HW4 inputs blocking unrelated questions.

Independent review: one Important finding in the new task selector made the hidden CPU backing textarea visible alongside the table. Added the open-editor regression (RED), kept the backing field hidden (GREEN), and reran the suite. Review verified geometry/source coverage, navigation/Reset and cross-page next task, explicit assumptions, and preserved random-practice answer gating. No other Critical/Important findings.

Final local validation: 27/27 unit tests and 18/18 browser tests passed; syntax/whitespace checks passed. Inspected desktop and 390px phone teaching screens (document width 390px). Source/math coverage is recorded in docs/homework-coverage.md. Deployment remains the final step.
