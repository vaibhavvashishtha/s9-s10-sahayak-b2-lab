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
| M1 | Keyboard only, no mouse: ask, read the answer, open a source, report a problem, return | 2.1.1, 2.1.2 | | |
| M2 | Focus is always visible, and never hidden behind other content | 2.4.7, 2.4.11 | | |
| M3 | Screen reader run (NVDA, VoiceOver or TalkBack): the label, the answer once per sentence, sources, the confirmation | 1.3.1, 4.1.3 | | |
| M4 | 200% zoom and a 320 px wide window: nothing cut off, no sideways scrolling | 1.4.4, 1.4.10 | | |
| M5 | Nothing is shown by colour alone (links, status, errors) | 1.4.1 | | |
| M6 | Plain language: the "no source" reply and the report confirmation read clearly to a resident | 3.1.5 (AAA, agency style) | | |
