// Builds formulas.html: the key formula of every lesson, taken from its definition card.
// usage: node build/cheatsheet.mjs   (run again after changing a lesson's definition)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const win = {};
new Function('window', fs.readFileSync(path.join(SITE, 'roadmap.js'), 'utf8'))(win);

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
function formula(href) {
  const html = fs.readFileSync(path.join(SITE, href), 'utf8');
  const sheet = [...html.matchAll(/<div class="fn">(\d+)<\/div><div><h3>([^<]*)<\/h3><p class="feq">([\s\S]*?)<\/p>/g)];
  if (sheet.length) return sheet.map(([, n, name, eq]) => `<span class="fx-n">(${n})</span> ${name}: <code>${eq.trim()}</code>`).join('<br>');
  const card = html.match(/<div class="card defn">([\s\S]*?)<\/div>/);
  if (!card) throw new Error(`${href}: no definition card`);
  const lines = [...card[1].matchAll(/<p class="muted">([\s\S]*?)<\/p>/g)].map(m => m[1].trim());
  if (!lines.length) throw new Error(`${href}: no formula line in the definition card`);
  return lines[lines.length - 1];
}

const parts = win.ROADMAP.map(p => {
  const rows = p.lessons.filter(l => l[3]).map(([id, title, what, href]) => `
    <div class="fx-row"><a class="fx-id" href="${href}">${id}</a><div><a class="fx-t" href="${href}">${esc(title)}</a><span class="fx-w">${esc(what)}</span><p class="fx-f">${formula(href)}</p></div></div>`).join('');
  return `
<section class="part fx-part" id="part-${p.part}">
  <div class="pn">Part ${p.part}</div>
  <h3>${p.title} <em>${p.accent}</em></h3>${rows}
</section>`;
}).join('');

const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Formula sheet · Gradient Atlas</title>
<meta name="description" content="The key formula of every Gradient Atlas lesson on one page, each linked to the lesson that explains it.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/site.css">
<script src="assets/boot.js"></script>
<style>
.fx-row { display: grid; grid-template-columns: 46px 1fr; gap: 12px; padding: 12px 0; border-bottom: 1px solid var(--line); }
.fx-id { font: 600 calc(13px * var(--ts)) var(--mono); color: var(--amber-9); text-decoration: none; padding-top: 2px; }
.fx-t { font-weight: 600; color: var(--slate-12); text-decoration: none; margin-right: 8px; }
.fx-t:hover, .fx-id:hover { text-decoration: underline; }
.fx-w { color: var(--slate-9); font-size: calc(14px * var(--ts)); }
.fx-f { margin: 6px 0 0; color: var(--slate-11); overflow-wrap: anywhere; }
.fx-f code { font-size: calc(14px * var(--ts)); line-height: 1.9; }
.fx-n { font: 600 calc(12px * var(--ts)) var(--mono); color: var(--amber-9); }
.fx-jump { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
.fx-jump a { font: 600 calc(12px * var(--ts)) var(--mono); color: var(--navy-11); border: 1px solid var(--line2); border-radius: 999px; padding: 4px 12px; text-decoration: none; }
@media print { body { background: #fff; color: #000; } .top, .fx-jump, .note { display: none; } .fx-f code { background: none; color: #000; } a { color: #000; } }
</style>
</head>
<body>
<div class="wrap">
<header class="top">
  <a class="brand" href="index.html">
    <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><path d="M2 5 Q13 34 24 5" fill="none" stroke="#ffc53d" stroke-width="2.2" stroke-linecap="round"/><circle cx="13" cy="15.6" r="3.4" fill="#edeef0"/></svg>
    Gradient <em>Atlas</em>
  </a>
  <a class="crumb" href="index.html#map">All lessons ›</a>
</header>

<section class="hero">
  <div class="kicker">Formula sheet</div>
  <h1>Every formula, <em>one page</em></h1>
  <p class="lede">The key formula of each lesson, taken from its definition card. Tap a lesson to see the formula move. It prints cleanly too, if you want it on paper next to you.</p>
  <div class="fx-jump">${win.ROADMAP.map(p => `<a href="#part-${p.part}">Part ${p.part}</a>`).join('')}<a href="glossary.html">Glossary ›</a><a href="quiz.html">Review quiz ›</a></div>
</section>
${parts}
<p class="note">Gradient Atlas · built by Siva Rama Naidu Thattikota. Generated from the lessons by build/cheatsheet.mjs.</p>
</div>
<script src="roadmap.js"></script>
<script src="assets/lab.js"></script>
<script>GA.menu(null, ''); GA.notes();</script>
</body>
</html>
`;
fs.writeFileSync(path.join(SITE, 'formulas.html'), page);
console.log('formulas.html:', win.ROADMAP.flatMap(p => p.lessons).filter(l => l[3]).length, 'lessons');
