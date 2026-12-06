# Case: "The Assistant That Kept Residents Waiting"

**Studio S5 · AI-Enabled User Experience.** Capstone seed 2.

## The note (Monday, 9:15)

> From: Rohan Kulkarni, Product Owner, Sahayak (State Pension Services)
> To: Meera (Engineering Lead)
>
> Sahayak goes live in three weeks. We expect about 5,000 questions a day at launch, many from pensioners on old
> phones and 3G in rural districts, some using screen readers. The prototype failed our accessibility check
> (contrast and screen-reader labels), and policy says no public release until it passes. In the pilot, residents
> gave up before answers appeared. And every answer Sahayak gives is the agency speaking: people need to see where it
> comes from, and to be able to tell us when it's wrong.

Pensions are paid through Priya's bank, which is why Rohan's note came to Meera's team.

## The situation (official)

A public-sector agency is rolling out a citizen-facing assistant expected to handle around 5,000 queries a day at
launch. It must serve residents using screen readers, older devices and connections as slow as 3G in rural areas.
Every answer must show its source, because the assistant makes representations to the public on the agency's behalf.

| 100% | 1 | ~5k |
| --- | --- | --- |
| of users the interface must serve, regardless of device or ability | accessibility checklist gating release | citizen queries expected daily at launch |

## The complication (official)

An earlier prototype, tested with forty residents over two weeks, displayed answers only after the full response
completed: six to eight seconds of silence on slower connections. It showed no source and gave users no path to flag
a wrong answer. It failed a basic accessibility pass on colour contrast and screen-reader labelling. Agency policy
requires passing that check before any public release.

## What "done" means (official expected outcome)

- An interface that passes the accessibility checklist the prototype failed.
- A citation for every answer, with streaming cutting perceived wait from 6–8 s to roughly 2–3 s.
- Latency measured before and after, documented rather than assumed.
- A capstone-ready seed with accessibility and citation evidence.

Checkpoint: **passes the accessibility checklist** (`npm run a11y` ends with `✓ ACCESSIBILITY GATE PASSED`).
