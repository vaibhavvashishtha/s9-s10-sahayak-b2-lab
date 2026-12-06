import { describe, expect, it } from 'vitest';
import { ScriptedModel } from '../../src/server/model/scripted.js';
import { PROFILES } from '../../src/server/profile.js';

describe('scripted model', () => {
  it('knows the sources before the first word, then streams the approved answer word by word', async () => {
    const gen = new ScriptedModel(PROFILES.instant!).answer('When is my pension paid?')!;
    expect(gen.sources.map((s) => s.id)).toEqual(['SPS-PAY-01']);
    const words: string[] = [];
    for await (const t of gen.tokens) words.push(t);
    expect(words.length).toBeGreaterThan(80);
    expect(words.join('')).toMatch(/^Pensions are paid on the last working day/);
  });

  it('gives each answer its own id', () => {
    const m = new ScriptedModel(PROFILES.instant!);
    expect(m.answer('When is my pension paid?')!.answerId).not.toBe(m.answer('When is my pension paid?')!.answerId);
  });
});
