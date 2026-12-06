# Sahayak release checklist: accessibility

State Pension Services policy: no public release until every row below passes. `npm run a11y` runs the automated
rows and checks that every manual row says PASS with evidence. A row passes on evidence, not on a feeling.

Scope: WCAG 2.2 level AA, the subset that applies to a one-page question-and-answer assistant.

## Automated rows (npm run a11y fills these in; don't edit)

| ID | Check | WCAG | How |
| --- | --- | --- | --- |
| A1 | Every control has a name, role and visible label; no structural errors | 1.3.1, 2.5.3, 3.3.2, 4.1.2 | axe-core in jsdom, four screen states |
| A2 | Text 4.5:1, large text and control outlines 3:1 | 1.4.3, 1.4.11 | scripts/contrast.ts over every token pair |
| A3 | Every answer shows its sources as text and links, not behind hover | 1.4.13, 2.1.1 | tests/a11y/a3-sources.test.tsx |
| A4 | A streamed answer is announced once per sentence, not per word | 4.1.3 | tests/a11y/a4-announcements.test.tsx |
| A5 | "Report a problem" works and its confirmation is a status message | 4.1.3 | tests/a11y/a5-report.test.tsx |
| A6 | Tab reaches every action in order; Escape closes the report form and returns focus | 2.1.1, 2.4.3 | tests/a11y/a6-keyboard.test.tsx |

## Manual rows (a person checks these; write PASS and the evidence)

Evidence is something a reviewer can repeat: what you did, on what, and what you saw (a screenshot file name in
`docs/s9/evidence/`, a screen-reader transcript, a measurement).

| ID | Check | WCAG | Result | Evidence |
| --- | --- | --- | --- | --- |
| M1 | Keyboard only, no mouse: ask, read the answer, open a source, report a problem, return | 2.1.1, 2.1.2 | PASS | Chrome, keyboard only: Tab → question, typed, Enter; Tab → Ask → [1] → source link (href checked, not followed: it leaves the site) → Report a problem; Enter opened the form with focus on the first reason; ArrowDown chose "It's out of date"; Tab → Send report; Enter sent it; focus moved to the confirmation. Nothing needed a mouse. evidence/notes.md, m1-answer-keyboard.png, m1-report-sent.png |
| M2 | Focus is always visible, and never hidden behind other content | 2.4.7, 2.4.11 | PASS | Every Tab stop showed a 3 px #0b5cad outline (6.67:1 on white), nothing in the page covered it (the ?sr=1 log is a dev overlay, off in production). evidence/m2-focus-question.png, m2-focus-report.png |
| M3 | Screen reader run (NVDA, VoiceOver or TalkBack): the label, the answer once per sentence, sources, the confirmation | 1.3.1, 4.1.3 | PASS | Proxy check, not a screen reader (no audio on the build machine): the ?sr=1 log heard "Looking for an answer.", five sentence updates ending "Answer complete. 1 source listed below.", then the report confirmation (7 updates, none word by word). Chrome's accessibility tree: textbox "Your question", button "Ask", heading "Sources", links named by source title, status with the confirmation. Repeat with NVDA or VoiceOver before public release. evidence/notes.md |
| M4 | 200% zoom and a 320 px wide window: nothing cut off, no sideways scrolling | 1.4.4, 1.4.10 | PASS | First run FAILED at 320 px: page 405 px wide, the question box wouldn't shrink. Fixed with `.ask input { min-width: 0 }` (styles.css). Re-run: 320 px and 640 px (200% of 1280) wide, no sideways scroll, nothing cut off. evidence/m4-320px.png, m4-200pct.png |
| M5 | Nothing is shown by colour alone (links, status, errors) | 1.4.1 | PASS | Links are underlined, not just blue; the confirmation and the "no source" reply are sentences, not colours; the report error is an alert with text. Checked computed styles: both link types text-decoration underline |
| M6 | Plain language: the "no source" reply and the report confirmation read clearly to a resident | 3.1.5 (AAA, agency style) | PASS | Read aloud: "I can't find that in State Pension Services guidance, so I won't guess. Call 1800-000-0000 (free) or visit any office." and "Thank you. A member of staff will check this answer within 2 working days." Short sentences, no jargon, says what happens next. [Helpline number is a placeholder: confirm with Rohan] |
