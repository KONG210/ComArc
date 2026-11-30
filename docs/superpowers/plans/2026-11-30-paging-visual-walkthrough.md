# Paging walkthrough for a first-time learner

User request: explain Paging more thoroughly and point directly at the original figure to show where every number comes from, so a learner with no background can follow. Continue the authorized merge/deploy workflow after verification.

Keep the current question picker and one-step-at-a-time teaching. Preserve calculated answers and random practice. Add focused SVG overlays over the original question images, not regenerated or altered source artwork. Each step identifies source values, explains the rule, substitutes values with units, and distinguishes derived values from numbers printed in the figure. The figure's 8196 → page2/frame6 → 24580 example must be clearly distinguished from questions using 1000 and 30000.

- [x] Write failing browser tests for highlighted source regions, glossary, zoom, correct table row/present bit and dynamic custom addresses.
- [x] Build isolated explanatory renderer `paging-walkthrough.js` with focused original-image crops, accessible callouts, and beginner Thai explanations for all five subquestions; integrate without changing the math or step counts.
- [x] Add diagram enlargement with keyboard dismissal and phone scrolling, and highlight the active reference/frame in page-replacement diagrams.
- [x] Run unit/browser suite, inspect screenshots at desktop/phone sizes, request independent review.
- [ ] Merge/deploy and verify the live site (authorized by the existing user request).

Verification: 33 unit tests pass. Existing 18 browser tests pass; 5 new browser tests pass after correcting two test selectors (23 total). Tests use system Edge. Independent read-only review found no actionable issues. Desktop/mobile previews are in `docs/previews/paging-annotated-*.png`; the phone has no horizontal page overflow. Failed renderer-script loading preserves the original worked calculations and provides a reload message.

Numeric checks: 12 offset bits → 4096 bytes → 4 KB; 3 frame bits → 8 frames → 32768 bytes → 32 KB; 16 VA bits minus12 offset →4 page bits →16 pages →65536 bytes →64 KB. VA1000 uses row0/frame010=2/present1 →9192. VA30000 uses row7/offset1328/present0 →fault, not frame0. State the binary-unit convention and explain that 2 and1024 come from representation/unit rules, not arbitrary table entries.
