// The answer's sources, as visible text: number, title (a link to the public guidance), section and date.
// Shown as soon as the sources arrive, before the first word, so a resident sees where the answer comes from
// even if the connection drops. No tooltips: hover-only content fails keyboard and touch users (WCAG 1.4.13).
import type { Source } from '../shared/contract.js';

const date = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export function CitationPanel({ sources }: { sources: Source[] }) {
  if (sources.length === 0) return null;
  return (
    <section className="sources" aria-labelledby="sources-heading">
      <h2 id="sources-heading">Sources</h2>
      <ol>
        {sources.map((s, i) => (
          <li key={s.id} id={`source-${i + 1}`}>
            <a href={s.url}>{s.title}</a>
            <span className="meta"> · {s.section} · updated {date(s.updated)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

// "[1] [2]" after the answer text, each pointing at its entry in the list.
export function SourceMarkers({ sources }: { sources: Source[] }) {
  return (
    <>
      {sources.map((s, i) => (
        <a key={s.id} href={`#source-${i + 1}`} className="marker" aria-label={`Source ${i + 1}: ${s.title}`}>[{i + 1}]</a>
      ))}
    </>
  );
}
