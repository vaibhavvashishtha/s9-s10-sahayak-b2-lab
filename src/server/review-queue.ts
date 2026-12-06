// Reports from residents ("Report a problem") wait here for State Pension Services staff to check the answer.
// In memory for the lab; the real queue is the agency's case system.
// Residents type pension order numbers, phone numbers and emails into questions. Staff need the question to judge
// the answer, but not those identifiers, so the question is redacted before it is stored.
import type { ReportReason, ReviewItem } from '../shared/contract.js';
import type { LoggedAnswer } from './answer-log.js';

export class ReviewQueue {
  private items: ReviewItem[] = [];
  private next = 1;

  add(answer: LoggedAnswer, reason: ReportReason, now = new Date()): ReviewItem {
    const item: ReviewItem = {
      id: `rev-${String(this.next++).padStart(4, '0')}`,
      answerId: answer.answerId,
      question: redact(answer.question),
      answer: answer.text,
      sourceIds: answer.sourceIds,
      reason,
      reportedAt: now.toISOString(),
      status: 'waiting',
    };
    this.items.push(item);
    return item;
  }

  list(): ReviewItem[] {
    return [...this.items];
  }
}

// Removes identifiers: any run of 4 or more digits (spaces and dashes allowed inside), and email addresses.
export function redact(text: string): string {
  return text
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[email removed]')
    .replace(/\d(?:[\s-]?\d){3,}/g, '[number removed]');
}
