// Recent answers by id, so a report can say exactly what the resident was shown. In memory and capped: this is the
// lab's stand-in for the agency's audit store. Holds the question as asked; only redacted text leaves this file.
export interface LoggedAnswer {
  answerId: string;
  question: string;
  text: string;
  sourceIds: string[];
  at: string;
}

export class AnswerLog {
  private items = new Map<string, LoggedAnswer>();
  constructor(private max = 500) {}

  add(item: LoggedAnswer) {
    this.items.set(item.answerId, item);
    if (this.items.size > this.max) this.items.delete(this.items.keys().next().value!);
  }

  get(answerId: string): LoggedAnswer | undefined {
    return this.items.get(answerId);
  }
}
