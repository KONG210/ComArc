# Random practice for the supplied CPU and Paging exercises

User requests repeatable random numeric variants of both CPU questions, then adds three Paging multiple-choice screenshots. Extend the same exercise mode with CPU/Paging categories, original questions, random variants, answer checking and three-step beginner explanations. Existing merge/publish authorization continues.

CPU retains five processes, target P4, arrival 0, ms, stable ties, Priority low first and non-preemptive SJF. Randomize bursts 1–10 and priorities 1–5; show and annotate the current generated table rather than pretending changed numbers occur in the original screenshots. Each round has its own answer and explanation; changing rounds clears old feedback/reveals.

Paging preserves the three original choices/questions and adds random binary-unit variants: 128 MB/8 KB → 27 physical-address bits; 1 GB/8 KB → 131072 frames; process128 MB/8 KB → 16384 pages. Explain byte addressing, 1024-unit conversions, powers of two, and why page size does not change total physical address bits. Grade the selected choice and compute every random answer/choice/explanation from the current snapshot.

- [x] CPU random generation and snapshot-driven renderer/grade tests, then implementation.
- [x] Paging original assets, pure exercise APIs, random MCQ and explanations with tests.
- [x] Integrate CPU/Paging category selection, direct links and fallback behavior in calculator-practice; responsive UI.
- [x] Verify repeated rounds, original reset, switching categories, answer/reveal clearing and all existing exercises; desktop/phone visual QA; independent review found no actionable issues.
- [ ] Merge/publish and verify both categories live.

Verification: 77 unit tests, including 100 CPU and 150 Paging generated snapshots with independent arithmetic, plus 34 browser tests (33 full-suite cases and the added direct-entry/optional-module case; all four new browser cases rerun after reset assertions). Current snapshot data drives every answer and worked step. Random/reset removes stale selection, feedback, solution and current-question completion. Original question and random question views remain visibly distinct.
