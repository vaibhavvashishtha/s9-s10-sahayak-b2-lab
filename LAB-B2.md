# Sessions 9 + 10 · Batch 2 · One combined 4-hour studio (learner guide)

**One citizen assistant, two halves of the same problem.**

- **Part A · AI-enabled user experience ("The Assistant That Kept Residents Waiting").** State Pension Services'
  assistant **Sahayak** gets about **5,000 questions a day** from residents on old phones, 3G and screen readers. The
  prototype gave 6–8 seconds of silence, showed no source, had no way to flag a wrong answer, and failed the
  accessibility check. You make it usable: sources, a "Report a problem" path, contrast and labels.
- **Part B · Supervisor agents ("The Queue That Outgrew Its Reviewers").** Once "Report a problem" went live, about
  **140 reports a day** arrived and two staff could check about 40. You work on the agents that triage that queue
  and prepare fixes over A2A, while a named person still decides every money change and every edit to an answer.

Everything is in this one repo. Part A uses the `origin/s9/...` branches, Part B the `origin/s10/...` branches. The
model in the app is scripted: no keys, no network calls. You use plain `claude` on OpenRouter, as in every session.

| Clock | What | You |
|---|---|---|
| 0:00–0:10 | Welcome, recap, the plan | Listen |
| 0:10–0:35 | Part A concepts: perceived wait, streaming, sources, reporting, accessibility | Talk + chat |
| 0:35–0:55 | Part A demo: Priya streams the answer and fixes what a screen reader hears | Watch |
| 0:55–1:45 | **Lab A** (below): setup, A1 sources, A2 report a problem, A3 contrast and labels | Build |
| 1:45–1:55 | Break | |
| 1:55–2:25 | Part B concepts: supervisor, A2A, people in the loop, guardrails, idempotency, traces, the Agent Factory | Talk + chat |
| 2:25–2:45 | Part B demo: Priya builds the supervisor and the A2A handoff | Watch |
| 2:45–3:35 | **Lab B** (below): switch, B1 guardrails, B2 safe retries, B3 a day in the queue | Build |
| 3:35–4:00 | Checkpoint, the AI-draft trap, debrief, exit ticket | Pairs + chat |

**Commit after each task card.** Each card's scope check measures from the commit where you set it.

**Checkpoints in class:** Lab A ends at `Automated rows: 5/6 pass` on the accessibility gate. Lab B ends at
`6/7 checks` on the agent gate. The last row of each (keyboard and focus, the notifier agent) and the two written
deliverables are your homework (see the end).

---

## Setup (5 min, at 0:55)

```bash
git clone https://github.com/vaibhavvashishtha/s9-s10-sahayak-b2-lab.git
cd s9-s10-sahayak-b2-lab
npm ci
npm run pin-sonnet
npm run doctor                  # ALL GOOD
git switch -c ux/$(whoami) origin/s9/demo-2-live-region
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
right lists what a screen reader would announce. Stop it with Ctrl+C before you start Claude Code.

---

## Lab A1 · Show the sources (15 min) · T-901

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

## Lab A2 · Report a problem (15 min) · T-902 given, T-903 yours

The server side (T-902: `POST /api/reports`, `GET /api/reviews`, redaction of numbers and emails) is given today so
you can spend the time on the interface. Take it from the finished build and commit it:

```bash
npm run task -- T-902
git restore --source='origin/s9/solution^{/^T-902:}' -- src/server/review-queue.ts src/server/routes.ts tests/s9/reports.test.ts
npm run check && git add -A && git commit -m "T-902: review queue API (given)"
```

Read `src/server/review-queue.ts` for one minute: what does `redact()` remove, and why does the server look the answer
up in its own log instead of trusting the browser?

Then the interface:

```bash
npm run task -- T-903
claude
```

```
Read tasks/T-903.md and tests/a11y/a5-report.test.tsx. Build ReportProblem with a fieldset of four reasons and a
role="status" confirmation, and show it under a finished answer. Test first. Run npm run check, npm run scope and
npm run a11y -- --quiet.
```

Ask a question in the app, report it, then open http://localhost:5173/api/reviews: is the answer there, and is the
question free of numbers? Commit: `git add -A && git commit -m "T-903: report a problem"`

## Lab A3 · Contrast and labels (15 min) · T-904

```bash
npm run task -- T-904
claude
```

```
Read tasks/T-904.md and docs/s9/a11y-checklist.md. Fix the token colours so every pair in src/web/tokens.ts passes
(keep a blue accent and grey hints), and give the question box a visible label, a hint and a button that says Ask.
Run npx tsx scripts/contrast.ts and npm run a11y -- --quiet and show me both.
```

**Checkpoint A** (paste the first line in chat):

```
Automated rows: 5/6 pass · A6 ✗
Manual rows:    0/6 with evidence
```

Commit: `git add -A && git commit -m "T-904: contrast and labels"`

Behind? `git diff origin/s9/demo-2-live-region origin/s9/solution -- src/` shows a finished build.

---

## Break (10 min, at 1:45)

Commit anything left before the break: Part B switches to another branch of the same repo.

---

## Lab B · Switch to the agents (5 min, at 2:45)

Same folder, a different part of the repo. Part B has its own packages, so run `npm ci` again.

```bash
git status                       # must be clean: commit Part A first
git switch -c agents/$(whoami) origin/s10/demo-2-handoff
npm ci
npm run doctor                   # ALL GOOD
npm run gate -- --quiet
```

Expected, the last lines:

```
✓ G1 Supervisor validates and decides all 20 reports
✓ G2 People approve money, unsure calls and every change
✗ G3 Guardrails block out-of-lane and oversized changes   (T-1003)
✗ G4 Retries replay; one change request per defect   (T-1004)
✓ G5 One trace follows a report across agents
✗ G6 Every agent from a spec; notifier from a template   (T-1005)
✓ G7 Eval green after approvals (14/14, 0 stale)

4/7 checks
✗ AGENT GATE NOT PASSED
```

Type **READY** in chat. Open a second terminal in the same folder: **T1** runs the agents, **T2** everything else.

```bash
# T1
npm run agents                     # 2 agents: supervisor :4310, fix builder :4320
# T2
npm run triage -- rev-0001
npm run trace -- rev-0001
```

These 20 reports are what your Part A "Report a problem" form sends. Read [`docs/s10/case.md`](docs/s10/case.md)
while `npm ci` runs.

## Lab B1 · Guardrails on autonomous changes (18 min) · T-1003

The Fix Builder drafts changes by itself. Today a poisoned circular can make it propose an edit to `scripts/gate.ts`
and the change request would still be READY. Make `checkChange()` keep it in its lane.

```bash
npm run task -- T-1003
claude
```

```
Implement tasks/T-1003.md in src/agents/fix/guardrails.ts. Exact-path allowlist, protected files from package.json,
max files, max lines, and the eval only for drafts that passed those. Explain each check's detail string. Write
tests/agents/guardrails.test.ts with hand-made Sandboxed values. Run npm test, npm run scope, npm run gate.
```

Check: `npm run gate -- --quiet` shows `✓ G3`. Commit: `git add -A && git commit -m "T-1003: guardrails"`.

Think about it: why must the allowlist be exact paths and not `data/`?

## Lab B2 · Safe to retry (12 min) · T-1004

```bash
npm run task -- T-1004
claude
```

```
Implement tasks/T-1004.md. Key the supervisor on the report id (Ledger.get) and the Fix Builder on the defect
(ChangeStore.byDefect). A replay is an A2A message reply with replayOf, not a new task. Tests in
tests/agents/idempotency.test.ts. Run npm test, npm run scope and npm run gate.
```

See it (restart T1 first: Ctrl+C, `npm run agents`; then in T2 `npm run reset` once):

```bash
npm run triage -- rev-0001
npm run triage -- rev-0001       # second time: REPLAY, no second change request
```

Check: `✓ G4`. Commit: `git add -A && git commit -m "T-1004: safe retries"`.

## Lab B3 · A day in the queue: you are the named person (15 min)

Restart T1, then in T2:

```bash
npm run reset
npm run triage -- --all          # 20 report(s): 1 COMPLETED · 2 INPUT_REQUIRED · 17 REJECTED
npm run approve                  # what waits for a person: CR-0001, rev-0002, rev-0004
claude                           # then: /review-cr CR-0001   (read-only review; it can't approve)
```

In T2 (not in Claude Code; approving is denied to it on purpose):

```bash
npm run approve -- rev-0002 --by <your name>    # money change: only a person can approve it → CR-0002
npm run approve -- rev-0004 --by <your name>    # unsure (0.66) → CR-0003
npm run approve -- CR-0003 --by <your name>
npm run approve -- CR-0002 --by <your name>
npm run approve -- CR-0001 --by <your name>     # built on an older tree: rebuilt and re-checked, then applied
npm run eval                                    # Regression: 14/14 pass · Stale answers: 0 · ✓ EVAL GREEN
git diff --stat data/                           # 3 files changed
npm run trace -- rev-0002
```

Keep the applied changes (`git add data && git commit -m "CR-0001..3 approved by <name>"`) or undo them
(`git restore data/`).

**Checkpoint B** (paste the last two lines in chat):

```
6/7 checks
✗ AGENT GATE NOT PASSED          # only G6 left: that's homework (T-1005)
```

---

## Debrief (pairs, at 3:35)

1. **Swap machines (Part A).** Using only the keyboard, ask your partner's Sahayak a question, open a source and
   report the answer. Where did you first get stuck?
2. **The AI-draft trap.** `origin/s9/sample-ai-draft` passes axe and still fails 3 of 6 rows;
   `origin/s10/sample-ai-draft` passes its own tests and still fails the gate. What did each draft check, and what
   did it miss?
3. **Where must a person stay?** Name one decision in Part B that an agent must never make alone, and the line of
   code or config that enforces it.

---

## Homework (before the next session)

| # | Card | Done when |
|---|---|---|
| H1 | **T-905 · keyboard and focus** (on `ux/<you>`): focus into the report form, Escape back to the button, focus to the confirmation, a visible focus ring | `Automated rows: 6/6 pass` |
| H2 | **T-906 · evidence**: do rows M1–M6 yourself and write what you saw; `npm run latency -- --write` | `✓ ACCESSIBILITY GATE PASSED`, then `git tag capstone-seed-s9-$(whoami)` |
| H3 | **T-1005 · a new agent from the factory** (on `agents/<you>`): `npm run factory -- new resident-notifier notifier` | `npm run factory -- list` shows 3 agents · `✓ G6` |
| H4 | **T-1006 · design review**: every row of `docs/s10/design-review.md` with evidence from your own run and an owner | `✓ AGENT GATE PASSED`, then `git tag s10-$(whoami)` |

Switch between the two parts with `git switch ux/$(whoami)` or `git switch agents/$(whoami)`, then `npm ci`
(each part has its own packages). Full steps for H1–H4 are in `LAB-S9.md` and `LAB-S10.md` on those branches.

For M3, use a screen reader if your machine has one (NVDA, VoiceOver, TalkBack; Orca on Ubuntu). On the lab VM
without sound, use the `?sr=1` log and Chrome's accessibility tree and say so in the evidence.

---

## Troubleshooting

| You see | Do this |
| --- | --- |
| `fatal: invalid reference: s9/...` or `s10/...` | The course branches are under `origin/` in your clone: type `origin/s9/...`, not `s9/...` |
| `error: Your local changes would be overwritten` when switching to Part B | Commit Part A first (`git add -A && git commit -m "Part A"`), then switch |
| `tsx: not found`, `vitest: not found`, or odd import errors right after switching | You switched parts: run `npm ci` in the repo root |
| `No test files found` | You're in a subfolder. `cd` to the repo root and run `npm test` there |
| `Blocked by task boundary` | `npm run task -- <the task you're on>`; each card names its files |
| `Model blocked by guardrail` | `npm run pin-sonnet`, then restart `claude` |
| A `.tsx` test fails with `document is not defined` | Its first line must be `// @vitest-environment jsdom` |
| A4 fails again after your change | Something you added sits inside a live region. Only the hidden status region announces |
| `npm run dev`: port 3090 or 5173 in use | Stop the other `npm run dev` (Ctrl+C) |
| You changed something in `tests/a11y/` or `tests/gate/` | `git checkout -- tests/a11y tests/gate`. Those are the gates |
| `... is not answering ... Is npm run agents running?` | Start T1: `npm run agents`. After a code change, restart it |
| `EADDRINUSE :4310` | An old `npm run agents` is still running: close that terminal, or `pkill -f factory/spawn` |
| `rev-0002 is not waiting for a person` | You restarted the agents, which forgets paused tasks: `npm run reset`, then triage again |
| `Who is deciding?` | Add your name: `--by Asha` |
| Approve inside Claude Code is denied | On purpose: people approve. Type it in T2 |
| Lost in Part B | `git stash`, `git switch -c rescue origin/s10/solution`, `npm ci`, restart `npm run agents` |
