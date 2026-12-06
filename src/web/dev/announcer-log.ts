// Approximates what a screen reader announces: each change to the text of a live region (aria-live, role=status,
// role=alert, role=log) is one announcement. Used by the ?sr=1 overlay and by tests/a11y. Not a real screen reader:
// check the result with NVDA, VoiceOver or TalkBack before release (manual checklist row M4).
export interface Announcement { at: number; politeness: string; text: string }

const LIVE = '[aria-live], [role="status"], [role="alert"], [role="log"]';

function regionOf(node: Node | null): Element | null {
  const el = node instanceof Element ? node : node?.parentElement ?? null;
  return el?.closest(LIVE) ?? null;
}

export function watchAnnouncements(root: Node, onAnnounce: (a: Announcement) => void): () => void {
  const last = new WeakMap<Element, string>();
  const t0 = performance.now();
  const obs = new MutationObserver((records) => {
    const changed = new Set<Element>();
    for (const r of records) {
      const region = regionOf(r.target);
      if (region && region.getAttribute('aria-live') !== 'off') changed.add(region);
      for (const n of r.addedNodes) if (n instanceof Element && n.matches(LIVE)) last.set(n, n.textContent ?? '');
    }
    for (const region of changed) {
      if (region.getAttribute('aria-busy') === 'true') continue; // busy regions are held back until done
      const text = (region.textContent ?? '').trim();
      const before = last.get(region) ?? '';
      if (text && text !== before) {
        last.set(region, text);
        const said = before && text.startsWith(before) ? text.slice(before.length).trim() : text; // additions only
        const politeness = region.getAttribute('aria-live') ?? (region.getAttribute('role') === 'alert' ? 'assertive' : 'polite');
        onAnnounce({ at: Math.round(performance.now() - t0), politeness, text: said });
      }
    }
  });
  obs.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['aria-busy'] });
  return () => obs.disconnect();
}
