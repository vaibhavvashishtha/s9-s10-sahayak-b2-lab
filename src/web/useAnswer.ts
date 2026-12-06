// The answer state machine: idle → waiting → streaming → done (or error). Every event from the client lands here.
import { useCallback, useRef, useState } from 'react';
import type { Source, StreamEvent } from '../shared/contract.js';
import type { AnswerClient } from './api.js';

export interface AnswerState {
  status: 'idle' | 'waiting' | 'streaming' | 'done' | 'error';
  answerId: string | null;
  text: string;
  sources: Source[];
  error: string | null;
}

export const initial: AnswerState = { status: 'idle', answerId: null, text: '', sources: [], error: null };

export function reduce(s: AnswerState, e: StreamEvent): AnswerState {
  switch (e.type) {
    case 'source': return { ...s, answerId: e.answerId, sources: [...s.sources, e.source] };
    case 'token': return { ...s, status: 'streaming', text: s.text + e.text };
    case 'done': return { ...s, status: 'done', answerId: e.answerId };
    case 'error': return { ...s, status: 'error', error: e.message };
  }
}

export function useAnswer(client: AnswerClient) {
  const [state, setState] = useState<AnswerState>(initial);
  const abort = useRef<AbortController | null>(null);
  const ask = useCallback(async (question: string) => {
    abort.current?.abort();
    const ctrl = (abort.current = new AbortController());
    setState({ ...initial, status: 'waiting' });
    try {
      await client.ask(question, (e) => { if (!ctrl.signal.aborted) setState((s) => reduce(s, e)); }, ctrl.signal);
    } catch (err) {
      if (!ctrl.signal.aborted) setState((s) => ({ ...s, status: 'error', error: 'The connection dropped. Please ask again.' }));
    }
  }, [client]);
  return { state, ask };
}
