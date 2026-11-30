# ComArc quiz flow

Implement the user's approval of review priorities 1–3: fix mock exams, expose chapter quizzes and the wrong-answer notebook, and cover L6–L7.

Keep the static HTML/JavaScript architecture and existing calculator behavior. Exam scopes must come from the active ComArc chapters, including when browser settings still name removed subjects. Unknown subjects and chapters must not enter an exam. Link quizzes from every chapter and link exams and wrong answers from the home page. Keep existing quiz indices stable so saved wrong answers retain their meaning.

Add 30 multiple-choice questions with explanations for every option, derived only from the repository's L6/L7 detailed summaries and quick recaps. State disk movement and unit assumptions in calculation questions. Do not claim access to the original lecture slides.

Approach: repair the existing flow in place, with browser regression tests. A framework rewrite or whole-project cleanup would expand this repair without helping these acceptance criteria. Backup/import, flashcard changes, and removing unrelated legacy modules remain separate work.

Acceptance: a fresh or stale-config browser can start and submit an OS exam; each of seven chapters has a usable quiz; a wrong answer can be reviewed and removed by answering correctly; L6/L7 include 30 explained questions; desktop and mobile pages remain usable. Deliver a branch and reviewable PR; do not merge or deploy.

User update: replace the calculator's abstract CSV-first presentation with the real homework question images where available. Original HW2–HW5 PDFs were subsequently found through the connected Drive folder. Show question-only crops or a faithful, clearly labeled reconstruction; keep answers hidden until requested. Preserve editable inputs and the existing step-by-step tutors. Source links must be normal Drive links, never temporary authenticated download URLs.
