// Shared pieces for the ML-algorithm lessons (Part 10 on): number helpers, the lab markup,
// the formula-card pictures, the code tables and the derivation card.
window.ML = (() => {
  const { py, show } = GA;
  const f1 = v => v.toFixed(1);
  const sh = dg => v => (Number.isFinite(v) ? show(v, dg) : 'nan');
  const pf = (v, dg) => (Number.isNaN(v) ? 'nan' : v === Infinity ? 'inf' : v === -Infinity ? '-inf' : py(v, dg));
  const C = { A: '#ffc53d', B: '#70b8ff', C: '#d19dff', W: '#edeef0', R: '#e5484d', G: '#71d083' };
  // numpy's pairwise sum of a contiguous float64 array (8 running sums for 8 to 128 items)
  function npsum(a) {
    const n = a.length;
    if (n < 8) { let r = 0; for (const v of a) r += v; return r; }
    if (n > 128) { const h = Math.floor(n / 2) - (Math.floor(n / 2) % 8); return npsum(a.slice(0, h)) + npsum(a.slice(h)); }
    const r = a.slice(0, 8); let i = 8; for (; i < n - (n % 8); i += 8) for (let j = 0; j < 8; j++) r[j] += a[i + j];
    let res = ((r[0] + r[1]) + (r[2] + r[3])) + ((r[4] + r[5]) + (r[6] + r[7])); for (; i < n; i++) res += a[i]; return res;
  }
  // LAPACK's LU with partial pivoting and the two triangular solves, as np.linalg.solve does it
  function solveN(A0, b0) {
    const n = b0.length, A = A0.map(r => [...r]), b = [...b0];
    for (let j = 0; j < n; j++) {
      let p = j; for (let i = j + 1; i < n; i++) if (Math.abs(A[i][j]) > Math.abs(A[p][j])) p = i;
      if (p !== j) { [A[p], A[j]] = [A[j], A[p]]; [b[p], b[j]] = [b[j], b[p]]; }
      if (A[j][j] !== 0) { const r = 1 / A[j][j]; for (let i = j + 1; i < n; i++) A[i][j] *= r; }
      for (let k = j + 1; k < n; k++) { const t = -A[j][k]; for (let i = j + 1; i < n; i++) A[i][k] = A[i][k] + A[i][j] * t; }
    }
    for (let k = 0; k < n; k++) if (b[k] !== 0) for (let i = k + 1; i < n; i++) b[i] = b[i] - b[k] * A[i][k];
    for (let k = n - 1; k >= 0; k--) if (b[k] !== 0) { b[k] = b[k] / A[k][k]; for (let i = 0; i < k; i++) b[i] = b[i] - b[k] * A[i][k]; }
    return b;
  }
  function arrowS(x1, y1, x2, y2, col, wd = 2.5) {
    const L = Math.hypot(x2 - x1, y2 - y1); if (L < 3) return '';
    const ux = (x2 - x1) / L, uy = (y2 - y1) / L, hd = Math.min(9, L * 0.5);
    return `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2 - ux * hd * 0.8)}" y2="${f1(y2 - uy * hd * 0.8)}" stroke="${col}" stroke-width="${wd}"/><polygon points="${f1(x2)},${f1(y2)} ${f1(x2 - ux * hd - uy * hd * 0.55)},${f1(y2 - uy * hd + ux * hd * 0.55)} ${f1(x2 - ux * hd + uy * hd * 0.55)},${f1(y2 - uy * hd - ux * hd * 0.55)}" fill="${col}"/>`;
  }
  const uid = p => p + Math.random().toString(36).slice(2, 8);
  // an equal-scale box: data range [lo, hi] on both axes fitted into [l, r] x [t, b]
  function frame([l, r, t, b], [x0, x1, y0, y1]) {
    const u = Math.max((x1 - x0) / (r - l), (y1 - y0) / (b - t)), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const A0 = cx - u * (r - l) / 2, B0 = cy - u * (b - t) / 2, cl = v => Math.max(-3000, Math.min(3000, v));
    return { X: a => cl(l + (a - A0) / u), Y: c => cl(b - (c - B0) / u), u, inv: (px, py) => [A0 + (px - l) * u, B0 + (b - py) * u], range: [A0, A0 + u * (r - l), B0, B0 + u * (b - t)] };
  }
  function box([l, r, t, b]) { const id = uid('c'); return [`<rect x="${l}" y="${t}" width="${r - l}" height="${b - t}" fill="#0d1520" stroke="#26292e"/><clipPath id="${id}"><rect x="${l}" y="${t}" width="${r - l}" height="${b - t}"/></clipPath><g clip-path="url(#${id})">`, '</g>']; }
  const esc = GA.esc;
  function codex(CX) {
    const row = ([c, w, f]) => `<tr><td><code>${esc(c)}</code></td><td>${w}</td><td class="cf">${f ? `(${f})` : ''}</td></tr>`;
    for (const [id, rows] of [['cxNumpy', CX.numpy], ['cxSklearn', CX.sklearn]]) document.getElementById(id).innerHTML = '<tr><th>line</th><th>what it does</th><th>formula</th></tr>' + rows.map(row).join('');
  }
  function thumbs(pics) {
    document.querySelectorAll('#fsheet .fcard').forEach((c, i) => {
      let s = c.querySelector('svg.fthumb');
      if (!s) { s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'plot fthumb'); s.setAttribute('viewBox', '0 0 166 100'); s.setAttribute('aria-hidden', 'true'); c.appendChild(s); }
      s.innerHTML = pics[i] || '';
    });
  }
  const noText = s => s.replace(/<text[^>]*>[^<]*<\/text>/g, '');
  // the derivation card: one picture per step, its equation, code and reasoning beside it
  function derCard({ der, draw, rows, ms = 16000, words = 'lab' }) {
    const st = { k: 0 }, n = v => `<span class="n">${v}</span>`;
    const render = () => {
      document.getElementById('der').innerHTML = draw(st.k);
      const [name, f, eq, cd, why] = der[st.k];
      document.getElementById('cSentence').innerHTML = `Step ${n(st.k + 1)} of ${der.length}: <mark>${name.toLowerCase()}</mark>, formula ${n(f)}.`;
      document.getElementById('dstep').innerHTML = `<p class="feq">${eq}</p><code>${esc(cd)}</code><p>${typeof why === 'function' ? why() : why}</p>`;
      document.getElementById('dpills').innerHTML = der.map((d, i) => `<button class="chip-b" data-ds="${i}" aria-pressed="${i === st.k}" title="${d[0]}">${i + 1}</button>`).join('');
    };
    document.getElementById('dpills').addEventListener('click', e => { const b = e.target.closest('[data-ds]'); if (b) { st.k = +b.dataset.ds; render(); } });
    GA.stepper('cPlay', { ms, steps: der.length - 1, frame: t => { st.k = Math.round(t * (der.length - 1)); render(); }, end: () => {}, note: () => ({ title: der[st.k][0], rows: rows(st.k), text: `The numbers for this step, with the ${words}'s data.` }) });
    return { render, st };
  }
  // the lab: picture, read-outs, controls, the math, step card, tools, code, terminal and table
  function labHTML(o) {
    const ro = o.readouts.map(([t, id], i) => `<div class="${i === 2 ? 'mse' : 'mae'}"><span>${t}</span><b id="${id}"></b>${i === 2 ? `<i id="${id}G"></i>` : ''}</div>`).join('');
    const tools = o.tools.map(t => `<li>${t}</li>`).join('');
    return `<div class="lab lab2">
  <div class="left card">
    <p class="sentence" id="sentence" aria-live="polite"></p>
    <div class="stage"><svg class="plot plane viz big" id="viz" style="--voff:470px;--vasp:2.05" viewBox="0 0 820 400" role="img" aria-label="${o.vizLabel}"></svg></div>
    <div class="lossro mini">${ro}</div>
    <div class="ctrl" style="margin-top:12px"><button class="primary" id="play">Play</button><button id="prev" aria-label="Previous step">‹</button><button id="next" aria-label="Next step">›</button><button id="reset" class="ghost" aria-label="Reset to the starting values">↺ Reset</button><div class="dots" id="dots"></div></div>
    <div class="sliders two" id="sliders" style="margin-top:12px"></div>
    ${o.extraLeft || ''}
  </div>
  <div class="right"><div class="rin">
    <div class="math" id="math" aria-label="${o.mathLabel}"></div>
    <div class="stepcard" id="stepCard" aria-live="polite"><div class="sc-h" id="stepHead"></div><div class="sc-b" id="stepBody"></div></div>
    <details class="allsteps" id="allSteps"><summary>All 8 steps</summary><ol class="steps" id="steps" aria-label="Every step and what it gives"></ol></details>
    <div class="tools">
      <div class="tabs" role="tablist"><button role="tab" class="tab-b" data-tab="t-pred" aria-selected="true">Predict</button><button role="tab" class="tab-b" data-tab="t-nudge" aria-selected="false">Nudge</button><button role="tab" class="tab-b" data-tab="t-break" aria-selected="false">Break it</button><button class="i-btn" data-note="n-tools" aria-label="What these tools are for">i</button></div>
      <div class="i-note" id="n-tools" hidden><span class="t">How to use the lab</span><ul>${tools}</ul></div>
      <div class="tab-p" id="t-pred" role="tabpanel"><p class="muted">${o.pred.hint}</p><div class="tool-row" id="predIdle"><button class="ghost" id="predStart">${o.pred.btn}</button></div><div class="tool-row" id="predAsk" hidden><label for="guess" class="muted">${o.pred.label}</label><input class="numin wide" id="guess" type="number" step="${o.pred.step || 0.01}" placeholder="0.00"><button class="primary" id="predReveal">Reveal</button></div><p class="live" id="predOut" aria-live="polite"></p></div>
      <div class="tab-p" id="t-nudge" role="tabpanel" hidden><p class="muted">${o.nudge.hint}</p><div class="tool-row"><button class="primary" id="nudgeGo">${o.nudge.btn}</button><button class="ghost" id="nudgeUndo" hidden>↺ Undo nudge</button></div><div class="nudge-out" id="nudgeOut" aria-live="polite"></div></div>
      <div class="tab-p" id="t-break" role="tabpanel" hidden><p class="muted">${o.breakHint}</p><div class="tool-row">${o.breaks.map(([id, t]) => `<button class="ghost brk" id="${id}">${t}</button>`).join('')}<button class="ghost" id="brkUndo" hidden>Undo</button></div><p class="live" id="brkOut" aria-live="polite"></p></div>
    </div>
    <div class="editor" id="editor">
      <div class="bar"><span class="tab" id="codetab">${o.file}</span><span class="impl" id="fpick" role="group" aria-label="Write it with"></span><span class="sp"></span><button id="edit">Edit</button><button class="i-btn" data-note="n-code" aria-label="About this code">i</button></div>
      <div class="i-note" id="n-code" hidden><span class="t">Reading this code</span><p>${o.codeNote || 'Every line is explained in section 7, next to the formula it computes.'}</p></div>
      <pre id="code"></pre><textarea id="area" hidden spellcheck="false" autocapitalize="off" aria-label="Edit the Python code"></textarea>
    </div>
    <div class="term">
      <div class="bar"><span>Terminal</span><span class="sp"></span><button id="runpy">Run in real Python</button><button class="i-btn" data-note="n-py" aria-label="How the real Python works">i</button></div>
      <div class="i-note" id="n-py" hidden><span class="t">How "Run in real Python" works</span><ul><li><b>Pyodide is Python compiled to WebAssembly</b>, running inside the page with NumPy, and with scikit-learn when the code imports it (about 10 MB more the first time).</li><li><b>It runs the exact code in the editor</b> and compares the output with the terminal line by line.</li></ul><p><b>Checked before publishing too:</b> the build runs both versions for the starting values and 30 random settings.</p></div>
      <pre id="term"></pre><div class="check" id="check">Numbers above are computed live. Press "Run in real Python" to check them yourself.</div>
    </div>
    <div class="card"><h3 style="display:flex;justify-content:space-between;align-items:center">${o.tblTitle} <button class="i-btn" data-note="n-tbl" aria-label="About the table">i</button></h3><div class="i-note" id="n-tbl" hidden><span class="t">Why a table?</span><p>${o.tblNote}</p></div><div class="tblwrap"><table id="tbl"></table></div></div>
  </div></div>
</div>`;
  }
  // the NumPy | scikit-learn toggle in the editor bar
  function implPick(S, K, key = 'impl', id = 'fpick', items = [['numpy', 'NumPy'], ['sklearn', 'scikit-learn']]) {
    const el = document.getElementById(id);
    el.innerHTML = items.map(([k, t]) => `<button class="chip-b" data-pick="${k}" aria-pressed="false">${t}</button>`).join('');
    el.addEventListener('click', e => { const b = e.target.closest('[data-pick]'); if (!b || b.dataset.pick === S[key]) return; K.markGhost(); S[key] = b.dataset.pick; K.changed(); });
    return () => { for (const b of el.querySelectorAll('[data-pick]')) b.setAttribute('aria-pressed', String(b.dataset.pick === S[key])); };
  }
  function ghostLabel(id, txt) { const g = document.getElementById(id); g.textContent = txt; g.classList.remove('ghost-t'); void g.offsetWidth; if (txt) g.classList.add('ghost-t'); }
  // a seeded random generator, for made-up data that is the same on every visit
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // the SVM dual, as libsvm solves it: min ½αᵀQα − Σα, 0 ≤ α ≤ C, Σ yα = 0, Q = yyᵀ∘K.
  // Pairs of the most violating α are optimised exactly until the gap is ~0; the intercept
  // follows libsvm's rule (average over free α, else the middle of the feasible range).
  function svmDual(Kf, y, C) {
    const n = y.length, a = Array(n).fill(0), G = Array(n).fill(-1), Q = (i, j) => y[i] * y[j] * Kc[i][j], Kc = [];
    for (let i = 0; i < n; i++) { Kc.push([]); for (let j = 0; j < n; j++) Kc[i].push(Math.fround(Kf(i, j))); }   // libsvm caches Q in float32
    const up = t => (y[t] > 0 ? a[t] < C : a[t] > 0), low = t => (y[t] > 0 ? a[t] > 0 : a[t] < C);
    for (let it = 0; it < 200000; it++) {
      let i = -1, j = -1, m = -Infinity, M = Infinity;
      for (let t = 0; t < n; t++) { const v = -y[t] * G[t]; if (up(t) && v > m) { m = v; i = t; } if (low(t) && v < M) { M = v; j = t; } }
      if (i < 0 || j < 0 || m - M < 1e-13) break;
      const eta = Math.max(Kc[i][i] + Kc[j][j] - 2 * Kc[i][j], 1e-12);
      let t = (m - M) / eta;
      const lo = [], hi = [];   // α_i + y_i t in [0, C], α_j − y_j t in [0, C]
      if (y[i] > 0) hi.push(C - a[i]); else hi.push(a[i]);
      if (y[j] > 0) hi.push(a[j]); else hi.push(C - a[j]);
      t = Math.min(t, ...hi); void lo;
      const di = y[i] * t, dj = -y[j] * t;
      a[i] += di; a[j] += dj;
      for (const [k, v] of [[i, a[i]], [j, a[j]]]) { if (v < 1e-10 * C) a[k] = 0; else if (v > C * (1 - 1e-10)) a[k] = C; }
      for (let k = 0; k < n; k++) G[k] += Q(k, i) * di + Q(k, j) * dj;
    }
    let ub = Infinity, lb = -Infinity, sum = 0, nf = 0;
    for (let i = 0; i < n; i++) { const yG = y[i] * G[i]; if (a[i] >= C) { if (y[i] < 0) ub = Math.min(ub, yG); else lb = Math.max(lb, yG); } else if (a[i] <= 0) { if (y[i] > 0) ub = Math.min(ub, yG); else lb = Math.max(lb, yG); } else { nf++; sum += yG; } }
    const rho = nf ? sum / nf : (ub + lb) / 2;
    return { a, b: -rho, nsv: a.filter(v => v > 1e-9 * C).length, free: nf, f: x => { let s = -rho; for (let i = 0; i < n; i++) if (a[i]) s += a[i] * y[i] * x(i); return s; } };
  }
  return { f1, sh, pf, C, npsum, svmDual, solveN, arrowS, uid, frame, box, codex, thumbs, noText, derCard, labHTML, implPick, ghostLabel, rng };
})();
