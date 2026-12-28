/** What focusWhenShown needs of a text box (a stand-in in test/focus.test.ts). */
export interface Focusable {
  isConnected: boolean;
  focus(): void;
  ownerDocument: { activeElement: unknown };
}

const FRAMES = 30;

/**
 * Focus `el` once it's on screen, then call `done`. An inline comment form is mounted a moment before the diff makes
 * the slot that shows it, and focusing an element that isn't displayed does nothing, so `autoFocus` alone is lost.
 * Tries again each frame until it takes, for about half a second. Returns a function that stops trying.
 */
export function focusWhenShown(
  el: Focusable,
  done: () => void,
  frame: (fn: () => void) => number = requestAnimationFrame,
  cancel: (id: number) => void = cancelAnimationFrame,
): () => void {
  let id: number | undefined;
  let left = FRAMES;
  const attempt = () => {
    id = undefined;
    el.focus();
    if (el.ownerDocument.activeElement === el) return done();
    if (el.isConnected && --left > 0) id = frame(attempt);
  };
  attempt();
  return () => { if (id !== undefined) cancel(id); };
}
