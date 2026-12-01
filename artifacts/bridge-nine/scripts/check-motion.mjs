// Run with Node 24 against a local Chromium CDP instance; no browser packages.
// This checks intermediate frames, not only the final resting position.
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';

const cdp = process.env.CDP_URL || 'http://127.0.0.1:9222';
const app = process.env.MOTION_APP_URL || 'http://127.0.0.1:80';
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function browserPage(width, height, reduced = false) {
  const tab = await (await fetch(`${cdp}/json/new?about:blank`, { method: 'PUT' })).json();
  const socket = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  let sequence = 0;
  const pending = new Map();
  socket.onmessage = event => {
    const message = JSON.parse(event.data);
    const request = pending.get(message.id);
    if (!request) return;
    pending.delete(message.id);
    if (message.error) request.reject(new Error(message.error.message));
    else request.resolve(message.result);
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++sequence;
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async expression => {
    const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
    return result.result.value;
  };
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }] });
  return {
    send, evaluate,
    async load(path) {
      await send('Page.navigate', { url: `${app}${path}` });
      for (let attempt = 0; attempt < 80; attempt++) {
        if (await evaluate("!!document.querySelector('main h1')")) return;
        await sleep(50);
      }
      throw new Error(`App did not load: ${path}`);
    },
    async close() {
      socket.close();
      await fetch(`${cdp}/json/close/${tab.id}`);
    },
  };
}

// Pause immediately after mounting, then inspect several positions on the
// actual browser-generated timeline. All samples must retain the same bounds.
const sampleFrames = selector => `(() => {
  const element = document.querySelector(${JSON.stringify(selector)});
  if (!element) throw new Error('Missing animation target');
  const animation = element.getAnimations().find(a => a.effect.getKeyframes().some(f => 'opacity' in f));
  if (!animation) throw new Error('Missing opacity animation');
  animation.pause();
  const duration = animation.effect.getTiming().duration;
  const frames = [0, .25, .5, .99].map(progress => {
    animation.currentTime = duration * progress;
    const rect = element.getBoundingClientRect(), style = getComputedStyle(element);
    return { progress, x: rect.x, y: rect.y, width: rect.width, height: rect.height,
      opacity: Number(style.opacity), transform: style.transform, translate: style.translate };
  });
  const spatial = animation.effect.getKeyframes().some(f => 'transform' in f || 'translate' in f || 'scale' in f);
  return { duration, spatial, frames };
})()`;

function assertFade(samples, entering = true) {
  assert.equal(samples.spatial, false, 'Animation must not contain spatial keyframes');
  const start = samples.frames[0];
  for (const frame of samples.frames) {
    for (const property of ['x', 'y', 'width', 'height']) {
      assert.ok(Math.abs(frame[property] - start[property]) < .1, `${property} moved during fade`);
    }
  }
  if (entering) {
    assert.equal(start.opacity, 0);
    assert.ok(samples.frames.at(-1).opacity > .98);
  } else {
    assert.equal(start.opacity, 1);
    assert.ok(samples.frames.at(-1).opacity < .05);
  }
}

const finish = `document.getAnimations().forEach(animation => animation.finish())`;
const click = selector => `document.querySelector(${JSON.stringify(selector)}).click()`;
const commit = expression => `(async () => { ${expression}; await new Promise(resolve => setTimeout(resolve, 0)); })()`;

async function checkMotion(width, height) {
  const page = await browserPage(width, height);
  const { evaluate } = page;
  try {
    await page.load('/play');
    await evaluate(finish);
    await evaluate(commit(click('[data-testid=button-game-start]')));
    await evaluate(finish);
    await evaluate(commit(click('[data-testid=button-tip-ask]')));
    const entrance = await evaluate(sampleFrames('[role=alertdialog]'));
    assertFade(entrance);
    const first = entrance.frames[0];
    assert.ok(Math.abs(first.x + first.width / 2 - width / 2) < 1, 'Dialog not centered horizontally');
    assert.ok(Math.abs(first.y + first.height / 2 - height / 2) < 1, 'Dialog not centered vertically');
    assert.equal(await evaluate("document.querySelector('[role=alertdialog]').className.includes('slide-')"), false);
    if (process.env.MOTION_SCREENSHOTS === '1') {
      const image = await page.send('Page.captureScreenshot', { format: 'png' });
      await writeFile(`/tmp/bridge-nine-dialog-${width}.png`, Buffer.from(image.data, 'base64'));
    }
    await evaluate(finish);
    await evaluate(commit(click('[data-testid=button-tip-cancel]')));
    const exit = await evaluate(sampleFrames('[role=alertdialog]'));
    assertFade(exit, false);
    await evaluate(finish);
    await sleep(30);
    assert.equal(await evaluate("document.activeElement.dataset.testid"), 'button-tip-ask');
    await evaluate(commit(click('[data-testid=button-tip-ask]')));
    await evaluate(finish);
    await evaluate(commit(click('[data-testid=button-tip-confirm]')));
    const tip = await evaluate(sampleFrames('[data-testid=text-culture-tip]'));
    assertFade(tip);
    await evaluate(finish);
    await sleep(30);
    assert.equal(await evaluate("document.activeElement.dataset.testid"), 'button-tip-close');
    await evaluate(commit(click('[data-testid=button-tip-close]')));
    await evaluate(commit(click('[data-testid=button-tip-show]')));
    assertFade(await evaluate(sampleFrames('[data-testid=text-culture-tip]')));
    await evaluate(finish);
    await evaluate(commit(click('.site-header a[href="/living"]')));
    const route = await evaluate(sampleFrames('.route-content main'));
    assertFade(route);
    assert.equal(await evaluate('window.scrollY'), 0, 'New page must start at the top');
    assert.equal(await evaluate("document.querySelector('.site-header').getAnimations().length"), 0);
    await evaluate(finish);
    // Observe a section that was genuinely below the initial viewport.
    const scrolled = await evaluate(`(async () => {
      const section = [...document.querySelectorAll('[data-scroll-reveal]')]
        .find(element => element.getBoundingClientRect().top > innerHeight + 32);
      if (!section) throw new Error('Missing below-fold section');
      section.dataset.motionTest = 'target';
      window.scrollTo({top: section.getBoundingClientRect().top + scrollY - innerHeight + 100, behavior:'instant'});
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      return section.dataset.motionRevealed;
    })()`);
    assert.equal(scrolled, 'true');
    const reveal = await evaluate(sampleFrames('[data-motion-test="target"]'));
    assertFade(reveal);
    assert.equal(reveal.duration, 420);
    await evaluate(finish);
    await evaluate(`window.scrollTo({top:0, behavior:'instant'})`);
    await sleep(30);
    await evaluate(`document.querySelector('[data-motion-test="target"]').scrollIntoView({behavior:'instant'})`);
    await sleep(30);
    assert.equal(await evaluate("document.querySelector('[data-motion-test=target]').getAnimations().length"), 0, 'Scroll reveal replayed');
    // Back/forward and rapid route changes must also animate and settle cleanly.
    await evaluate(commit(click('.site-header a[href="/approach"]')));
    assertFade(await evaluate(sampleFrames('.route-content main')));
    await evaluate('history.back()');
    await sleep(50);
    assert.equal(await evaluate('location.pathname'), '/living');
    assertFade(await evaluate(sampleFrames('.route-content main')));
    await evaluate(commit(click('.site-header a[href="/approach"]')));
    await evaluate(commit(click('.site-header a[href="/"]')));
    await evaluate(finish);
    assert.equal(await evaluate('location.pathname'), '/');
    assert.equal(await evaluate("getComputedStyle(document.querySelector('main')).opacity"), '1');
    // Changing preference mid-transition cancels active effects immediately.
    await evaluate(commit(click('.site-header a[href="/living"]')));
    await page.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await sleep(50);
    assert.equal(await evaluate("document.querySelector('main').getAnimations({subtree:true}).length"), 0);
    assert.equal(await evaluate("getComputedStyle(document.querySelector('main')).opacity"), '1');
    return { viewport: `${width}x${height}`, entrance, exit, tip, route, reveal, backNavigation: 'passed', reducedMotionChange: 'passed' };
  } finally { await page.close(); }
}

async function checkReducedMotion() {
  const page = await browserPage(390, 844, true);
  try {
    await page.load('/play');
    const { evaluate } = page;
    await evaluate(commit(click('[data-testid=button-game-start]')));
    await evaluate(commit(click('[data-testid=button-tip-ask]')));
    assert.equal(await evaluate("getComputedStyle(document.querySelector('[role=alertdialog]')).animationName"), 'none');
    await evaluate(commit(click('[data-testid=button-tip-confirm]')));
    assert.equal(await evaluate("getComputedStyle(document.querySelector('[data-testid=text-culture-tip]')).animationName"), 'none');
    await evaluate(commit(click('.site-header a[href="/living"]')));
    assert.equal(await evaluate("document.querySelector('main').getAnimations({subtree:true}).length"), 0);
    assert.equal(await evaluate("getComputedStyle(document.querySelector('main')).opacity"), '1');
    return 'passed';
  } finally { await page.close(); }
}

const results = [];
for (const [width, height] of [[1440, 900], [390, 844]]) results.push(await checkMotion(width, height));
console.log(JSON.stringify({ results, reducedMotionFromLoad: await checkReducedMotion() }, null, 2));
