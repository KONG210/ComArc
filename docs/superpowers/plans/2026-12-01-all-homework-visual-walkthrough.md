# All homework visual walkthroughs Implementation Plan

> **For agentic workers:** Use the existing parallel domain workflow; each domain owns new renderers and tests, and the coordinator integrates and reviews the result.

**Goal:** Extend the demonstrated Paging teaching format to every other HW2–HW5 task, with original-image pointers, beginner Thai explanations, and one worked step at a time.

**Architecture:** Keep the existing calculators and step counts. Add pure UMD explanatory renderers for CPU, storage, and I/O; share original-image SVG/annotation markup. Tutor integration replaces worked bodies while retaining answer checking, trace calculations, source question selection, and fallback lessons.

**Tech Stack:** Existing HTML/CSS/JavaScript, Node test runner, Playwright with system Edge. No new dependencies.

**Spec:** User explicitly requests the same shipped Paging approach for the remaining questions. The existing original figures and numeric conventions are documented in `docs/homework-coverage.md`.

## Global constraints

- Point at actual pixels of original PNGs, never claim a derived/custom value is printed in a source figure.
- Explain the necessary words, the reason for each operation, values substituted, and units.
- Cover CPU FCFS/SJF/Priority/RR; replacement FIFO/LRU/Second Chance/NRU; blocks/FAT/inode; disk FCFS/SSTF/LOOK; grouped list/bitmap.
- State assumptions absent from the source (NRU resets/reads/ties, LOOK direction, grouped list, inherited inode geometry).
- Preserve the current homework task picker, random-practice gating, calculations, and keyboard/mobile behavior.

## Review focus

Edited values and process identifiers must be escaped and explicitly marked as current input. CPU RR completion uses the final slice. An initial disk request at the head position costs zero movement. Inode excludes the double/triple levels shown in the example. Bitmap/list rounding must reserve a whole metadata block when partly full.

## Tasks

- [x] Write renderer and browser regression tests; observe expected failures.
- [x] Create `walkthrough-figures.js` with escaped shared SVG/numbered-pointer markup and reusable lesson structure.
- [x] Create `cpu-walkthrough.js` plus domain tests: original burst/priority/arrival/quantum and dynamic timelines, per-process completion/turnaround/waiting and averages.
- [x] Create `storage-walkthrough.js` plus domain tests: source values, binary-unit/bit-byte derivations, scoped FAT/inode/list/bitmap walkthroughs.
- [x] Create `io-walkthrough.js` plus domain tests: disk source sequence/start and trace route; replacement sequence/frame source, per-reference state/rules and totals.
- [x] Integrate renderers in `calculator-tutor.js`/`index.html`; extend zoom labeling/CSS and preserve calculation fallbacks.
- [x] Run full unit/browser verification, inspect desktop/phone screenshots, and request independent review of source mapping and integration.
- [ ] Commit/push/merge and publish using the user's continuing authorization; verify the deployed site.

Evidence: original images inspected directly; desktop and 390px phone screenshots for CPU, replacement, FAT, inode, disk, list and bitmap; no horizontal document overflow. All renderer/source bounds and arithmetic tests pass. Independent review found no remaining actionable issue after correcting frame-table cell layout and moving the disk route to full width. Large custom RR timelines are bounded; all pages are still prepared upfront (see coverage document).
