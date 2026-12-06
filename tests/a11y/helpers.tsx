// Shared setup for the accessibility gate (npm run a11y). A fake client streams a known answer word by word,
// with a render between words, the way a slow connection delivers it.
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, expect } from 'vitest';
import axe from 'axe-core';
import { App } from '../../src/web/App.js';
import type { AnswerClient } from '../../src/web/api.js';
import type { ReportRequest, Source } from '../../src/shared/contract.js';

afterEach(cleanup);

export const SOURCES: Source[] = [
  { id: 'SPS-PAY-02', title: 'Pension payment dates', section: 'If a payment is late', url: 'https://pensions.example.gov.in/guidance/payments#late', updated: '2026-09-15' },
  { id: 'SPS-HELP-01', title: 'Contact and complaints', section: 'Raising a complaint', url: 'https://pensions.example.gov.in/guidance/contact#complaints', updated: '2026-09-01' },
];
export const ANSWER =
  'If your pension has not arrived three working days after the payment date, first check that your life certificate for this year has been accepted. ' +
  'Most late payments happen because the certificate is missing or the bank account details have changed. ' +
  'You can check both at your bank branch or on the pension portal. ' +
  'If both are in order, raise a complaint and quote your pension payment order number.';
export const SENTENCES = ANSWER.split(/(?<=[.?!])\s/).length;
export const RECEIPT = 'Thank you. A member of staff will check this answer within 2 working days.';

export function fakeClient() {
  const reports: ReportRequest[] = [];
  const client: AnswerClient = {
    async ask(_q, onEvent) {
      for (const source of SOURCES) onEvent({ type: 'source', answerId: 'ans-0042', source });
      const words = ANSWER.split(' ');
      for (let i = 0; i < words.length; i++) {
        await new Promise((r) => setTimeout(r, 0));
        onEvent({ type: 'token', text: i < words.length - 1 ? `${words[i]} ` : words[i]! });
      }
      onEvent({ type: 'done', answerId: 'ans-0042' });
    },
    async report(req) {
      reports.push(req);
      return { reviewId: 'rev-0001', message: RECEIPT };
    },
  };
  return { client, reports };
}

export function setup() {
  const fake = fakeClient();
  const user = userEvent.setup();
  const view = render(<App client={fake.client} />);
  return { ...fake, user, view };
}

export async function askAndWait(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByRole('textbox'), 'My pension has not come this month{Enter}');
  await waitFor(() => expect(document.body.textContent).toContain('payment order number.'), { timeout: 4000 });
  await new Promise((r) => setTimeout(r, 20));
}

// axe-core in jsdom: names, roles, labels, structure. Colour contrast needs a real renderer, so it is checked from
// the design tokens instead (scripts/contrast.ts).
export async function axeViolations(root: Element = document.body): Promise<string[]> {
  const res = await axe.run(root, {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] },
    rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
  });
  return res.violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${v.help} → ${n.html.slice(0, 120)}`));
}

export function controlsWithoutVisibleLabel(): string[] {
  return [...document.querySelectorAll('input:not([type=hidden]):not([type=radio]):not([type=checkbox]), textarea, select')]
    .filter((el) => (el as HTMLInputElement).labels?.length === 0)
    .map((el) => el.outerHTML.slice(0, 120));
}
