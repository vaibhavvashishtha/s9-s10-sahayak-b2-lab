# What the pilot found (forty residents, two weeks)

From the pilot team's notes, in residents' words where we have them.

| # | Finding | What residents said or did | Where it lives in the code |
| --- | --- | --- | --- |
| P1 | Six to eight seconds of nothing on 3G | "I thought it had hung, so I pressed back." Residents left before answers appeared | `POST /api/ask` waits for the whole answer (`src/server/routes.ts`) |
| P2 | No source | "Is this from the department or from the internet?" | The client drops `sources` (`src/web/AnswerPanel.tsx`) |
| P3 | No way to say an answer is wrong | Residents who doubted an answer phoned the helpline instead | Nothing in the interface |
| P4 | Grey hint text, pale blue button | Failed contrast: hints 2.8:1, button label 2.6:1 | `src/web/tokens.ts` |
| P5 | Unlabelled question box, icon-only button | Screen reader said "edit text, blank" and "button" | `src/web/AskForm.tsx` |

The pilot never tested with a screen reader while an answer was being written, because answers arrived in one
piece. Streaming changes that (see the Session 9 demo).
