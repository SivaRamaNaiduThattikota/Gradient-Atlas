// Refuses to publish unless every built lesson passes:
//  - its Python panel, run in Pyodide, prints exactly what the page's terminal shows
//  - every number the diagram, formula and table show matches that output
//  - checked for the default sliders and 30 random slider states, set through the real inputs
//  - no console errors, nothing wider than a 390px phone, Play, step and (i) buttons work
// usage: node build/check.mjs        (needs playwright-core and pyodide, see README)
import { createRequire } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TOOLS = process.env.GA_TOOLS || 'C:/Users/THATTSR/Downloads/VSCode';
const require = createRequire(TOOLS + '/build-tools/pw/package.json');
const { chromium } = require('playwright-core');
const { loadPyodide } = await import(pathToFileURL(TOOLS + '/Python Engineering Practice/build/node_modules/pyodide/pyodide.mjs'));

const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(SITE, 'roadmap.js'), 'utf8'), ctx);
// GA_ONLY=2.2,2.3 checks just those lessons while building; a full run (no GA_ONLY) is needed before a push
const only = process.env.GA_ONLY ? process.env.GA_ONLY.split(',') : null;
const lessons = ctx.window.ROADMAP.flatMap(p => p.lessons).filter(l => l[3] && (!only || only.includes(l[0])));

const pyo = await loadPyodide();
await pyo.loadPackage(['numpy', 'scikit-learn', 'pydantic'], { messageCallback: () => {} });   // Parts 9+ check scikit-learn too
const runPy = code => {
  const out = [];
  pyo.setStdout({ batched: s => out.push(s) });
  pyo.runPython(`for _k in [k for k in globals() if not k.startswith('__')]: del globals()[_k]`);
  pyo.runPython(code);
  return out.join('\n').trim();
};

const shots = path.join(SITE, 'build', 'shots');
fs.mkdirSync(shots, { recursive: true });
// Chrome on this machine sometimes dies on start or mid-run (exit 3221226505); relaunch and retry instead of failing the gate
const launch = async () => { for (let t = 0; t < 5; t++) { try { return await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' }); } catch { await new Promise(r => setTimeout(r, 3000)); } } throw new Error('Chrome would not start'); };
let browser = await launch();
const newPage = async opts => { for (let t = 0; ; t++) { try { return await browser.newPage(opts); } catch (e) { if (t >= 3) throw e; try { await browser.close(); } catch {} browser = await launch(); } } };
const fails = [];

async function phone(url, name) {
  const page = await newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  if (process.env.GA_NOFONTS) await page.route(/fonts.(googleapis|gstatic).com/, r => r.abort());
  page.on('pageerror', e => fails.push(`${name}: page error ${e}`));
  page.on('console', m => m.type() === 'error' && !(process.env.GA_NOFONTS && /Failed to load resource/.test(m.text())) && fails.push(`${name}: console ${m.text()}`));
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('load', { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(500);
  const w = await page.evaluate(() => document.documentElement.scrollWidth);
  if (w > 390) fails.push(`${name}: page is ${w}px wide on a 390px phone`);
  for (const b of await page.locator('.i-btn').all()) {
    await b.scrollIntoViewIfNeeded(); await b.click();
    const id = await b.getAttribute('data-note');
    if (!(await page.locator('#' + id).isVisible())) fails.push(`${name}: (i) note ${id} did not open`);
    await b.click();
  }
  if (await page.locator('.ts-btn').count()) {
    await page.click('.ts-btn');
    if (!(await page.locator('.ts-panel').isVisible())) fails.push(`${name}: text size menu did not open`);
    await page.click('.ts-opt[data-size="1.3"]');
    await page.waitForTimeout(200);
    const wx = await page.evaluate(() => document.documentElement.scrollWidth);
    if (wx > 390) fails.push(`${name}: page is ${wx}px wide on a 390px phone at Extra large text`);
    await page.click('.ts-opt[data-size="1"]');
    await page.keyboard.press('Escape');
  } else fails.push(`${name}: no text size control`);
  if (await page.locator('.lm-btn').count()) {
    await page.click('.lm-btn');
    if (!(await page.locator('.lm-panel').isVisible())) fails.push(`${name}: lesson menu did not open`);
    await page.keyboard.press('Escape');
  } else fails.push(`${name}: no lesson menu in the top bar`);
  return page;
}

const home = await phone(pathToFileURL(path.join(SITE, 'index.html')).href, 'home');
for (const [, , , href] of lessons) if (!(await home.locator(`a[href="${href}"]`).count())) fails.push(`home: no link to ${href}`);
await home.screenshot({ path: path.join(shots, 'home.png'), fullPage: true, animations: 'disabled', timeout: 8000 }).catch(() => {});

for (const [id, , , href] of lessons) {
  const page = await phone(pathToFileURL(path.join(SITE, href)).href, id);
  const check = async label => {
    const code = await page.evaluate(() => __lab.code());
    const shown = (await page.evaluate(() => __lab.terminal())).trim();
    let out;
    try { out = runPy(code); } catch (e) { fails.push(`${id} ${label}: Python error ${String(e).split('\n').slice(-2).join(' ')}`); return; }
    if (shown !== out) fails.push(`${id} ${label}: terminal differs from Python\n page:\n${shown}\n python:\n${out}`);
    for (const m of await page.evaluate(o => __lab.compare(o), out)) fails.push(`${id} ${label}: ${m}`);
  };
  await check('defaults');

  await page.locator('.lab').scrollIntoViewIfNeeded();
  await page.click('#play');
  await page.waitForTimeout(2200);
  await page.locator('.lab .left').screenshot({ path: path.join(shots, `${id}-playing.png`) , animations: 'disabled', timeout: 8000 }).catch(() => {});
  await page.waitForFunction(() => document.getElementById('play').textContent === 'Play', null, { timeout: 20000 })
    .catch(() => fails.push(`${id}: Play never finished`));
  await page.click('#prev'); await page.click('#next');
  await check('after play');

  const startOut = await page.evaluate(() => __lab.terminal());
  await page.locator('.lab input[type=range]').first().fill('-1.0');
  await page.click('#reset');
  if ((await page.evaluate(() => __lab.terminal())) !== startOut) fails.push(`${id}: Reset did not restore the starting values`);
  if (!(await page.locator('#reset').isDisabled())) fails.push(`${id}: Reset should be disabled at the starting values`);
  const box = page.locator('.lab input.numin').first(), rng = page.locator('.lab input[type=range]').first();
  await box.fill('0.3');
  if ((await rng.inputValue()) !== '0.3') fails.push(`${id}: typing 0.3 did not move the slider`);
  await check('typed value');
  await box.fill('-9'); await box.press('Enter');
  if ((await rng.inputValue()) !== (await rng.getAttribute('min'))) fails.push(`${id}: typed -9 was not clamped to the slider min`);
  if ((await box.inputValue()) !== (+(await rng.getAttribute('min'))).toFixed(1)) fails.push(`${id}: number box not tidied after Enter`);
  await page.click('#reset');
  // lesson standards: predict, linked highlighting, nudge, break it
  if (await page.locator('#predStart').count()) {
    await page.click('[data-tab="t-pred"]'); await page.click('#predStart');
    if ((await page.evaluate(() => __lab.terminal())) !== '') fails.push(`${id}: output visible while predicting`);
    if (!(await page.locator('#tblz').innerText()).includes('?')) fails.push(`${id}: table shows z while predicting`);
    await page.fill('#guess', '0.4'); await page.click('#predReveal');
    await page.waitForFunction(() => /The real /.test(document.getElementById('predOut').textContent), null, { timeout: 15000 })
      .catch(() => fails.push(`${id}: Reveal never scored the guess`));
    await check('after reveal');
    await page.locator('#math .tap').first().click();
    if (!(await page.locator('#tbl .focus').count())) fails.push(`${id}: tapping a formula term did not light the table`);
    await page.locator('#math .tap').first().click();
    await page.click('[data-tab="t-nudge"]'); await page.click('#nudgeGo');
    if (!/derivative/.test(await page.locator('#nudgeOut').innerText())) fails.push(`${id}: Nudge showed nothing`);
    if (!(await page.locator('#nudgeUndo').isVisible())) fails.push(`${id}: no Undo after a nudge`);
    else { await page.click('#nudgeUndo'); if ((await page.locator('#nudgeOut').innerText()).trim() || await page.locator('#nudgeUndo').isVisible()) fails.push(`${id}: Undo nudge did not clear`); }
    await page.click('[data-tab="t-break"]');
    for (const b of await page.locator('#t-break .brk').all()) { const n = await b.innerText(); await b.click(); await check(`break: ${n}`); }
    await page.click('#brkUndo'); await check('undo');
    if (await page.locator('#reset').isEnabled()) await page.click('#reset');
  }
  for (const b of await page.locator('.vstep').all()) { await b.scrollIntoViewIfNeeded(); await b.click(); }
  // stepping by hand must build the result step by step and say what each step gave
  if (await page.locator('#stepHead').count()) {
    if (await page.locator('#reset').isEnabled()) await page.click('#reset');
    await page.locator('.lab').scrollIntoViewIfNeeded(); await page.click('#next');
    if (!/Step 1 /.test(await page.locator('#stepHead').innerText())) fails.push(`${id}: › did not start the step walk at step 1`);
    if (!(await page.locator('#steps li.todo').count())) fails.push(`${id}: stepping shows every step's result at once`);
    for (let k = 0; k < 12; k++) await page.click('#next');
    await check('after stepping to the end');
  } else fails.push(`${id}: no step list under the lab controls`);
  for (const n of await page.locator('.slope').all()) if (await n.locator('.vstep').count() && !(await n.locator('.stepnote').count())) fails.push(`${id}: a visual card has ‹ › but no step note`);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await page.waitForTimeout(300);
  if (!(await page.locator('.totop').isVisible())) fails.push(`${id}: no back-to-top arrow after scrolling down`);
  else { await page.click('.totop'); await page.waitForTimeout(1200); if (await page.evaluate(() => window.scrollY) > 50) fails.push(`${id}: back-to-top arrow did not scroll up`); }
  for (const b of await page.locator('.vplay').all()) {
    await b.scrollIntoViewIfNeeded(); await b.click(); await page.waitForTimeout(500);
    if (!/Stop/.test(await b.innerText())) fails.push(`${id}: visual Play did not start`);
    await b.click(); await page.waitForTimeout(100);
  }
  if (await page.locator('.xall').count()) {
    await page.locator('.xall').first().click();
    const shut = await page.locator('details.th:not([open])').count();
    if (shut) fails.push(`${id}: Expand all left ${shut} theory card(s) closed`);
    const empty = await page.evaluate(() => [...document.querySelectorAll('.thb .mono[id]')].filter(e => !e.textContent.trim()).map(e => e.id));
    if (empty.length) fails.push(`${id}: theory numbers not filled: ${empty.join(', ')}`);
    await page.locator('.xall').first().click();
  }
  const here = path.dirname(path.join(SITE, href));
  for (const a of await page.locator('a[href]').all()) {
    const h = (await a.getAttribute('href')).split('#')[0];
    if (h && !/^https?:/.test(h) && !fs.existsSync(path.resolve(here, h))) fails.push(`${id}: broken link ${h}`);
  }

  const inputs = await page.locator('.lab input[type=range]').all();
  const picks = await page.locator('.lab [data-pick]').all();
  for (let t = 0; t < 30; t++) {
    if (picks.length) await picks[t % picks.length].click();
    for (const inp of inputs) {
      const [lo, hi, st] = await inp.evaluate(e => [+e.min, +e.max, +e.step]);
      const v = t === 0 ? (Math.abs(lo) === Math.abs(hi) && (await inp.getAttribute('id')).includes('-w') ? 0 : lo)
        : lo + Math.round(Math.random() * (hi - lo) / st) * st;
      await inp.fill(v.toFixed(1));
    }
    await check(`state ${t}`);
  }
  await page.waitForTimeout(2600);
  const faded = await page.evaluate(() => [...document.querySelectorAll('button')]
    .filter(b => !b.disabled && b.offsetParent && +getComputedStyle(b).opacity < 0.5).map(b => b.id || b.textContent.trim()));
  if (faded.length) fails.push(`${id}: buttons faded out: ${faded.join(', ')}`);
  await page.locator('.lab').screenshot({ path: path.join(shots, `${id}-lab.png`) , animations: 'disabled', timeout: 8000 }).catch(() => {});
  const w = await page.evaluate(() => document.documentElement.scrollWidth);
  if (w > 390) fails.push(`${id}: ${w}px wide after slider changes`);
  // laptop layout: every two-column card must really use both columns
  const desk = await newPage({ viewport: { width: 1366, height: 768 } });
  if (process.env.GA_NOFONTS) await desk.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await desk.goto(pathToFileURL(path.join(SITE, href)).href, { waitUntil: 'domcontentloaded' });
  await desk.waitForTimeout(600);
  const layout = await desk.evaluate(() => [...document.querySelectorAll('.slope, .lab')].map((c, i) => {
    const r = c.getBoundingClientRect(), kids = [...c.children].filter(k => k.getClientRects().length && k.getBoundingClientRect().height > 0);
    const left = kids.filter(k => k.getBoundingClientRect().left < r.left + r.width * 0.4).length;
    const right = kids.filter(k => k.getBoundingClientRect().right > r.right - r.width * 0.4).length;
    return { i, cls: c.className, left, right };
  }).filter(x => !x.left || !x.right));
  const bare = await desk.evaluate(() => [...document.querySelectorAll('.slope')].map((c, i) => c.querySelector('input[type=range]') ? -1 : i).filter(i => i >= 0));
  // laptop: the lab (visual, controls, step card) fits one 768px screen, both columns end together, symbol cards stay compact
  const fitL = await desk.evaluate(() => {
    const lab = document.querySelector('.lab'), L = lab.querySelector('.left'), R = lab.querySelector('.right'), card = document.getElementById('stepCard');
    const h = e => e ? Math.round(e.getBoundingClientRect().height) : 0;
    return { left: h(L), right: h(R), card: card ? Math.round(card.getBoundingClientRect().bottom - lab.getBoundingClientRect().top) : -1,
      sym: Math.max(0, ...[...document.querySelectorAll('.sym')].map(h)) };
  });
  if (fitL.left > 700) fails.push(`${id}: lab is ${fitL.left}px tall on a laptop, more than one screen`);
  if (fitL.card < 0 || fitL.card > 720) fails.push(`${id}: step card is not inside the first laptop screen of the lab`);
  if (Math.min(fitL.left, fitL.right) < 0.85 * Math.max(fitL.left, fitL.right)) fails.push(`${id}: lab columns end ${Math.abs(fitL.left - fitL.right)}px apart on a laptop, leaving an empty gap`);
  // the main visual must grow until it fills the column or the lab fills the screen, never sit small with space around it
  const viz = await desk.evaluate(() => { const L = document.querySelector('.lab .left'), v = L && L.querySelector('.viz'); if (!v) return null;
    const r = v.getBoundingClientRect(); return { vw: r.width, vh: r.height, cw: L.getBoundingClientRect().width - 32, lh: L.getBoundingClientRect().height }; });
  if (!viz) fails.push(`${id}: the lab's main visual is not marked .viz`);
  else if (viz.vw / viz.vh > 1.05 && viz.vw < 0.78 * viz.cw) fails.push(`${id}: lab visual is only ${Math.round(viz.vw)}px of a ${Math.round(viz.cw)}px column: make it wider, not taller`);
  else if (viz.vw < 0.95 * viz.cw && viz.lh < 640) fails.push(`${id}: lab visual is only ${Math.round(viz.vw)}px wide in a ${Math.round(viz.cw)}px column while the lab has room to grow`);
  if (fitL.sym > 140) fails.push(`${id}: a symbol card is ${fitL.sym}px tall on a laptop (max 140)`);
  for (const i of bare) fails.push(`${id}: visual card #${i} below the lab has no sliders`);
  for (const x of layout) fails.push(`${id}: on a laptop the "${x.cls}" card #${x.i} leaves its ${x.left ? 'right' : 'left'} column empty`);
  await desk.close();
  console.log(`${id}: checked defaults, play and 30 slider states, laptop layout`);
}
await browser.close();
console.log(fails.length ? `FAIL (${fails.length})\n` + fails.join('\n\n') : `PASS: ${lessons.length} lesson(s)`);
process.exit(fails.length ? 1 : 0);
