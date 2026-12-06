// Dev overlay (open the app with ?sr=1): lists what a screen reader would announce, as it happens.
import { useEffect, useState } from 'react';
import { watchAnnouncements, type Announcement } from './announcer-log.js';

export function SrLog() {
  const [items, setItems] = useState<Announcement[]>([]);
  useEffect(() => watchAnnouncements(document.body, (a) => setItems((xs) => [...xs, a])), []);
  return (
    <aside className="sr-log" aria-hidden="true">
      <strong>Screen reader would say ({items.length})</strong>
      <ol>{items.slice(-40).map((a, i) => <li key={i}>{a.text.length > 80 ? `…${a.text.slice(-80)}` : a.text}</li>)}</ol>
    </aside>
  );
}
