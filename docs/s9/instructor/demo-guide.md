# Session 9 demo guide (instructor): Priya on streaming and latency

Scope: streaming and latency only. Sources, reporting and the checklist are the learners' lab.
Branches: `origin/s9/demo-0-start` (the prototype) → `origin/s9/demo-1-streaming` → `origin/s9/demo-2-live-region`.
Two terminals: A runs the app, B runs commands. Browser at http://localhost:5173/?sr=1.

Before class: close the AWS Access Details tab before you share your screen.

## Move 1 · Measure the prototype (3 min)

```bash
git switch -f -C live-s9 origin/s9/demo-0-start
npm run latency
```

Expect (3G profile) every "Before" value between 6.9 s and 7.5 s, and the last lines:

```
Median wait before anything readable: 7.0 s (wait-then-display).
Streaming: GET /api/ask/stream is not implemented yet.
```

Then terminal A: `npm run dev:3g`, ask *When is my pension paid?* and count the silence out loud.
Say: "Seven seconds of nothing. That's the pilot."

## Move 2 · Stream it over Server-Sent Events (5 min)

```bash
npm run task -- T-951
claude
```

```
Read tasks/T-951.md, src/shared/contract.ts and src/server/model/port.ts. Add GET /api/ask/stream as Server-Sent
Events (sources first, then tokens, then done; stop if the client goes away) and switch httpClient.ask to read it
with fetch and a stream reader. Write tests/s9/stream-route.test.ts first. Run npm run check and npm run scope.
```

Fallback: `git switch -f -C live-s9 origin/s9/demo-1-streaming`.

## Move 3 · Measure again (2 min)

```bash
npm run latency
```

Expect:

```
Median perceived wait (first readable sentence): 7.0 s → 2.8 s, 60% less.
Median time to the last word: 7.0 s → 7.0 s (streaming doesn't make the answer faster; it makes the wait shorter).
```

Say: "Same model, same seven seconds to the last word. The wait we feel fell by 60%. And the source arrives at 0.5 s."

## Move 4 · The screen-reader view (3 min)

Restart terminal A (`npm run dev:3g`), reload http://localhost:5173/?sr=1, ask again. The log at the bottom right
fills with single words: "Pensions", "are", "paid"… Then:

```bash
npm run a11y -- --quiet
```

Find A4: `69 announcements for 4 sentences. First few: "If", "your", "pension", "has"`.
Say: "The prototype's live region was fine when the answer arrived in one piece. Streaming broke it."

## Move 5 · Announce per sentence (5 min)

```bash
npm run task -- T-952
```

```
Read tasks/T-952.md and src/web/dev/announcer-log.ts. Take the live region off the visible answer, mark it
aria-busy while streaming, and add an Announcer: a visually hidden role=status region outside it that gets each
finished sentence, then "Answer complete. N sources listed below." Test the sentence splitting first.
```

Fallback: `git switch -f -C live-s9 origin/s9/demo-2-live-region`. Reload with `?sr=1`: one line per sentence, then "Answer complete".
`npm run a11y -- --quiet` now shows `Automated rows: 1/6 pass`: A4 is the one.

Bridge: "Streaming and announcements are done. Sources, reporting and the rest of the checklist are yours."
