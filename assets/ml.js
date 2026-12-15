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
  // scikit-learn's DecisionTreeClassifier, step for step: float32 features, the xorshift feature order
  // of its BestSplitter (seed from RandomState(random_state)), the proxy impurity, depth-first growth,
  // and minimal cost-complexity pruning. Two classes. Returns nodes in sklearn's order.
  function sklTree(X0, y, o = {}) {
    const maxDepth = o.maxDepth ?? Infinity, minLeaf = o.minLeaf ?? 1, crit = o.crit || 'gini', ccp = o.ccp || 0, W = o.weights || null, maxF = o.maxFeatures || X0[0].length;
    const X = X0.map(r => r.map(Math.fround)), n = X.length, d = X[0].length, K = o.nClasses || 2, EPS = 2.220446049250313e-16, FT = 1e-7;
    let rs = (o.seed ?? 209652396) >>> 0;
    const randr = () => { if (rs === 0) rs = 1; rs = (rs ^ (rs << 13)) >>> 0; rs = (rs ^ (rs >>> 17)) >>> 0; rs = (rs ^ (rs << 5)) >>> 0; return rs % 2147483648; };
    const randInt = (lo, hi) => lo + randr() % (hi - lo);
    const lg = v => Math.log(v) / Math.log(2);
    const imp = (cnt, w) => { if (crit === 'gini') { let sq = 0; for (let c = 0; c < K; c++) sq += cnt[c] * cnt[c]; return 0 + (1 - sq / (w * w)); } let e = 0; for (let c = 0; c < K; c++) { let ck = cnt[c]; if (ck > 0) { ck /= w; e -= ck * lg(ck); } } return 0 + e; };
    const samples = [...Array(n).keys()].filter(i => !W || W[i] !== 0), features = [...Array(d).keys()], constF = Array(d).fill(0), nodes = [], ns = samples.length, wt = i => (W ? W[i] : 1);
    const counts = (a, b) => { const c = Array(K).fill(0); for (let i = a; i < b; i++) c[y[samples[i]]] += wt(samples[i]); return c; }, wsum = (a, b) => { let s = 0; for (let i = a; i < b; i++) s += wt(samples[i]); return s; };
    function split(start, end, impurity, nKnown) {
      let fi = d, nDrawn = 0, nFound = 0, nTotal = nKnown, nVis = 0, best = { pos: end, proxy: -Infinity };
      while (fi > nTotal && (nVis < maxF || nVis <= nFound + nDrawn)) {
        nVis++;
        let fj = randInt(nDrawn, fi - nFound);
        if (fj < nKnown) { [features[nDrawn], features[fj]] = [features[fj], features[nDrawn]]; nDrawn++; continue; }
        fj += nFound;
        const f = features[fj], idx = samples.slice(start, end).sort((a, b) => X[a][f] - X[b][f]);
        for (let i = start; i < end; i++) samples[i] = idx[i - start];
        const Xf = idx.map(i => X[i][f]);
        if (Xf[end - start - 1] <= Xf[0] + FT) { [features[fj], features[nTotal]] = [features[nTotal], features[fj]]; nFound++; nTotal++; continue; }
        fi--; [features[fi], features[fj]] = [features[fj], features[fi]];
        const tot = counts(start, end), L = Array(K).fill(0), wn = wsum(start, end); let p = 0, pPrev;
        while (p < end - start) {
          pPrev = p; p++; while (p < end - start && Xf[p] <= Xf[p - 1] + FT) p++;
          if (p >= end - start) break;
          for (let i = pPrev; i < p; i++) {} // counts are updated below from start
          const nl = p, nr = end - start - p;
          if (nl < minLeaf || nr < minLeaf) continue;
          let wl = 0; for (let c = 0; c < K; c++) L[c] = 0; for (let i = 0; i < p; i++) { L[y[idx[i]]] += wt(idx[i]); wl += wt(idx[i]); }
          const wr = wn - wl, R = tot.map((v, c) => v - L[c]), proxy = -wr * imp(R, wr) - wl * imp(L, wl);
          if (proxy > best.proxy) { let th = Xf[pPrev] / 2 + Xf[p] / 2; if (th === Xf[p] || !Number.isFinite(th)) th = Xf[pPrev]; best = { pos: start + p, proxy, f, th }; }
        }
      }
      if (best.pos < end) {
        let pe = end, q = start;
        while (q < pe) { if (X[samples[q]][best.f] <= best.th) q++; else { pe--; [samples[q], samples[pe]] = [samples[pe], samples[q]]; } }
        const Lc = counts(start, best.pos), Rc = counts(best.pos, end), wL = wsum(start, best.pos), wR = wsum(best.pos, end), wN = wL + wR;
        best.iL = imp(Lc, wL); best.iR = imp(Rc, wR);
        best.impv = (wN / wsum(0, ns)) * (impurity - (wR / wN) * best.iR - (wL / wN) * best.iL);
      }
      for (let i = 0; i < nKnown; i++) features[i] = constF[i];
      for (let i = nKnown; i < nKnown + nFound; i++) constF[i] = features[i];
      best.nConst = nTotal;
      return best;
    }
    const stack = [{ start: 0, end: ns, depth: 0, parent: -1, left: false, impurity: NaN, nConst: 0 }];
    let first = true;
    while (stack.length) {
      const nd = stack.pop(), nn = nd.end - nd.start;
      let leaf = nd.depth >= maxDepth || nn < 2 || nn < 2 * minLeaf;
      if (first) { nd.impurity = imp(counts(0, ns), wsum(0, ns)); first = false; }
      leaf = leaf || nd.impurity <= EPS;
      let sp = null;
      if (!leaf) { sp = split(nd.start, nd.end, nd.impurity, nd.nConst); leaf = sp.pos >= nd.end || sp.impv + EPS < 0; }
      const id = nodes.length, cnt = counts(nd.start, nd.end);
      nodes.push({ id, parent: nd.parent, depth: nd.depth, n: nn, w: wsum(nd.start, nd.end), cnt, impurity: nd.impurity, leaf, f: leaf ? -1 : sp.f, th: leaf ? NaN : sp.th, l: -1, r: -1 });
      if (nd.parent >= 0) { if (nd.left) nodes[nd.parent].l = id; else nodes[nd.parent].r = id; }
      if (!leaf) { stack.push({ start: sp.pos, end: nd.end, depth: nd.depth + 1, parent: id, left: false, impurity: sp.iR, nConst: sp.nConst }); stack.push({ start: nd.start, end: sp.pos, depth: nd.depth + 1, parent: id, left: true, impurity: sp.iL, nConst: sp.nConst }); }
    }
    if (ccp > 0) pruneCCP(nodes, ccp, wsum(0, ns));
    return treeAPI(nodes, X0);
  }
  function pruneCCP(nodes, ccp, n) {
    const r = nodes.map(t => t.impurity * t.w / n);
    const live = t => !t.cut;
    for (;;) {
      const leavesOf = i => { const t = nodes[i]; return t.leaf ? [i] : [...leavesOf(t.l), ...leavesOf(t.r)]; };
      let best = Infinity, bi = -1;
      for (const t of nodes) { if (!live(t) || t.leaf) continue; const L = leavesOf(t.id), a = (r[t.id] - L.reduce((s, i) => s + r[i], 0)) / (L.length - 1); if (a < best) { best = a; bi = t.id; } }
      if (bi < 0 || ccp < best) break;
      const kill = i => { const t = nodes[i]; if (!t.leaf) { kill(t.l); kill(t.r); nodes[t.l].cut = nodes[t.r].cut = true; } };
      kill(bi); nodes[bi].leaf = true;
    }
  }
  function treeAPI(nodes, X0) {
    const live = nodes.filter(t => !t.cut), predictNode = x => { let t = nodes[0]; while (!t.leaf) t = Math.fround(x[t.f]) <= t.th ? nodes[t.l] : nodes[t.r]; return t; };
    const cls = t => t.cnt.indexOf(Math.max(...t.cnt));
    return { nodes, live, leaves: live.filter(t => t.leaf).length, depth: Math.max(...live.map(t => t.depth)), leafOf: predictNode, predict: x => cls(predictNode(x)), proba: x => { const t = predictNode(x), s = t.cnt.reduce((a, b) => a + b, 0); return t.cnt.map(v => v / s); } };
  }
  // NumPy's legacy RandomState (MT19937) and its randint, enough to follow scikit-learn's forests
  function RandomState(seed) {
    const mt = new Uint32Array(624); let mti = 624;
    mt[0] = seed >>> 0; for (let i = 1; i < 624; i++) { const x = mt[i - 1] ^ (mt[i - 1] >>> 30); mt[i] = ((((x & 0xffff0000) >>> 16) * 1812433253) << 16) + (x & 0x0000ffff) * 1812433253 + i; }
    const next = () => {
      if (mti >= 624) { for (let k = 0; k < 624; k++) { const yv = (mt[k] & 0x80000000) | (mt[(k + 1) % 624] & 0x7fffffff); mt[k] = mt[(k + 397) % 624] ^ (yv >>> 1) ^ (yv & 1 ? 0x9908b0df : 0); } mti = 0; }
      let yv = mt[mti++]; yv ^= yv >>> 11; yv ^= (yv << 7) & 0x9d2c5680; yv ^= (yv << 15) & 0xefc60000; yv ^= yv >>> 18; return yv >>> 0;
    };
    const randint = (lo, hi) => { const rng = hi - lo - 1; if (rng === 0) return lo; let mask = rng; mask |= mask >>> 1; mask |= mask >>> 2; mask |= mask >>> 4; mask |= mask >>> 8; mask |= mask >>> 16; mask >>>= 0; let v; do v = (next() & mask) >>> 0; while (v > rng); return lo + v; };
    // random_sample (genrand_res53), as RandomState.uniform uses it
    const random = () => { const a = next() >>> 5, b = next() >>> 6; return (a * 67108864 + b) / 9007199254740992; };
    return { next, randint, random };
  }
  // scikit-learn's RandomForestClassifier: per-tree seeds, bootstrap counts as weights, max_features per node
  function sklForest(X, y, o = {}) {
    const n = X.length, rs = RandomState(o.seed ?? 0), trees = [];
    for (let t = 0; t < o.nTrees; t++) {
      const seed = rs.randint(0, 2147483647), w = Array(n).fill(0);
      if (o.bootstrap !== false) { const br = RandomState(seed); for (let i = 0; i < n; i++) w[br.randint(0, n)]++; } else w.fill(1);
      const tree = sklTree(X, y, { maxDepth: o.maxDepth, minLeaf: o.minLeaf, maxFeatures: o.maxFeatures, weights: w, seed: RandomState(seed).randint(0, 2147483647) });
      trees.push({ tree, w, seed });
    }
    const proba = x => { const p = [0, 0]; for (const { tree } of trees) { const q = tree.proba(x); p[0] += q[0]; p[1] += q[1]; } return p.map(v => v / trees.length); };
    return { trees, proba, predict: x => { const p = proba(x); return p[1] > p[0] ? 1 : 0; } };
  }
  // scikit-learn's regression tree on one feature (criterion friedman_mse, float32 x, depth first),
  // and GradientBoostingRegressor with squared error on top of it
  function sklRegTree1D(x0, y, maxDepth) {
    const x = x0.map(Math.fround), n = x.length, EPS = 2.220446049250313e-16, FT = 1e-7, samples = [...Array(n).keys()], nodes = [];
    const sums = (a, b) => { let s = 0, q = 0; for (let i = a; i < b; i++) { const v = y[samples[i]]; s += v; q += v * v; } return [s, q]; };
    const imp = (s, q, w) => q / w - (s / w) * (s / w);
    function split(start, end) {
      const idx = samples.slice(start, end).sort((a, b) => x[a] - x[b]); for (let i = start; i < end; i++) samples[i] = idx[i - start];
      const Xf = idx.map(i => x[i]), m = end - start; if (Xf[m - 1] <= Xf[0] + FT) return null;
      let sumT = 0; for (const i of idx) sumT += y[i];
      let best = null, bestP = -Infinity, sl = 0, p = 0, pPrev, done = 0;
      while (p < m) { pPrev = p; p++; while (p < m && Xf[p] <= Xf[p - 1] + FT) p++; if (p >= m) break; for (let i = done; i < p; i++) sl += y[idx[i]]; done = p; const wl = p, wr = m - p, sr = sumT - sl, diff = wr * sl - wl * sr, proxy = diff * diff / (wl * wr); if (proxy > bestP) { bestP = proxy; let th = Xf[pPrev] / 2 + Xf[p] / 2; if (th === Xf[p]) th = Xf[pPrev]; best = { pos: start + p, th }; } }
      if (!best) return null;
      let pe = end, q = start; while (q < pe) { if (x[samples[q]] <= best.th) q++; else { pe--; [samples[q], samples[pe]] = [samples[pe], samples[q]]; } }
      const [a, b] = sums(start, best.pos), [c, d] = sums(best.pos, end); best.iL = imp(a, b, best.pos - start); best.iR = imp(c, d, end - best.pos);
      return best;
    }
    const stack = [{ start: 0, end: n, depth: 0, parent: -1, left: false, imp: NaN }]; let first = true;
    while (stack.length) {
      const nd = stack.pop(), nn = nd.end - nd.start;
      if (first) { const [s0, q0] = sums(0, n); nd.imp = imp(s0, q0, n); first = false; }
      let leaf = nd.depth >= maxDepth || nn < 2 || nd.imp <= EPS, sp = null;
      if (!leaf) { sp = split(nd.start, nd.end); leaf = !sp; }
      const id = nodes.length, [s1] = sums(nd.start, nd.end);
      nodes.push({ leaf, th: leaf ? NaN : sp.th, v: s1 / nn, l: -1, r: -1, n: nn });
      if (nd.parent >= 0) { if (nd.left) nodes[nd.parent].l = id; else nodes[nd.parent].r = id; }
      if (!leaf) { stack.push({ start: sp.pos, end: nd.end, depth: nd.depth + 1, parent: id, left: false, imp: sp.iR }); stack.push({ start: nd.start, end: sp.pos, depth: nd.depth + 1, parent: id, left: true, imp: sp.iL }); }
    }
    return { nodes, predict: v => { const f = Math.fround(v); let t = nodes[0]; while (!t.leaf) t = f <= t.th ? nodes[t.l] : nodes[t.r]; return t.v; } };
  }
  function sklGBR(x, y, { rounds, lr, depth }) {
    const n = y.length, init = npsum(y) / n, F = Array(n).fill(init), trees = [];
    for (let m = 0; m < rounds; m++) { const r = y.map((v, i) => v - F[i]), t = sklRegTree1D(x, r, depth); trees.push(t); for (let i = 0; i < n; i++) F[i] += lr * t.predict(x[i]); }
    return { init, trees, F, predict: (v, upto = rounds) => { let s = init; for (let m = 0; m < Math.min(upto, trees.length); m++) s += lr * trees[m].predict(v); return s; } };
  }
  // scikit-learn's HistGradientBoostingRegressor on one feature, squared error: bins at midpoints,
  // float32 gradients, constant hessian 1, gain G²/(H+λ) form, smaller child by sums, larger by subtraction
  function sklHGB(x, y, { rounds, lr, depth, lam, minLeaf = 1 }) {
    const n = y.length, vals = [...new Set(x)].sort((a, b) => a - b), th = vals.slice(0, -1).map((v, i) => (v + vals[i + 1]) * 0.5), nb = vals.length;
    const bin = x.map(v => { let k = 0; while (k < th.length && th[k] < v) k++; return k; });
    const value = (G, H) => -G / (H + lam + 1e-15);
    const init = npsum(y) / n, raw = Array(n).fill(init), trees = [];
    for (let m = 0; m < rounds; m++) {
      const g = raw.map((r, i) => Math.fround(r - y[i]));
      const hist = idx => { const hg = Array(nb).fill(0), hc = Array(nb).fill(0); for (const i of idx) { hg[bin[i]] += g[i]; hc[bin[i]]++; } return { hg, hc }; };
      const leaves = [];
      const grow = (idx, d, G, H, hs) => {
        const node = { idx, G, H, v: value(G, H) };
        if (d >= depth || idx.length < 2 * minLeaf) { leaves.push(node); return node; }
        let best = { gain: -1 }, gl = 0, cl = 0;
        for (let b = 0; b < nb - 1; b++) { gl += hs.hg[b]; cl += hs.hc[b]; const cr = idx.length - cl; if (cl < minLeaf) continue; if (cr < minLeaf) break; const hl = cl * 1, hr = H - hl, gr = G - gl; const gain = G * value(G, H) - gl * value(gl, hl) - gr * value(gr, hr); if (gain > best.gain && gain > 0) best = { gain, b, gl, gr, hl, hr }; }
        if (best.gain <= 0) { leaves.push(node); return node; }
        const L = idx.filter(i => bin[i] <= best.b), R = idx.filter(i => bin[i] > best.b);
        let hL, hR; if (L.length < R.length) { hL = hist(L); hR = { hg: hs.hg.map((v, k) => v - hL.hg[k]), hc: hs.hc.map((v, k) => v - hL.hc[k]) }; } else { hR = hist(R); hL = { hg: hs.hg.map((v, k) => v - hR.hg[k]), hc: hs.hc.map((v, k) => v - hR.hc[k]) }; }
        node.th = th[best.b]; node.gain = best.gain; node.L = grow(L, d + 1, best.gl, best.hl, hL); node.R = grow(R, d + 1, best.gr, best.hr, hR);
        return node;
      };
      const all = [...Array(n).keys()]; let G0 = 0; for (const i of all) G0 += g[i];
      const root = grow(all, 0, G0, n * 1, hist(all));
      for (const lf of leaves) { lf.v *= lr; for (const i of lf.idx) raw[i] += lf.v; }
      const pred = v => { let t = root; while (t.L) t = v <= t.th ? t.L : t.R; return t.v; };
      trees.push({ root, predict: pred, g });
    }
    return { init, trees, F: raw, predict: (v, upto = rounds) => { let s = init; for (let m = 0; m < Math.min(upto, trees.length); m++) s += trees[m].predict(v); return s; } };
  }
  // scikit-learn's KMeans(init=array, n_init=1, tol=0), lloyd: data centred first, distances as ||c||² − 2x·c,
  // centres summed point by point, n_iter_ counts the last pass where nothing changed
  function sklKMeans(X, init, maxIter = 300) {
    const n = X.length, d = X[0].length, mean = Array(d).fill(0);
    for (const x of X) for (let f = 0; f < d; f++) mean[f] += x[f];
    for (let f = 0; f < d; f++) mean[f] /= n;
    const Xc = X.map(x => x.map((v, f) => v - mean[f]));
    let C = init.map(c => c.map((v, f) => v - mean[f])), lab = Array(n).fill(-1), old = lab.slice(), it = 0, strict = false;
    const assign = (C, upd) => {
      const cn = C.map(c => { let s = 0; for (const v of c) s += v * v; return s; }), Cn = C.map(() => Array(d).fill(0)), w = Array(C.length).fill(0);
      for (let i = 0; i < n; i++) {
        let best = Infinity, b = 0;
        for (let j = 0; j < C.length; j++) { let dot = 0; for (let f = 0; f < d; f++) dot += Xc[i][f] * C[j][f]; const v = -2 * dot + cn[j]; if (j === 0 || v < best) { best = v; b = j; } }
        lab[i] = b; if (upd) { w[b] += 1; for (let f = 0; f < d; f++) Cn[b][f] += Xc[i][f]; }
      }
      return upd ? Cn.map((c, j) => c.map(v => v / w[j])) : C;
    };
    for (it = 0; it < maxIter; it++) { C = assign(C, true); if (lab.every((v, i) => v === old[i])) { strict = true; break; } old = lab.slice(); }
    if (!strict) assign(C, false);
    let J = 0; for (let i = 0; i < n; i++) { let s = 0; for (let f = 0; f < d; f++) s += (Xc[i][f] - C[lab[i]][f]) * (Xc[i][f] - C[lab[i]][f]); J += s; }
    return { centers: C.map(c => c.map((v, f) => v + mean[f])), labels: lab.slice(), inertia: J, nIter: Math.min(it + 1, maxIter) };
  }
  // scikit-learn's TSNE(method="exact", init=array): float32 squared distances, the cython binary search
  // for each point's beta, then 250 steps with P x early_exaggeration and momentum 0.5, the rest with 0.8,
  // per-parameter gains, KL checked every 50 steps
  function sklTSNE(X, Y0, { perplexity, maxIter, lr = 50, ee = 12, exp = GA.npexp }) {
    const n = X.length, d = X[0].length, EPS = 2.220446049250313e-16, xx = X.map(x => { let s = 0; for (const v of x) s += v * v; return s; });
    const D = X.map((a, i) => X.map((b, j) => { if (i === j) return 0; let dot = 0; for (let k = 0; k < d; k++) dot += a[k] * b[k]; let v = -2 * dot; v += xx[i]; v += xx[j]; return Math.fround(Math.max(v, 0)); }));
    const H0 = Math.log(Math.fround(perplexity)), cond = D.map(() => Array(n).fill(0));
    for (let i = 0; i < n; i++) {
      let bmin = -Infinity, bmax = Infinity, beta = 1;
      for (let l = 0; l < 100; l++) {
        for (let j = 0; j < n; j++) if (j !== i) cond[i][j] = exp(-D[i][j] * beta);
        let sum = 0; for (let j = 0; j < n; j++) sum += cond[i][j]; if (sum === 0) sum = 1e-8;
        let sd = 0; for (let j = 0; j < n; j++) { cond[i][j] /= sum; sd += D[i][j] * cond[i][j]; }
        const diff = Math.log(sum) + beta * sd - H0;
        if (Math.abs(diff) <= 1e-5) break;
        if (diff > 0) { bmin = beta; beta = bmax === Infinity ? beta * 2 : (beta + bmax) / 2; } else { bmax = beta; beta = bmin === -Infinity ? beta / 2 : (beta + bmin) / 2; }
      }
    }
    const full = cond.map((r, i) => r.map((v, j) => v + cond[j][i])), sumP = Math.max(npsum(full.flat()), EPS), P = [];
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) P.push(Math.max(full[i][j] / sumP, EPS));
    const kl = (Y, Pm, wantErr) => {
      const dist = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { let s = 0; for (let k = 0; k < 2; k++) { const t = Y[i][k] - Y[j][k]; s += t * t; } dist.push(1 / (s + 1)); }
      const tot = 2 * npsum(dist), Q = dist.map(v => Math.max(v / tot, EPS));
      let err = NaN; if (wantErr) { err = 0; for (let q = 0; q < Q.length; q++) err += Pm[q] * Math.log(Math.max(Pm[q], EPS) / Q[q]); err *= 2; }
      const W = Array.from({ length: n }, () => Array(n).fill(0)); let q = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { W[i][j] = W[j][i] = (Pm[q] - Q[q]) * dist[q]; q++; }
      const g = Y.map((yi, i) => [0, 1].map(k => { let s = 0; for (let j = 0; j < n; j++) s += W[i][j] * (yi[k] - Y[j][k]); return 4 * s; }));
      return { err, g, Q };
    };
    let Y = Y0.map(r => r.slice()), upd = Y.map(() => [0, 0]), gains = Y.map(() => [1, 1]), err = Infinity, it = 0, history = [];
    const descend = (Pm, from, to, mom, noProg) => {
      let best = Number.MAX_VALUE, bestIt = from, i = from; err = Number.MAX_VALUE;
      upd = Y.map(() => [0, 0]); gains = Y.map(() => [1, 1]);   // each call starts fresh, as in scikit-learn
      if (from >= to) return from;
      for (i = from; i < to; i++) {
        const chk = (i + 1) % 50 === 0, o = kl(Y, Pm, chk || i === to - 1); err = o.err;
        for (let a = 0; a < n; a++) for (let k = 0; k < 2; k++) { const gr = o.g[a][k]; if (upd[a][k] * gr < 0) gains[a][k] += 0.2; else gains[a][k] *= 0.8; if (gains[a][k] < 0.01) gains[a][k] = 0.01; o.g[a][k] = gr * gains[a][k]; upd[a][k] = mom * upd[a][k] - lr * o.g[a][k]; Y[a][k] += upd[a][k]; }
        if (chk) { history.push([i + 1, err]); let gn = 0; for (const r of o.g) for (const v of r) gn += v * v; if (err < best) { best = err; bestIt = i; } else if (i - bestIt > noProg) break; if (Math.sqrt(gn) <= 1e-7) break; }
      }
      return Math.min(i, to - 1);
    };
    const Pe = P.map(v => v * ee), Pb = Pe.map(v => v / ee);   // P *= ee, later P /= ee, in place as scikit-learn does
    it = descend(Pe, 0, 250, 0.5, 250);
    if (it < 250 || maxIter - 250 > 0) it = descend(Pb, it + 1, maxIter, 0.8, 300);
    return { Y, kl: err, nIter: it, P, D, cond, history };
  }
  // scikit-learn's IsolationForest (max_samples = n <= 256, so every tree sees every point): per-tree seeds from
  // RandomState(random_state), the ExtraTree random splitter with one feature per node, float32 X, depth first
  function sklIForest(X0, { nTrees, seed = 0 }) {
    const X = X0.map(r => r.map(Math.fround)), n = X.length, d = X[0].length, maxDepth = Math.ceil(Math.log2(Math.max(n, 2))), FT = 1e-7, RMAX = 2147483647;
    const cAvg = m => (m <= 1 ? 0 : m === 2 ? 1 : 2 * (Math.log(m - 1) + 0.5772156649015329) - 2 * (m - 1) / m);
    const rs0 = RandomState(seed), seeds = Array.from({ length: nTrees }, () => rs0.randint(0, 2147483647)), trees = [];
    for (const sd of seeds) {
      const treeRs = RandomState(sd).randint(0, 2147483647); let st = RandomState(treeRs).randint(0, RMAX) >>> 0;
      const randr = () => { if (st === 0) st = 1; st = (st ^ (st << 13)) >>> 0; st = (st ^ (st >>> 17)) >>> 0; st = (st ^ (st << 5)) >>> 0; return st % 2147483648; };
      const features = [...Array(d).keys()];
      const grow = (idx, depth, nKnown) => {
        const node = { n: idx.length, depth: depth + 1 };
        if (depth >= maxDepth || idx.length < 2) return node;
        let fi = d, nDrawn = 0, nFound = 0, nTotal = nKnown, nVis = 0, best = null;
        while (fi > nTotal && (nVis < 1 || nVis <= nFound + nDrawn)) {
          nVis++;
          let fj = nDrawn + randr() % (fi - nFound - nDrawn);
          if (fj < nKnown) { [features[nDrawn], features[fj]] = [features[fj], features[nDrawn]]; nDrawn++; continue; }
          fj += nFound;
          const f = features[fj]; let mn = X[idx[0]][f], mx = mn; for (const i of idx) { const v = X[i][f]; if (v < mn) mn = v; else if (v > mx) mx = v; }
          if (mx <= mn + FT) { [features[fj], features[nTotal]] = [features[nTotal], features[fj]]; nFound++; nTotal++; continue; }
          fi--; [features[fi], features[fj]] = [features[fj], features[fi]];
          let th = (mx - mn) * randr() / RMAX + mn; if (th === mx) th = mn;
          best = { f, th };
        }
        if (!best) return node;
        const L = idx.filter(i => X[i][best.f] <= best.th), R = idx.filter(i => X[i][best.f] > best.th);
        return Object.assign(node, { f: best.f, th: best.th, L: grow(L, depth + 1, nTotal), R: grow(R, depth + 1, nTotal) });
      };
      trees.push(grow([...Array(n).keys()], 0, 0));
    }
    const leaf = (t, x) => { while (t.L) t = Math.fround(x[t.f]) <= t.th ? t.L : t.R; return t; };
    const pathLen = x => { let s = 0; for (const t of trees) { const lf = leaf(t, x); s += lf.depth + cAvg(lf.n) - 1; } return s; };
    const score = x => 2 ** -(pathLen(x) / (trees.length * cAvg(n)));
    return { trees, score, pathLen, leaf, cAvg, maxDepth };
  }
  return { f1, sh, pf, C, npsum, svmDual, sklTree, RandomState, sklForest, sklRegTree1D, sklGBR, sklHGB, sklKMeans, sklTSNE, sklIForest, solveN, arrowS, uid, frame, box, codex, thumbs, noText, derCard, labHTML, implPick, ghostLabel, rng };
})();
