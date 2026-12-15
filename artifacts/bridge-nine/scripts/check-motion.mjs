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
  const errors = [];
  socket.onmessage = event => {
    const message = JSON.parse(event.data);
    if (message.method === 'Runtime.exceptionThrown') {
      errors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
    }
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
      errors.push(message.params.args.map(argument => argument.value || argument.description).join(' '));
    }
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
  await send('Log.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }] });
  return {
    send, evaluate, errors,
    async load(path) {
      await send('Page.navigate', { url: `${app}${path}` });
      for (let attempt = 0; attempt < 80; attempt++) {
        if (await evaluate(`location.pathname === ${JSON.stringify(path)} && document.readyState === 'complete' && !!document.querySelector('main h1')`)) return;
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
    const routeLayouts = [];
    for (const path of ['/', '/living', '/approach', '/play']) {
      await page.load(path);
      if (path === '/') {
        await page.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
        await page.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
        const focus = await evaluate(`({
          target: document.activeElement.className,
          outline: getComputedStyle(document.activeElement).outlineStyle,
          width: getComputedStyle(document.activeElement).outlineWidth
        })`);
        assert.ok(String(focus.target).includes('skip-link'), 'Keyboard Tab should reveal the skip link first');
        assert.equal(focus.outline, 'solid', 'Keyboard focus ring is missing');
        assert.ok(Number.parseFloat(focus.width) >= 2, 'Keyboard focus ring is too thin');
      }
      const layout = await evaluate(`(() => {
        const root = document.documentElement;
        const visible = [...document.querySelectorAll('a,button,[role="button"]')].filter(element => element.getClientRects().length);
        const accessibleName = element => (element.getAttribute('aria-label') || element.innerText || element.textContent || '').trim();
        const brand = document.querySelector('.site-header .brand');
        return {
          route: location.pathname,
          viewport: innerWidth,
          overflow: root.scrollWidth - root.clientWidth,
          h1Count: document.querySelectorAll('main h1').length,
          mainCount: document.querySelectorAll('main').length,
          unnamedControls: visible.filter(element => !accessibleName(element)).length,
       headerActionPresent: !!document.querySelector('[data-testid="link-header-start"]'),
          footerBranding: document.querySelector('.footer')?.innerText.replace(/\\s+/g, ' ').trim(),
          pageHeadingHighlight: !!document.querySelector('.page-heading mark'),
          livingLegalNotePresent: document.body.innerText.includes('This is educational guidance, not legal advice.'),
          brandHeight: brand ? brand.getBoundingClientRect().height : null,
          stickyHeader: getComputedStyle(document.querySelector('.site-header')).position === 'sticky'
        };
      })()`);
      assert.ok(layout.overflow <= 1, `Horizontal overflow on ${path} at ${width}px: ${layout.overflow}px`);
      assert.equal(layout.h1Count, 1, `Expected one page heading on ${path}`);
      assert.equal(layout.mainCount, 1, `Expected one main landmark on ${path}`);
      assert.equal(layout.unnamedControls, 0, `Found unnamed controls on ${path}`);
      assert.equal(layout.headerActionPresent, false, `Header start action should be absent on ${path}`);
      assert.equal(layout.footerBranding, 'Bridge Nine Consultants KdG MCT EN · Intercultural Communication', `Unexpected footer copy on ${path}`);
      if (path === '/living' || path === '/approach') {
        assert.equal(layout.pageHeadingHighlight, false, `Headline intro should not be highlighted on ${path}`);
      }
      if (path === '/living') {
        assert.equal(layout.livingLegalNotePresent, false, 'The Living in Austria legal note should be absent');
      }
      assert.equal(layout.stickyHeader, true, 'Header stopped being sticky');
      if (width < 600) assert.ok(layout.brandHeight >= 44, 'Brand link touch area is under 44px');
      routeLayouts.push(layout);
    }

    await page.load('/');
    if (width < 1024) {
      await evaluate(commit(click('[data-testid=button-navigation-menu]')));
      const openedMenu = await evaluate(`({
        state: document.querySelector('[data-testid=button-navigation-menu]').dataset.state,
        linkVisible: document.querySelector('.mobile-navigation a[href="/living"]').getClientRects().length > 0,
        linkHeight: document.querySelector('.mobile-navigation a[href="/living"]').getBoundingClientRect().height
      })`);
      assert.equal(openedMenu.state, 'open', 'Mobile navigation did not open');
      assert.equal(openedMenu.linkVisible, true, 'Mobile navigation links stayed hidden');
      assert.ok(openedMenu.linkHeight >= 44, 'Mobile navigation link is too short to tap comfortably');
      await evaluate(commit(click('.mobile-navigation a[href="/living"]')));
    } else {
      await evaluate(commit(click('.site-header nav[aria-label="Main navigation"] a[href="/living"]')));
    }
    for (let attempt = 0; attempt < 40; attempt++) {
      if (await evaluate("location.pathname === '/living'")) break;
      await sleep(25);
    }
    assert.equal(await evaluate('location.pathname'), '/living', 'Navigation link did not open its page');
    if (width < 1024) {
      assert.equal(await evaluate("document.querySelector('[data-testid=button-navigation-menu]').dataset.state"), 'closed', 'Mobile navigation stayed open after choosing a page');
    }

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
    assert.ok(first.x >= 16 - 0.5 && width - first.x - first.width >= 16 - 0.5, 'Dialog needs 16px mobile gutters');
    assert.ok(first.y >= 8 && first.y + first.height <= height - 8, 'Dialog must fit vertically in the viewport');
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

    await evaluate(commit(click('[data-testid=button-tip-close]')));
    const correctOptions = ['B', 'A', 'C', 'B', 'C', 'A', 'B'];
    const answers = [];
    for (let question = 0; question < correctOptions.length; question++) {
      if (question > 0) {
        await evaluate(commit(click('[data-testid=button-continue]')));
        await evaluate(finish);
      }
      await evaluate(commit(click(`[data-testid=button-option-${correctOptions[question]}]`)));
      await evaluate(commit(click('[data-testid=button-confirm-answer]')));
      const feedback = await evaluate(`({
        text: document.querySelector('[role=status]')?.innerText || '',
        score: document.querySelector('.game-meta strong')?.innerText || '',
        answer: document.querySelector('[data-testid=button-option-${correctOptions[question]}]')?.getAttribute('aria-pressed')
      })`);
      assert.ok(feedback.text.includes('Correct'), `Question ${question + 1} did not show correct feedback`);
      assert.equal(feedback.answer, 'true', `Question ${question + 1} lost selected state`);
      answers.push(feedback);
      await evaluate(finish);
    }
    await evaluate(commit(click('[data-testid=button-continue]')));
    const finalScore = await evaluate(`({
      title: document.querySelector('main h1')?.innerText,
      stats: [...document.querySelectorAll('.score-stat strong')].map(element => element.innerText.trim())
    })`);
    assert.equal(finalScore.title, 'Your week, in review.');
    assert.deepEqual(finalScore.stats, ['6.5 / 7', '7 / 7', '1 / 7']);
    await evaluate(finish);
    await evaluate(commit(click('[data-testid=button-results-continue]')));
    assert.equal(await evaluate("document.querySelector('main h1')?.innerText"), 'Your First Week Is Over!');
    await evaluate(commit(click('[data-testid=button-play-again]')));
    assert.equal(await evaluate("document.querySelector('main h1')?.innerText"), 'Welcome to Austria!');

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
    assert.deepEqual(page.errors, [], `Browser console errors at ${width}px`);
    return { viewport: `${width}x${height}`, routeLayouts, entrance, exit, tip, route, reveal, game: { questions: answers.length, finalScore }, backNavigation: 'passed', reducedMotionChange: 'passed', consoleErrors: page.errors };
  } finally { await page.close(); }
}

async function checkReducedMotion() {
  const page = await browserPage(390, 844, true);
  try {
    await page.load('/play');
    const { evaluate } = page;
    await evaluate(commit(click('.disclosure-trigger')));
    assert.equal(await evaluate("getComputedStyle(document.querySelector('.disclosure-trigger svg')).transitionProperty"), 'none');
    assert.equal(await evaluate("document.querySelector('.disclosure-trigger svg').getAnimations().length"), 0);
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
for (const [width, height] of [[320, 640], [375, 812], [414, 896], [768, 1024], [1280, 900], [1920, 1080]]) {
  results.push(await checkMotion(width, height));
}
console.log(JSON.stringify({ results, reducedMotionFromLoad: await checkReducedMotion() }, null, 2));
