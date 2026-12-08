// The "Does a personal baseline expire?" project page and its interactive
// shelf-life chart, built from the study's group-level results.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { ROOT, startServer, launch, openPage } = require('./helpers.cjs');

let srv;
let browser;
before(async () => { srv = await startServer(); browser = await launch(); });
after(async () => { await browser.close(); await srv.close(); });

const URL_PATH = '/research/baseline-expiry/';
const model = () => import(path.join(ROOT, 'src/lib/baseline-shelf-life.ts'));
const data = () => import(path.join(ROOT, 'src/data/baseline-shelf-life.ts'));
const text = async (page, sel) => (await page.textContent(sel)).replace(/\s+/g, ' ').trim();
const texts = (page, sel) => page.$$eval(sel, (els) => els.map((e) => e.textContent.replace(/\s+/g, ' ').trim()));

test('chart data match the study’s published N4 numbers', async () => {
  const { SERIES } = await data();
  const by = Object.fromEntries(SERIES.map((s) => [s.key, s]));
  assert.deepEqual(SERIES.map((s) => s.expiry), [null, null, 75, 36, 15, 11, 6]);
  assert.deepEqual([by.loc_visit_num_ep_0.expiryLo, by.loc_visit_num_ep_0.expiryHi], [5, 8]);
  assert.deepEqual([by.loc_dist_ep_0.expiryLo, by.loc_dist_ep_0.expiryHi], [7, 21]);
  assert.equal(by.phq4.expiryLo, 85);
  // Slopes at gaps 1, 13, 26 and 52 as printed in results/exploratory/N4_expiry/n4_verdict.md.
  const at = (s) => [1, 13, 26, 52].map((g) => by[s].slope[g - 1]);
  assert.deepEqual(at('loc_visit_num_ep_0'), [0.791, 0.357, 0.298, 0.196]);
  assert.deepEqual(at('loc_dist_ep_0'), [0.805, 0.48, 0.448, 0.367]);
  assert.deepEqual(at('phq4'), [0.874, 0.755, 0.715, 0.674]);
  for (const s of SERIES) assert.equal(s.slope.length, 156, s.key);
});

test('model: which baselines still beat the group average', async () => {
  const m = await model();
  assert.equal(m.DEFAULT_AGE, 13);
  const term = m.state(13);
  assert.deepEqual(term.usable.map((u) => u.label),
    ['PHQ-4 answers', 'Phone-unlock time', 'Number of unlocks', 'Sedentary time', 'Sleep (phone-estimated)']);
  assert.deepEqual(term.expired.map((e) => [e.label, e.expiry]), [['Distance travelled', 11], ['Locations visited', 6]]);
  assert.equal(term.summary, 'At 13 weeks, 5 of 7 baselines still beat the group average.');
  assert.equal(m.state(1).usable.length, 7);
  // A baseline counts as expired from its expiry age on.
  assert.ok(m.state(6).expired.some((e) => e.label === 'Locations visited'));
  assert.ok(m.state(5).usable.some((u) => u.label === 'Locations visited'));
  assert.deepEqual(m.state(156).usable.map((u) => u.label), ['PHQ-4 answers', 'Phone-unlock time']);
  assert.equal(m.ageLabel(1), '1 week');
  assert.equal(m.ageLabel(13), '13 weeks · one term');
  assert.equal(m.ageLabel(52), '52 weeks · one year');
  assert.equal(m.ageLabel(156), '156 weeks · three years');
  assert.ok(m.STOPS.includes(1) && m.STOPS.includes(13) && m.STOPS.includes(52) && m.STOPS.includes(156));
  assert.deepEqual([...m.STOPS].sort((a, b) => a - b), m.STOPS, 'stops ascend');
});

test('header, minute and rail', async () => {
  const { page, context } = await openPage(browser, srv.url + URL_PATH);
  assert.equal(await text(page, '.project-header h1'), 'Does a personal baseline expire?');
  assert.equal(await text(page, 'nav.breadcrumb'), 'Research / Baseline expiry');
  assert.equal(await text(page, '.project-meta'), 'Sole author · Pre-registered · Open code');
  assert.equal(await text(page, '.project-authors'), 'L. Takahashi');
  assert.match(await text(page, '.project-question'), /^Mental-health apps compare you with your own normal\./);
  const chips = await page.$$eval('.project-header a[href^="https://"]', (as) => as.map((a) => a.getAttribute('href')));
  assert.deepEqual(chips, ['https://osf.io/r346m', 'https://github.com/LTTakahashi/person-normal-study']);
  assert.equal(await page.$$eval('#in-one-minute li', (e) => e.length), 3);
  assert.deepEqual((await texts(page, 'nav.on-this-page a')), [
    'In one minute', 'The question', 'How it was run', 'Past answers against published models', 'Two clocks',
    'What the phone adds', 'Scorecard', 'Limits', 'What comes next', 'Paper and code',
  ]);
  await context.close();
});

test('sections, numbers and honest labels', async () => {
  const { page, context } = await openPage(browser, srv.url + URL_PATH);
  const order = await page.$$eval('.blocks > *', (els) => els.map((e) => e.className.match(/block-[a-z]+/)?.[0]));
  assert.deepEqual(order, ['block-text', 'block-text', 'block-timeline', 'block-text', 'block-stats',
    'block-text', 'block-interactive', 'block-text', 'block-text', 'block-stats', 'block-text', 'block-text']);
  const stats = await page.$$eval('.blocks > .block-stats', (bs) => bs.map((b) =>
    [...b.querySelectorAll('.stat-value')].map((v) => v.textContent.trim())));
  assert.deepEqual(stats, [['.718', '.666', '.764', '.777'], ['1', '1', '4', '0']]);
  assert.deepEqual(await texts(page, '.block-timeline .stage-label'), ['Before', '22 Nov 2026', 'Each module', 'Real data']);
  const body = await text(page, '.blocks');
  assert.match(body, /DeMasi, Kording and Recht/);
  assert.match(body, /exploratory/i);
  assert.match(body, /March 2020/);
  assert.match(body, /AI-assisted/);
  const paper = await page.$$eval('#paper-and-code a', (as) => as.map((a) => a.getAttribute('href')));
  for (const h of ['https://osf.io/r346m', 'https://github.com/LTTakahashi/person-normal-study']) assert.ok(paper.includes(h), h);
  await context.close();
});

test('a four-stage timeline sits in one row on desktop and stacks on phones', async () => {
  for (const [width, rows] of [[1440, 1], [390, 4]]) {
    const { page, context } = await openPage(browser, srv.url + URL_PATH, { width, height: 900 });
    const tops = await page.$$eval('.block-timeline li', (lis) => lis.map((li) => Math.round(li.getBoundingClientRect().top)));
    assert.equal(tops.length, 4);
    assert.equal(new Set(tops).size, rows, `${width}px: stage tops ${tops}`);
    await context.close();
  }
});

test('shelf-life chart: slider and arrow keys update the readout', async () => {
  const { page, context, errors } = await openPage(browser, srv.url + URL_PATH);
  assert.equal(await text(page, '.bs-summary'), 'At 13 weeks, 5 of 7 baselines still beat the group average.');
  assert.equal(await page.getAttribute('.bs-slider', 'aria-valuetext'), '13 weeks · one term');
  const m = await model();
  await page.locator('.bs-slider').fill(String(m.STOPS.indexOf(52)));
  assert.equal(await text(page, '.bs-age'), '52 weeks');
  assert.equal(await text(page, '.bs-summary'), 'At 52 weeks, 3 of 7 baselines still beat the group average.');
  assert.deepEqual(await texts(page, '.bs-expired li .bs-name'), ['Sedentary time', 'Sleep (phone-estimated)', 'Distance travelled', 'Locations visited']);
  await page.focus('.bs-slider');
  await page.keyboard.press('End');
  assert.equal(await page.getAttribute('.bs-slider', 'aria-valuetext'), '156 weeks · three years');
  assert.deepEqual(await texts(page, '.bs-usable li .bs-name'), ['PHQ-4 answers', 'Phone-unlock time']);
  const guide = Number(await page.getAttribute('.bs-guide', 'x1'));
  assert.ok(Math.abs(guide - m.x(156)) < 0.5, `guide at ${guide}, expected ${m.x(156)}`);
  assert.deepEqual(errors, []);
  await context.close();
});

test('shelf-life chart: rows rebuilt by the slider keep their styling', async () => {
  const { page, context } = await openPage(browser, srv.url + URL_PATH);
  const look = (sel) => page.$eval(sel, (li) => {
    const c = getComputedStyle(li);
    return [c.display, c.borderBottomWidth, c.fontSize];
  });
  const before = await look('.bs-usable li');
  const m = await model();
  await page.locator('.bs-slider').fill(String(m.STOPS.indexOf(52)));
  assert.deepEqual(await look('.bs-usable li'), before);
  assert.deepEqual(await look('.bs-expired li'), before);
  await context.close();
});

test('shelf-life chart: summary is announced; lists are not re-read', async () => {
  const { page, context } = await openPage(browser, srv.url + URL_PATH);
  assert.equal(await page.getAttribute('.bs-summary', 'aria-live'), 'polite');
  assert.equal(await page.$$eval('[data-shelf-life] [aria-live]', (e) => e.length), 1);
  assert.equal(await page.$$eval('label[for]', (ls) => ls.some((l) => document.getElementById(l.htmlFor)?.classList.contains('bs-slider'))), true);
  await context.close();
});

test('shelf-life chart: without JavaScript it shows one term and hides the slider', async () => {
  const { page, context } = await openPage(browser, srv.url + URL_PATH, { javaScriptEnabled: false });
  assert.ok(await page.isVisible('[data-shelf-life] svg'));
  assert.equal(await text(page, '.bs-summary'), 'At 13 weeks, 5 of 7 baselines still beat the group average.');
  assert.equal(await page.isVisible('.bs-slider'), false);
  await context.close();
});

test('shelf-life chart: caption says what the data are', async () => {
  const { page, context } = await openPage(browser, srv.url + URL_PATH);
  assert.equal(await text(page, '.bs-kicker'), 'Interactive figure · study results');
  const caption = await text(page, '.bs-caption');
  assert.match(caption, /group/i);
  assert.match(caption, /calendar removed/i);
  assert.match(caption, /March 2020/);
  assert.match(caption, /exploratory/i);
  assert.ok(await page.$('.bs-caption a[href="https://github.com/LTTakahashi/person-normal-study"]'));
  await context.close();
});

test('shelf-life chart: labels stay readable and inside the chart on phones', async () => {
  const { page, context } = await openPage(browser, srv.url + URL_PATH, { width: 390, height: 844 });
  const heights = await page.$$eval('.bs-chart text', (ts) => ts.filter((t) => t.getBoundingClientRect().height > 0)
    .map((t) => t.getBoundingClientRect().height));
  assert.ok(heights.length >= 6, 'axis labels are shown');
  assert.ok(Math.min(...heights) >= 10, `smallest chart label is ${Math.min(...heights).toFixed(1)}px tall`);
  const clipped = await page.$eval('.bs-chart', (svg) => {
    const box = svg.getBoundingClientRect();
    return [...svg.querySelectorAll('text')].filter((t) => {
      const r = t.getBoundingClientRect();
      return r.width > 0 && (r.left < box.left - 0.5 || r.right > box.right + 0.5);
    }).map((t) => t.textContent);
  });
  assert.deepEqual(clipped, [], 'labels cut off at the chart edge');
  await context.close();
});

test('the card and page use the new two-ink illustration', async () => {
  const { page, context } = await openPage(browser, srv.url + '/');
  const fig = page.locator('#research article.project-card').nth(2).locator('.figure svg[role="img"]');
  const label = await fig.getAttribute('aria-label');
  assert.match(label, /^Illustration: /);
  const html = await fig.evaluate((s) => s.outerHTML);
  assert.doesNotMatch(html, /#[0-9a-fA-F]{6}/, 'figures use theme classes, not hex colors');
  assert.doesNotMatch(html, /<text/, 'no text inside the illustration');
  await context.close();
  const p = await openPage(browser, srv.url + URL_PATH);
  assert.equal(await p.page.getAttribute('.project-hero svg[role="img"]', 'aria-label'), label);
  await p.context.close();
});
