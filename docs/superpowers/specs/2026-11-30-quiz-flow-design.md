# ComArc quiz flow

Implement the user's approval of review priorities 1–3: fix mock exams, expose chapter quizzes and the wrong-answer notebook, and cover L6–L7.

Keep the static HTML/JavaScript architecture and existing calculator behavior. Exam scopes must come from the active ComArc chapters, including when browser settings still name removed subjects. Unknown subjects and chapters must not enter an exam. Link quizzes from every chapter and link exams and wrong answers from the home page. Keep existing quiz indices stable so saved wrong answers retain their meaning.

Add 30 multiple-choice questions with explanations for every option, derived only from the repository's L6/L7 detailed summaries and quick recaps. State disk movement and unit assumptions in calculation questions. Do not claim access to the original lecture slides.

Approach: repair the existing flow in place, with browser regression tests. A framework rewrite or whole-project cleanup would expand this repair without helping these acceptance criteria. Backup/import, flashcard changes, and removing unrelated legacy modules remain separate work.

Acceptance: a fresh or stale-config browser can start and submit an OS exam; each of seven chapters has a usable quiz; a wrong answer can be reviewed and removed by answering correctly; L6/L7 include 30 explained questions; desktop and mobile pages remain usable. Deliver a branch and reviewable PR; do not merge or deploy.

User update: replace the calculator's abstract CSV-first presentation with the real homework question images where available. Original HW2–HW5 PDFs were subsequently found through the connected Drive folder. Show question-only crops or a faithful, clearly labeled reconstruction; keep answers hidden until requested. Preserve editable inputs and the existing step-by-step tutors. Source links must be normal Drive links, never temporary authenticated download URLs.

Second UI update: user explicitly rejected the cluttered Paging split form with two empty output boxes and requested design skill/plugin research. Found and read Anthropic's official frontend-design skill, verified its official repository and directory presence; plugin search found Figma available to connect. Use the design guidance directly in this repo.

Design tokens: paper #ffffff, canvas #f5f7fa, text #1c2d45, secondary #637188, line #dce3ec, action #2463eb. Keep IBM Plex Sans Thai as the reading/interface family and JetBrains Mono only for actual numeric/code content. Body and primary labels should be 16px/14px minimum. Preserve dark theme equivalents.

Layout: an actual homework sheet with a quiet, compact control area. Desktop left-align the source sheet beside one active task's controls; on mobile stack them. Source questions, parameters and action must refer to the same task. Paging Address and Replacement are separate tasks, selected through one clear question switcher. Initial state has no empty output panels. A single primary action opens the existing paged tutoring flow; returning to setup restores the active task. Keep secondary theory and data editing collapsed. Avoid repeated metadata, giant hero treatment, decorative status dots, and stacked card borders. This prioritizes the actual handout over a generic dashboard treatment.

Wireframe:

```text
Homework practice                   Homework | Random practice
CPU Scheduling / Paging / FAT-inode / Disk / Free space
Paging                              HW3
[Address translation] [Page replacement]
[original question sheet         ] [active task / method]
[caption / enlarge / text / PDF  ] [edit data (collapsed)]
                                   [start guided practice]
                                   [theory (collapsed)]
```

Validation adds real browser cases for synchronized page/task selection, hidden unused controls/results, image zoom/escape, paging address and replacement tutor launch, return to setup, random mode, and phone layout.
