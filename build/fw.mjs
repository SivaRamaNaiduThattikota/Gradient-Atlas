// Runs a lesson's TensorFlow and PyTorch code on this machine for every slider state the lesson
// allows, and stores what it printed in lessons/data/<lesson>.fw.js. The page shows that output,
// and the gate checks it line by line against the NumPy code it runs in Pyodide.
// usage: node build/fw.mjs lessons/6-2-framework-mlp.html     (needs Python with tensorflow and torch)
import { createRequire } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TOOLS = process.env.GA_TOOLS || 'C:/Users/THATTSR/Downloads/VSCode';
const { chromium } = createRequire(TOOLS + '/build-tools/pw/package.json')('playwright-core');
const lesson = process.argv[2];
if (!lesson) { console.log('usage: node build/fw.mjs lessons/<lesson>.html'); process.exit(1); }

const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const page = await browser.newPage();
await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
await page.goto(pathToFileURL(path.join(SITE, lesson)).href, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => typeof window.__fw === 'object', null, { timeout: 20000 });
const jobs = await page.evaluate(() => __fw.jobs());   // [{ key, code, hash }]
await browser.close();
console.log(`${jobs.length} runs to do`);

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ga-fw-'));
fs.writeFileSync(path.join(tmp, 'jobs.json'), JSON.stringify(jobs.map(({ key, code }) => ({ key, code }))));
const r = spawnSync('python', [path.join(SITE, 'build', 'fw_run.py'), path.join(tmp, 'jobs.json'), path.join(tmp, 'out.json')],
  { stdio: 'inherit', env: { ...process.env, PYTHONUTF8: '1', TF_CPP_MIN_LOG_LEVEL: '3' } });
if (r.status !== 0) { console.log('python failed'); process.exit(1); }
const out = JSON.parse(fs.readFileSync(path.join(tmp, 'out.json'), 'utf8'));

const name = path.basename(lesson, '.html'), dir = path.join(SITE, 'lessons', 'data');
fs.mkdirSync(dir, { recursive: true });
const lines = jobs.map(j => `  ${JSON.stringify(j.key)}: { hash: ${JSON.stringify(j.hash)}, out: ${JSON.stringify(out[j.key])} },`);
fs.writeFileSync(path.join(dir, `${name}.fw.js`),
  `// written by build/fw.mjs: what the TensorFlow and PyTorch code printed for each slider state\nwindow.FWOUT = {\n${lines.join('\n')}\n};\n`);
const errs = jobs.filter(j => /^ERROR/m.test(out[j.key]));
console.log(`wrote lessons/data/${name}.fw.js${errs.length ? `, ${errs.length} runs failed, first: ${errs[0].key}\n${out[errs[0].key]}` : ''}`);
