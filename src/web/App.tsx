import { AnswerPanel } from './AnswerPanel.js';
import type { AnswerClient } from './api.js';
import { AskForm } from './AskForm.js';
import { useAnswer } from './useAnswer.js';

export function App({ client }: { client: AnswerClient }) {
  const { state, ask } = useAnswer(client);
  return (
    <main className="app">
      <header>
        <h1>Sahayak</h1>
        <p>Answers about your State Pension Services pension, from published guidance.</p>
      </header>
      <AskForm onAsk={ask} busy={state.status === 'waiting' || state.status === 'streaming'} />
      <AnswerPanel state={state} client={client} />
    </main>
  );
}
