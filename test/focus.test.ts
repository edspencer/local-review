import { test } from 'node:test';
import assert from 'node:assert/strict';
import { focusWhenShown } from '../src/focusWhenShown.js';

/** A text box that takes focus only once `shown`, and a clock to step frame by frame. */
function rig() {
  const doc = { activeElement: null as unknown };
  const el = { shown: false, isConnected: true, tries: 0, ownerDocument: doc, focus() { el.tries++; if (el.shown) doc.activeElement = el; } };
  let queued: (() => void) | null = null;
  let done = 0;
  const stop = focusWhenShown(el, () => done++, (fn) => { queued = fn; return 1; }, () => { queued = null; });
  const step = () => { const fn = queued; queued = null; fn?.(); return !!fn; };
  return { el, doc, step, stop, done: () => done };
}

test('focus is retried until the box is on screen, then left alone', () => {
  const r = rig();
  assert.equal(r.doc.activeElement, null, 'not displayed yet: the browser ignores focus()');
  r.step();
  assert.equal(r.done(), 0);
  r.el.shown = true;
  r.step();
  assert.equal(r.doc.activeElement, r.el);
  assert.equal(r.done(), 1);
  assert.equal(r.step(), false, 'nothing more is scheduled, so focus moved elsewhere stays there');
});

test('it gives up when stopped, when the box is gone, and after a while', () => {
  const stopped = rig();
  stopped.stop();
  assert.equal(stopped.step(), false);
  const gone = rig();
  gone.el.isConnected = false;
  gone.step();
  assert.equal(gone.step(), false);
  const never = rig();
  let n = 0;
  while (never.step()) assert.ok(++n < 100, 'it stops');
  assert.equal(never.done(), 0);
});
