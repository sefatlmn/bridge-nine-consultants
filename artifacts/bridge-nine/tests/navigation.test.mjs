import test from 'node:test';
import assert from 'node:assert/strict';
import { focusMainHeading, focusTipControl, isPlainNavigation } from '../src/lib/navigation.ts';

const click = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, defaultPrevented: false };

test('ordinary primary clicks can use client-side navigation', () => {
  assert.equal(isPlainNavigation(click), true);
});

test('modified clicks keep native link behavior', () => {
  for (const key of ['metaKey', 'ctrlKey', 'shiftKey', 'altKey']) {
    assert.equal(isPlainNavigation({ ...click, [key]: true }), false);
  }
});

test('middle, secondary and already-handled clicks are not intercepted', () => {
  assert.equal(isPlainNavigation({ ...click, button: 1 }), false);
  assert.equal(isPlainNavigation({ ...click, button: 2 }), false);
  assert.equal(isPlainNavigation({ ...click, defaultPrevented: true }), false);
});

test('page navigation focuses the heading and resets scroll without spatial animation', () => {
  const calls = [];
  const documentBefore = globalThis.document;
  const windowBefore = globalThis.window;
  const heading = {
    classList: { add: name => calls.push(name) },
    focus: options => calls.push(options),
  };
  try {
    globalThis.document = { querySelector: () => heading };
    globalThis.window = { scrollTo: options => calls.push(options) };
    focusMainHeading();
    assert.equal(heading.tabIndex, -1);
    assert.deepEqual(calls, ['programmatic-focus-target', { preventScroll: true }, { top: 0, behavior: 'instant' }]);
  } finally {
    globalThis.document = documentBefore;
    globalThis.window = windowBefore;
  }
});

test('opening or reopening a tip focuses its mounted Close control', () => {
  const calls = [];
  const close = { focus: options => calls.push(['close', options]) };
  const reopen = { focus: () => calls.push(['reopen']) };
  focusTipControl(true, close, reopen);
  focusTipControl(true, close, null);
  assert.deepEqual(calls, [
    ['close', { preventScroll: true }],
    ['close', { preventScroll: true }],
  ]);
});

test('closing a tip focuses its mounted Show again control', () => {
  const calls = [];
  focusTipControl(false, null, { focus: options => calls.push(options) });
  assert.deepEqual(calls, [{ preventScroll: true }]);
});

test('tip focus restoration tolerates an unmounted screen', () => {
  assert.doesNotThrow(() => focusTipControl(true, null, null));
  assert.doesNotThrow(() => focusTipControl(false, null, null));
});
