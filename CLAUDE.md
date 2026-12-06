# CLAUDE.md

Lab repo for "AI-Enabled User Experience" (Studio S5): Sahayak, the State Pension Services citizen assistant.
Node 22, TypeScript run with `tsx`, Fastify (`src/server`), React with Vite (`src/web`), zod (`src/shared/contract.ts`),
vitest with Testing Library, jsdom and axe-core. The model is scripted (`src/server/model/scripted.ts`): no API key,
no network. `PROFILE=3g` slows it to the rural 3G profile.

- Work on one task card at a time. Run `npm run task -- <id>` first; change only the files in its `scope:`.
- The contract in `src/shared/contract.ts` is agreed: don't change it. Sources come before tokens in the stream.
- Accessibility first: semantic HTML (label, fieldset and legend, button, section with a heading), ARIA only where
  HTML has nothing. No tooltips or hover-only content. Colours come from `src/web/tokens.ts`, never hard-coded.
- A streamed answer must never be a live region. Announce it through the status region, once per sentence.
- Keep the page light for old phones on 3G: no UI library, no markdown library, no web fonts.
- Never store or log what a resident typed without `redact()`; log ids, reasons and counts only.
- Never edit `tests/a11y/`, `scripts/a11y.ts`, `scripts/contrast.ts`, `scripts/latency.ts` or `data/faq/` to make
  a check pass. Never write evidence into `docs/s9/a11y-checklist.md` that a person didn't see.
- Before you finish: `npm run check`, `npm run scope`, and `npm run a11y` for the row the card names.
- Imports use `.js` suffixes, also from `.tsx` files. Component tests start with `// @vitest-environment jsdom`.
