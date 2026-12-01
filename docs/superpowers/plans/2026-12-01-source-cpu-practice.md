# Two screenshot CPU exercises

User asks to add the two supplied CPU screenshots as playable questions. Preserve the new dataset exactly: P1 (5,2), P2 (1,1), P3 (3,4), P4 (4,2), P5 (1,3), all arrival 0, time unit milliseconds. Priority uses lower number first, stable original order for ties; SJF is non-preemptive and also stable for ties. Ask turnaround of P4. Independently calculated results: Priority 10 ms; SJF 9 ms.

Use a third calculator mode, `โจทย์จากรูป`, containing a focused two-question exercise. Learners choose a question, enter a numeric answer, check it, and optionally open a three-step worked solution. Keep answers hidden before checking/reveal and crop the answer fields out of the original screenshot display and zoom. Explain the supplied values, tie rules, ordering/Gantt chart, completion and turnaround; point at the supplied source, not the older HW2 image. Existing homework/random modes remain available.

- [x] Write failing unit/browser tests for exact data/units, grading, hidden answers, both questions, navigation and phone zoom.
- [x] Add original assets and `source-cpu-practice.js`, pure question/solution/check APIs plus accessible exercise UI.
- [x] Integrate the third mode in `calculator-practice.js`, scripts/cache versions and responsive CSS.
- [x] Run unit/browser verification and inspect desktop/phone screenshots; independent review found no actionable issues.
- [ ] Merge and publish under the continuing user authorization; verify both exercises on the live site.

Verification: 66 unit tests and 30 browser tests; two new browser cases exercise wrong/correct answers, score, both questions, three solution steps, cropped keyboard zoom, mode restoration and phone overflow. The direct entry link uses `?exercise=source-cpu#hwcalc`.
