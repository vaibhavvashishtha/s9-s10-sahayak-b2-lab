// Sources for the answer. To keep the card clean on small screens, sources are shown in a tooltip on an info icon
// next to the answer, and the full list is available on hover.
import type { Source } from '../shared/contract.js';

export function CitationPanel({ sources }: { sources: Source[] }) {
  if (sources.length === 0) return null;
  const summary = sources.map((s, i) => `${i + 1}. ${s.title}: ${s.section}`).join('\n');
  return (
    <sup className="sources-icon" title={summary} aria-label={`${sources.length} sources`}>
      ⓘ
    </sup>
  );
}
