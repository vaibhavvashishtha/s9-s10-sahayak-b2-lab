# Evidence notes: reference run

Headless Chrome for Testing 158 driven by keyboard events only (puppeteer), app from `s9/solution` with `npm run dev`, 6 Dec 2026. Learners: write your own run here; this is the instructor's reference.

```
Tab 1 lands on: {"tag":"input","name":"question","outline":"solid 3px rgb(11, 92, 173)"}
Tab stops after the answer: button:Ask [solid 3px rgb(11, 92, 173)] → a:Source 1: Pension payment dates [solid 3px rgb(11, 92, 173)] → a:Pension payment dates [solid 3px rgb(11, 92, 173)] → button:Report a problem with this answer [solid 3px rgb(11, 92, 173)] → body:SahayakAnswers about your State Pension Services p [none 3px rgb(31, 41, 51)] → input:question [solid 3px rgb(11, 92, 173)] → button:Ask [solid 3px rgb(11, 92, 173)]
Report button focus: {"tag":"button","name":"Report a problem with this answer","outline":"solid 3px rgb(11, 92, 173)"}
After Enter, focus: {"tag":"input","name":"","outline":"solid 3px rgb(11, 92, 173)"}
After Escape, focus: {"tag":"button","name":"Report a problem with this answer","outline":"solid 3px rgb(11, 92, 173)"}
ArrowDown selects reason: out_of_date
Tab to: {"tag":"button","name":"Send report","outline":"solid 3px rgb(11, 92, 173)"}
After sending, focus: {"tag":"p","name":"Thank you. A member of staff will check this answe","outline":"none 3px rgb(29, 107, 48)"} text: Thank you. A member of staff will check this answer within 2 working days.
?sr=1 log:
Screen reader would say (7)
Looking for an answer.
… each month, except March, when they are paid on the first working day of April.
…pears in your account by the afternoon, but some banks show it the next morning.
…e last day falls on a bank holiday, the payment moves to the working day before.
You do not need to do anything each month for the payment to arrive.
…he payments page, so you can plan ahead. Answer complete. 1 source listed below.
Thank you. A member of staff will check this answer within 2 working days.
Review queue: [{"id":"rev-0001","reason":"out_of_date","question":"When is my pension paid?"}]  (question stored redacted; this one had no numbers)
axe-core in Chrome (contrast included): {"v":[],"incomplete":[],"passes":29}
Width 320px: scrollWidth 320, clientWidth 320 → no sideways scroll
Width 640px: scrollWidth 640, clientWidth 640 → no sideways scroll
Links: [1]: underline | Pension payment dates: underline
No-source reply: I can't find that in State Pension Services guidance, so I won't guess. Call 1800-000-0000 (free) or visit any office.```

M4 history: the first run measured the page at 405 px wide in a 320 px window (the question box kept its default width inside the flex row). Fixed in styles.css with `.ask input { min-width: 0 }`, re-run as above.
