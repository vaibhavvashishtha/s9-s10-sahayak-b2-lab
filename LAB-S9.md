# Session 9 · AI-enabled user experience (learner guide)

**The case: "The Assistant That Kept Residents Waiting."** State Pension Services launches **Sahayak**, its citizen
assistant, in three weeks: about **5,000 questions a day**, from residents on old phones, 3G and screen readers. The
prototype made people wait 6–8 seconds, showed no source, gave no way to flag a wrong answer, and failed the
agency's accessibility check. Policy: **no public release until that check passes.** This feature is
**capstone seed 2**.

Read first: [`docs/s9/case.md`](docs/s9/case.md), [`docs/s9/prototype-review.md`](docs/s9/prototype-review.md) and
[`docs/s9/a11y-checklist.md`](docs/s9/a11y-checklist.md).

Guided lab 55 min: setup 5 · Part 1 sources 15 · Part 2 report a problem 20 · Part 3 accessibility pass 15.
Independent build 40 min.

**Commit after each task card.** Each card's scope check measures from the commit where you set it.

**Done means:** `npm run a11y` ends with `✓ ACCESSIBILITY GATE PASSED`, and `docs/s9/latency.md` holds your
before-and-after numbers. Checkpoint: passes the accessibility checklist.

---

## Setup (5 min)

You start from the streaming Priya built in the demo (`origin/s9/demo-2-live-region`), not from the prototype on `main`.

```bash
git clone https://github.com/vaibhavvashishtha/s9-s10-sahayak-b2-lab.git
cd s9-s10-sahayak-b2-lab
npm ci
npm run pin-sonnet
npm run doctor                  # ALL GOOD
git switch -c build/$(whoami) origin/s9/demo-2-live-region
npm run a11y -- --quiet
```

New VM? First `git config --global user.name "Your Name"` and `git config --global user.email "you@example.com"`.

Expected, the last lines:

```
Automated rows: 1/6 pass · A1 ✗ · A2 ✗ · A3 ✗ · A5 ✗ · A6 ✗
Manual rows:    0/6 with evidence

✗ ACCESSIBILITY GATE FAILED (release blocked)
```

A4 already passes: that was the demo. Type **READY** in chat.

See it: `npm run dev:3g`, open http://localhost:5173/?sr=1 and ask *When is my pension paid?* The box at the bottom
right lists what a screen reader would announce.

---

## Part 1 · Show the sources (15 min)

```bash
npm run task -- T-901
claude
```

```
Read tasks/T-901.md, src/shared/contract.ts and tests/a11y/a3-sources.test.tsx. Build the CitationPanel and the
numbered markers, wire them into AnswerPanel, and write tests/s9/citation-panel.test.tsx first. Visible text only:
no tooltips. Then run npm run check, npm run scope and npm run a11y -- --quiet, and show me the output.
```

Check it yourself, not just the test:

- [ ] Do the sources appear **before** the first word? (`npm run dev:3g` and watch.)
- [ ] Is the section ("Monthly payment schedule") on screen, not only in the link?

Commit: `git add -A && git commit -m "T-901: sources for every answer"`

## Part 2 · Report a problem (20 min)

Server first (8 min):

```bash
npm run task -- T-902
```

```
Read tasks/T-902.md and src/server/answer-log.ts. Add POST /api/reports and GET /api/reviews, and redact() in
review-queue.ts. Write tests/s9/reports.test.ts first, including a question with a pension order number and an
email. Run npm run check and npm run scope.
```

Commit: `git add -A && git commit -m "T-902: review queue API"`

Then the interface (12 min):

```bash
npm run task -- T-903
```

```
Read tasks/T-903.md and tests/a11y/a5-report.test.tsx. Build ReportProblem with a fieldset of four reasons and a
role="status" confirmation, and show it under a finished answer. Test first. Run npm run check, npm run scope and
npm run a11y -- --quiet.
```

Ask a question in the app, report it, then open http://localhost:5173/api/reviews: is the answer there, and is the
question free of numbers? Commit: `git add -A && git commit -m "T-903: report a problem"`

## Part 3 · Accessibility pass (15 min)

```bash
npm run task -- T-904
```

```
Read tasks/T-904.md and docs/s9/a11y-checklist.md. Fix the token colours so every pair in src/web/tokens.ts passes
(keep a blue accent and grey hints), and give the question box a visible label, a hint and a button that says Ask.
Run npx tsx scripts/contrast.ts and npm run a11y -- --quiet and show me both.
```

Expected after Part 3:

```
Automated rows: 5/6 pass · A6 ✗
Manual rows:    0/6 with evidence
```

Commit: `git add -A && git commit -m "T-904: contrast and labels"`

---

## Independent build (40 min)

1. **T-905 · keyboard and focus.** `npm run task -- T-905`. Focus into the report form, Escape back to the button,
   focus to the confirmation; a visible focus ring. Done when `Automated rows: 6/6 pass`. Commit.
2. **T-906 · evidence.** `npm run task -- T-906`. Unplug the mouse (figuratively): do rows M1–M6 yourself and write
   what you saw. Then `npm run latency -- --write` and say what the numbers prove. Done when:

```
Automated rows: 6/6 pass
Manual rows:    6/6 with evidence

✓ ACCESSIBILITY GATE PASSED
```

3. `npm run check`, commit, and tag your seed: `git tag capstone-seed-s9-$(whoami)`.

For M3, use a screen reader if your machine has one (NVDA, VoiceOver, TalkBack; Orca on Ubuntu). On the lab VM
without sound, use the `?sr=1` log and Chrome's accessibility tree (DevTools › Elements › Accessibility) and say so
in the evidence.

Expected from `npm run latency` (3G profile):

```
Median perceived wait (first readable sentence): 7.0 s → 2.8 s, 60% less.
Median time to the last word: 7.0 s → 7.0 s (streaming doesn't make the answer faster; it makes the wait shorter).
```

**Stretch:** `npm run budget` (100 KB of JavaScript and CSS, gzipped, for old phones on 3G). The reference build is
at about 93 KB: which dependency would you cut first to reach 80 KB, and what would you lose? Then check the app with
reduced motion turned on in your operating system.

Behind? `git diff origin/s9/demo-2-live-region origin/s9/solution -- src/` shows a finished build.

## Evidence check (pairs, in the debrief)

Swap machines. Using only the keyboard, ask your partner's Sahayak a question, open a source and report the answer.
Write down the first place you got stuck, if any.

## Troubleshooting

| You see | Do this |
| --- | --- |
| `Blocked by task boundary` | `npm run task -- <the task you're on>`; each card names its files |
| A test file with `.tsx` fails with `document is not defined` | Its first line must be `// @vitest-environment jsdom` |
| `Found multiple elements with the role "link"` in A3 | The source link's visible text must be exactly the source title; the markers carry "Source 1: …" |
| A4 fails again after your change | Something you added sits inside a live region. Only the hidden status region announces |
| `npm run dev`: port 3090 or 5173 in use | Stop the other `npm run dev` (Ctrl+C), or `PORT=3091 npm run dev` and change the proxy in `vite.config.ts` |
| `npm run latency` says streaming is not implemented | You're on `main`. `git switch build/$(whoami)` |
| You changed something in `tests/a11y/` | `git checkout -- tests/a11y`. Those are the gate |
| `Model blocked by guardrail` | `npm run pin-sonnet`, then restart `claude` |
| `No test files found` | You're in a subfolder. `cd` to the repo root and run `npm test` there; don't run `npx vitest` from `docs/` |
| `tsx: not found` or `vitest: not found` | `npm ci` in the repo root, then try again |
| `fatal: invalid reference: s9/...` | The course branches are under `origin/` in your clone: type `origin/s9/...`, not `s9/...` |
