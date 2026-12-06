# Perceived latency: measured, not assumed

From `npm run latency -- --write` on 2026-12-05. Each question is sent once to the prototype route and once to the stream, at the same time.

Profile: 3g (first byte 500 ms, model first word 900 ms, 60 ms a word)

| Question | Before: first sentence | After: first source | After: first sentence | After: complete |
| --- | --- | --- | --- | --- |
| When is my pension paid each month? | 6.9 s | 0.5 s | 2.8 s | 6.9 s |
| My pension has not come this month | 7.0 s | 0.5 s | 2.9 s | 7.0 s |
| How do I submit my life certificate? | 7.5 s | 0.5 s | 2.6 s | 7.5 s |
| How do I change my bank account for pension? | 7.2 s | 0.5 s | 2.9 s | 7.2 s |
| Will my pension increase with dearness relief? | 7.0 s | 0.5 s | 2.6 s | 7.0 s |

Median perceived wait (first readable sentence): 7.0 s → 2.8 s, 60% less.
Median time to the last word: 7.0 s → 7.0 s (streaming doesn't make the answer faster; it makes the wait shorter).

## What this shows and what it doesn't

**What it proves.** On the same simulated 3G profile, with the same model speed, the first readable sentence
arrives in a median 2.8 s instead of 7.0 s: 60% less waiting before a resident can read anything, inside the 2–3 s
the brief asks for. The source is on screen at 0.5 s, before any words.

**What it doesn't prove.** The answer isn't faster: the last word still arrives at 7.0 s. The profile is simulated
on the server (a fixed first byte and word rate), the model is scripted, and there are five questions, so these are
not field numbers. Before launch: repeat on two or three real low-end phones on a real 3G connection, and log time to
first sentence in production (no question text) to confirm it holds at 5,000 questions a day.
