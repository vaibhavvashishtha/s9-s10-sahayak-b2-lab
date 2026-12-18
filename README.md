# s9-ai-ux-lab

> **Batch 2:** this lab lives in the combined repo `s9-s10-sahayak-b2-lab` (Part A = `origin/s9/...`, Part B = `origin/s10/...`). Start with `LAB-B2.md`.

Session 9 lab for the AI-Native Full-Stack Engineering course: **AI-Enabled User Experience** (Studio S5).
Sahayak, a citizen assistant for State Pension Services (a fictional agency): stream answers, show a source for every
answer, let residents report a problem, and pass the accessibility checklist before release. Capstone seed 2.

- Learner guide: [LAB-S9.md](LAB-S9.md)
- Case: [docs/s9/case.md](docs/s9/case.md)
- Release checklist: [docs/s9/a11y-checklist.md](docs/s9/a11y-checklist.md)

| Command | What it does |
| --- | --- |
| `npm run dev` / `npm run dev:3g` | API on :3090 and the app on http://localhost:5173 (add `?sr=1` for the screen-reader log) |
| `npm run a11y` | The release gate: contrast, axe-core checks, keyboard and announcement tests, manual rows |
| `npm run latency` | Perceived wait before and after streaming, on the 3G profile |
| `npm run check` | Unit tests and the type check |
| `npm run task -- T-901` / `npm run scope` | Set the current task card / check the change stays inside it |

Branches: `main` (the prototype), `origin/s9/demo-0-start`, `origin/s9/demo-1-streaming`, `origin/s9/demo-2-live-region` (learners start
here), `origin/s9/sample-ai-draft`, `origin/s9/solution` (tag `capstone-seed-s9`).
In a fresh clone they exist only under `origin/`, so type the prefix: `git switch -c mine origin/s9/solution`.

No API keys and no network: the model is scripted, and the 3G profile is simulated on the server.
