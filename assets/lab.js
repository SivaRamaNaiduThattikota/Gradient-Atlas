// Shared helpers for every lesson: number formats that match Python,
// (i) notes, the code panel, and running code in Pyodide in the browser.
const GA = (() => {
  const PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v314.0.7/full/';

  // same text as Python's f"{v:.2f}" and f"{v:+.2f}"
  function py(v, digits = 2, plus = false) {
    const neg = v < 0 || Object.is(v, -0);
    const [ip, fp] = Math.abs(v).toFixed(100).split('.');      // exact decimal value of the double
    const keep = fp.slice(0, digits), rest = fp.slice(digits);
    let up = rest[0] > '5' || (rest[0] === '5' && /[1-9]/.test(rest.slice(1)));
    if (rest[0] === '5' && !/[1-9]/.test(rest.slice(1))) up = +(keep || ip).slice(-1) % 2 === 1;   // exact tie: to even
    const n = (BigInt(ip + keep) + (up ? 1n : 0n)).toString().padStart(digits + 1, '0');
    const out = digits ? n.slice(0, -digits) + '.' + n.slice(-digits) : n;
    return (neg ? '-' : plus ? '+' : '') + out;
  }
  const show = (v, digits = 2) => py(v, digits).replace('-', '−');   // prose and diagrams
  const r1 = v => Math.round(v * 10) / 10 + 0;                        // slider value, never -0
  const sgn = v => (v > 0 ? 'pos' : v < 0 ? 'neg' : 'zero');
  const col = v => (v > 0 ? '#ffc53d' : v < 0 ? '#e5484d' : '#5a6169');
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

  // (i) buttons: <button class="i-btn" data-note="id"> opens <div class="i-note" id="id" hidden>
  function notes(root = document) {
    for (const b of root.querySelectorAll('.i-btn')) {
      const note = document.getElementById(b.dataset.note);
      if (!note) continue;
      b.setAttribute('aria-expanded', 'false');
      b.setAttribute('aria-controls', note.id);
      if (!b.getAttribute('aria-label')) b.setAttribute('aria-label', 'More about this');
      b.addEventListener('click', () => {
        const open = note.hidden;
        note.hidden = !open;
        b.setAttribute('aria-expanded', String(open));
      });
    }
  }

  // code as lines of [cssClass, text] tokens, so the html and the plain text come from one place
  const tok = (cls, text) => [cls, text];
  const plain = lines => lines.map(l => l.map(t => t[1]).join('')).join('\n');
  function codeHTML(lines, hl = []) {
    return lines.map((l, i) =>
      `<span class="ln${hl.includes(i) ? ' hl' : ''}" data-n="${i + 1}">` +
      l.map(([c, t]) => (c ? `<span class="${c}">${esc(t)}</span>` : esc(t))).join('') + '</span>').join('');
  }

  let pyReady = null;
  function loadPython() {
    if (!pyReady) pyReady = (async () => {
      await new Promise((ok, bad) => {
        const s = document.createElement('script');
        s.src = PYODIDE + 'pyodide.js'; s.onload = ok; s.onerror = () => bad(new Error('download blocked'));
        document.head.appendChild(s);
      });
      const pyo = await loadPyodide({ indexURL: PYODIDE });
      await pyo.loadPackage('numpy');
      return pyo;
    })().catch(e => { pyReady = null; throw e; });
    return pyReady;
  }
  async function runPython(code) {
    const pyo = await loadPython(), out = [];
    pyo.setStdout({ batched: s => out.push(s) });
    pyo.setStderr({ batched: s => out.push(s) });
    try { pyo.runPython(code); } catch (e) { out.push(String(e.message || e).trim().split('\n').slice(-1)[0]); }
    return out.join('\n');
  }

  // editor + terminal wiring. The lesson supplies:
  //   code() -> plain code for the current sliders, expected() -> lines it should print,
  //   showOutput(text) -> put text in the terminal
  function codePanel({ editor, area, runBtn, editBtn, check, code, expected, showOutput, reset }) {
    let editing = false;
    const setCheck = (cls, text) => { check.className = 'check ' + cls; check.textContent = text; };
    editBtn.addEventListener('click', () => {
      editing = !editing;
      editor.classList.toggle('editing', editing);
      area.hidden = !editing;
      editor.querySelector('pre').hidden = editing;
      editBtn.textContent = editing ? 'Reset' : 'Edit';
      if (editing) { area.value = code(); area.focus(); setCheck('', 'Edit the code, then press Run. The diagram stays tied to the sliders.'); }
      else { reset(); setCheck('', 'Back to the code that matches the sliders.'); }
    });
    runBtn.addEventListener('click', async () => {
      setCheck('', 'Loading Python in your browser (the first time takes a few seconds)…');
      try {
        if (editing) {
          const out = await runPython(area.value);
          showOutput(out);
          setCheck('ok', 'This is what your edited code printed in real Python.');
          return;
        }
        const out = await runPython(code()), want = expected();
        if (out === want.join('\n')) setCheck('ok', `Real Python printed the same ${want.length} lines. Diagram, math and code agree.`);
        else setCheck('bad', 'Mismatch. Python printed: ' + out.split('\n').join(' | '));
      } catch (e) {
        setCheck('bad', 'Could not load Python here (' + e.message + '). The numbers on the page are still checked at build time.');
      }
    });
    return { get editing() { return editing; }, exit() { if (editing) editBtn.click(); } };
  }

  // prev / next / this part's lessons, all from roadmap.js
  // + − ↺ on a picture: zoom into the middle to see small parts (tiny squares, close points).
  // Shown on hover with a mouse, always on touch screens. Dragging still works, because the
  // pages turn pointer positions into data with getScreenCTM, which follows the zoom.
  function zoomable(svg) {
    if (svg.dataset.zoom) return;
    svg.dataset.zoom = '1';
    const [bx, by, bw, bh] = svg.getAttribute('viewBox').split(/[ ,]+/).map(Number);
    const wrap = document.createElement('div');
    wrap.className = 'zoomwrap';
    svg.replaceWith(wrap); wrap.appendChild(svg);
    const bar = document.createElement('div');
    bar.className = 'zoomer';
    bar.innerHTML = '<button data-z="in" aria-label="Zoom in">+</button><button data-z="out" aria-label="Zoom out">−</button><button data-z="reset" aria-label="Reset the zoom">↺</button>';
    wrap.appendChild(bar);
    let z = 1;
    const apply = () => {
      const w = bw / z, h = bh / z;
      svg.setAttribute('viewBox', `${bx + (bw - w) / 2} ${by + (bh - h) / 2} ${w} ${h}`);
      bar.querySelector('[data-z="out"]').disabled = bar.querySelector('[data-z="reset"]').disabled = z === 1;
      bar.querySelector('[data-z="in"]').disabled = z >= 4;
      wrap.classList.toggle('zoomed', z > 1);
    };
    bar.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      z = b.dataset.z === 'in' ? Math.min(4, z * 1.5) : b.dataset.z === 'out' ? Math.max(1, z / 1.5) : 1;
      if (Math.abs(z - 1) < 0.01) z = 1;
      apply();
    });
    apply();
  }
  function zoomAll() { for (const s of document.querySelectorAll('.lab .viz, .slope > svg')) zoomable(s); }

  function lessonNav(id, root) {
    zoomAll();
    const nav = document.getElementById('lnav');
    if (!nav || !window.ROADMAP) return;
    const all = ROADMAP.flatMap(p => p.lessons.map(l => ({ id: l[0], title: l[1], href: l[3], part: p })));
    const i = all.findIndex(l => l.id === id), me = all[i];
    const card = (l, dir) => {
      const word = dir === 'prev' ? '‹ Previous' : 'Next ›';
      if (!l) return `<a class="lcard lc-${dir}" href="${root}index.html#map"><span class="muted">${dir === 'prev' ? '‹ Back to' : 'Back to'}</span><b>All lessons</b></a>`;
      if (l.href) return `<a class="lcard lc-${dir}" href="${root}${l.href}"><span class="muted">${word}</span><b>${l.id} · ${l.title}</b></a>`;
      return `<div class="lcard lc-${dir} soon"><span class="muted">${word} <span class="chip">soon</span></span><b>${l.id} · ${l.title}</b></div>`;
    };
    const list = me.part.lessons.map(([lid, t, , href]) => {
      const here = lid === id;
      const name = href && !here ? `<a href="${root}${href}">${lid} · ${t}</a>` : `<span>${lid} · ${t}</span>`;
      const chip = here ? ' <span class="chip built">you are here</span>' : href ? '' : ' <span class="chip">soon</span>';
      return `<li class="${here ? 'here' : ''}">${name}${chip}</li>`;
    }).join('');
    nav.innerHTML = `<div class="lpair">${card(all[i - 1], 'prev')}${card(all[i + 1], 'next')}</div>
      <div class="lpart"><div class="pn">Part ${me.part.part} · ${me.part.title} ${me.part.accent}</div><ol>${list}</ol>
      <a href="${root}index.html#map">See the full roadmap ›</a></div>`;
  }

  // slider + number box. get() reads the value, set(v) stores it (already rounded and clamped)
  function slider({ box, id, label, min, max, step = 0.1, full = false, tint = false, get, set, before = () => {} }) {
    const dec = String(step).split('.')[1]?.length || 0;
    const snap = v => +(Math.round(Math.min(max, Math.max(min, v)) / step) * step).toFixed(dec) + 0;
    const d = document.createElement('div');
    d.className = 'sl' + (full ? ' full' : '');
    d.innerHTML = `<label for="${id}"><span>${label}</span>
        <input class="numin" type="number" id="${id}-n" min="${min}" max="${max}" step="${step}" aria-label="${label}, type a value from ${min} to ${max}"></label>
      <input type="range" id="${id}" min="${min}" max="${max}" step="${step}">`;
    const range = d.querySelector('input[type=range]'), num = d.querySelector('.numin');
    range.addEventListener('input', () => { before(); set(snap(parseFloat(range.value))); });
    num.addEventListener('input', () => { const v = parseFloat(num.value); if (Number.isFinite(v)) { before(); set(snap(v)); } });
    num.addEventListener('change', () => sync(true));
    num.addEventListener('keydown', e => { if (e.key === 'Enter') num.blur(); });
    function sync(force) {
      const v = get();
      if (document.activeElement !== range) range.value = v;
      if (force || document.activeElement !== num) num.value = v.toFixed(dec);
      d.classList.remove('pos', 'neg');
      if (tint && v !== 0) d.classList.add(v > 0 ? 'pos' : 'neg');
    }
    box.appendChild(d);
    return { sync };
  }

  // theory cards: one button opens or closes every card in its section
  function theory() {
    for (const b of document.querySelectorAll('.xall')) {
      const cards = () => [...document.querySelectorAll(`#${b.dataset.scope} details`)];
      const label = () => { b.textContent = cards().every(d => d.open) ? 'Collapse all' : 'Expand all'; };
      b.addEventListener('click', () => { const open = !cards().every(d => d.open); cards().forEach(d => { d.open = open; }); label(); });
      cards().forEach(d => d.addEventListener('toggle', label));
    }
  }

  // the lesson menu in the top bar: every lesson, built ones linked
  function menu(id, root) {
    const spot = document.querySelector('.top .crumb');
    if (!spot || !window.ROADMAP) return;
    const all = ROADMAP.flatMap(p => p.lessons), built = all.filter(l => l[3]).length;
    const wrap = document.createElement('div');
    wrap.className = 'lmenu';
    const me = all.find(l => l[0] === id), label = me ? `${me[0]} · ${me[1]}` : 'All lessons';
    wrap.innerHTML = `<button class="lm-btn" aria-expanded="false" aria-haspopup="true" title="${label}"><span class="lm-cur">${label}</span> <span aria-hidden="true">▾</span></button>
      <div class="lm-panel" hidden><a class="lm-home" href="${root}index.html">Home and full roadmap</a><div class="lm-count">${built} of ${all.length} lessons built</div>` +
      ROADMAP.map(p => `<div class="lm-part"><b>Part ${p.part} · ${p.title} <em>${p.accent}</em></b>` +
        p.lessons.map(([lid, t, , href]) => lid === id ? `<span class="lm-l here">${lid} · ${t}</span>`
          : href ? `<a class="lm-l" href="${root}${href}">${lid} · ${t}</a>` : `<span class="lm-l soon">${lid} · ${t}</span>`).join('') + '</div>').join('') +
      '</div>';
    const right = document.createElement('div');
    right.className = 'top-right';
    spot.replaceWith(right);
    right.append(textSize(), wrap);
    const btn = wrap.querySelector('.lm-btn'), panel = wrap.querySelector('.lm-panel');
    const set = open => { panel.hidden = !open; btn.setAttribute('aria-expanded', String(open)); if (open) panel.querySelector('.here')?.scrollIntoView({ block: 'center' }); };
    btn.addEventListener('click', e => { e.stopPropagation(); set(panel.hidden); });
    document.addEventListener('click', e => { if (!wrap.contains(e.target)) set(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
    toTop();
  }

  // text size: Small / Standard / Large / Extra large, saved in this browser
  const SIZES = [['Small', 0.9], ['Standard', 1], ['Large', 1.15], ['Extra large', 1.3]];
  const savedSize = () => { const v = parseFloat(localStorage.getItem('ga-text-size')); return SIZES.some(s => s[1] === v) ? v : 1; };
  const applySize = v => document.documentElement.style.setProperty('--ts', v);
  applySize(savedSize());
  function textSize() {
    const box = document.createElement('div');
    box.className = 'tsize';
    box.innerHTML = `<button class="ts-btn" aria-label="Text size" aria-expanded="false" aria-haspopup="true">Aa</button>
      <div class="ts-panel" hidden role="radiogroup" aria-label="Text size"><b>Text size</b>` +
      SIZES.map(([n, v]) => `<button class="ts-opt" role="radio" data-size="${v}" aria-checked="false">${n}<span style="font-size:${Math.round(15 * v)}px">Aa</span></button>`).join('') + '</div>';
    const btn = box.querySelector('.ts-btn'), panel = box.querySelector('.ts-panel');
    const mark = () => { for (const o of panel.querySelectorAll('.ts-opt')) o.setAttribute('aria-checked', String(+o.dataset.size === savedSize())); };
    const set = open => { panel.hidden = !open; btn.setAttribute('aria-expanded', String(open)); };
    btn.addEventListener('click', e => { e.stopPropagation(); mark(); set(panel.hidden); });
    panel.addEventListener('click', e => {
      const o = e.target.closest('.ts-opt'); if (!o) return;
      localStorage.setItem('ga-text-size', o.dataset.size); applySize(+o.dataset.size); mark();
    });
    document.addEventListener('click', e => { if (!box.contains(e.target)) set(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
    return box;
  }

  // a round arrow, bottom right, that appears once you scroll down and takes you back to the top
  function toTop() {
    if (document.querySelector('.totop')) return;
    const b = document.createElement('button');
    b.className = 'totop'; b.setAttribute('aria-label', 'Back to the top'); b.textContent = '↑'; b.hidden = true;
    b.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    document.body.appendChild(b);
    const show = () => { b.hidden = window.scrollY < 500; };
    window.addEventListener('scroll', show, { passive: true }); show();
  }

  // run onFrame(t) for t from 0 to 1 over ms; returns a stop function
  function anim(ms, onFrame, onEnd) {
    let id = 0, live = true;
    const t0 = performance.now();
    const step = now => {
      if (!live) return;
      const t = Math.min(1, (now - t0) / ms);
      onFrame(t);
      if (t < 1) id = requestAnimationFrame(step); else { live = false; onEnd && onEnd(); }
    };
    id = requestAnimationFrame(step);
    return () => { if (live) { live = false; cancelAnimationFrame(id); onEnd && onEnd(); } };
  }
  // a Play button for a visual: toggles between playing and stopped
  function playButton(btn, ms, onFrame, onEnd) {
    const label = btn.textContent;
    let stopFn = null;
    btn.addEventListener('click', () => {
      if (stopFn) { stopFn(); return; }
      btn.textContent = '■ Stop';
      stopFn = anim(ms, onFrame, () => { stopFn = null; btn.textContent = label; onEnd && onEnd(); });
    });
  }

  // Play plus manual ‹ › for a visual. frame(t, manual) draws position t (0…1); end() runs when Play
  // finishes or is stopped. The ‹ › buttons are any .vstep[data-for=<play id>].
  // Play plus manual ‹ › for a visual. frame(t, manual) draws position t (0…1); end() runs when Play
  // finishes or is stopped. The ‹ › buttons are any .vstep[data-for=<play id>].
  // note() (optional) describes the state after each step: { title, rows: [[label, value, digits, cls]], text }.
  // It is shown in a .stepnote under the buttons, with each row's change since the step before.
  function stepper(playId, { ms, steps, frame, end, note, idle }) {
    const btn = document.getElementById(playId), label = btn.textContent;
    let stopFn = null, pos = null, lastK = null, prevRows = null, box = null;
    if (note) {
      box = document.createElement('div');
      box.className = 'stepnote'; box.setAttribute('aria-live', 'polite');
      (btn.closest('.vplay-row') || btn).after(box);
    }
    const showIdle = () => { if (box) { box.classList.remove('fresh'); box.innerHTML = `<span class="muted">${idle || 'Press <b>›</b> to go one step at a time and see what each step changes.'}</span>`; } prevRows = null; lastK = null; };
    const describe = k => {
      if (!box || k === lastK) return;
      const n = note(), was = prevRows ? Object.fromEntries(prevRows.map(r => [r[0], r[1]])) : null;
      box.innerHTML = `<div class="sn-h">Step <b>${k}</b> of ${steps}${n.title ? ' · ' + n.title : ''}</div>` +
        n.rows.map(([lab, v, dg, cls]) => {
          const d = was && lab in was && typeof v === 'number' ? v - was[lab] : null;
          const dtxt = d === null ? '' : py(d, dg, true).replace('-', '−');
          return `<div class="sn-r ${cls || ''}"><span>${lab}</span><b>${typeof v === 'number' ? show(v, dg) : v}</b><i class="${d > 1e-12 ? 'up' : d < -1e-12 ? 'down' : ''}">${dtxt}</i></div>`;
        }).join('') + (n.text ? `<p>${n.text}</p>` : '');
      box.classList.remove('fresh'); void box.offsetWidth; box.classList.add('fresh');
      prevRows = n.rows; lastK = k;
    };
    btn.addEventListener('click', () => {
      if (stopFn) { stopFn(); return; }
      btn.textContent = '■ Stop'; prevRows = null; lastK = null;
      stopFn = anim(ms, t => { pos = t; frame(t, false); describe(Math.round(t * steps)); },
        () => { stopFn = null; btn.textContent = label; end(); showIdle(); });
    });
    for (const s of document.querySelectorAll(`.vstep[data-for="${playId}"]`)) s.addEventListener('click', () => {
      const dir = +s.dataset.dir;
      if (stopFn) stopFn();
      const k = pos === null ? (dir > 0 ? 0 : steps) : Math.round(pos * steps), nk = Math.max(0, Math.min(steps, k + dir));
      pos = nk / steps;
      frame(pos, true); describe(nk);
    });
    showIdle();
    return { stop() { if (stopFn) stopFn(); }, get running() { return !!stopFn; } };
  }

  // the lab's step card (current step only) and the folded list of every step.
  // steps: [[name, what (text or function), result(R) -> [[text, cls]]]]
  function chips(list) {
    return list.map(([v, c], k) => `<span class="v ${c || ''}" style="animation-delay:${120 + k * 110}ms">${esc(v)}</span>`).join('');
  }
  function stepView(steps, { jump, summary }) {
    const $ = id => document.getElementById(id);
    const card = $('stepCard'), head = $('stepHead'), body = $('stepBody'), list = $('steps'), det = $('allSteps');
    const N = steps.length, LAST = N - 1, wt = w => (typeof w === 'function' ? w() : w);
    list.addEventListener('click', e => { const li = e.target.closest('li[data-s]'); if (li) { det.open = false; jump(+li.dataset.s); } });
    return (R, { st, live, predicting, fresh, blocked }) => {
      if (predicting) { head.textContent = 'Results hidden while you predict.'; body.innerHTML = ''; }
      else if (blocked) { head.textContent = blocked; body.innerHTML = ''; }
      else if (!live) {
        head.innerHTML = `Press <b>›</b> to build it one step at a time.`;
        body.innerHTML = `<div class="vals">${chips(summary(R))}</div>`;
      } else {
        const [t, what, res] = steps[st];
        head.innerHTML = `Step <b>${st + 1}</b> of ${N} · ${t}${st < LAST ? '<span>press › for the next</span>' : '<span>done</span>'}`;
        body.innerHTML = `<p>${wt(what)}</p><div class="vals">${chips(res(R))}</div>`;
      }
      card.classList.toggle('on', live && !predicting && !blocked);
      if (fresh >= 0) { card.classList.remove('fresh'); void card.offsetWidth; card.classList.add('fresh'); }
      list.innerHTML = steps.map(([t, what, res], i) => {
        const state = !live ? 'done' : i === st ? 'on' : i < st ? 'done' : 'todo';
        const vals = predicting || blocked ? '<span class="v">?</span>' : state === 'todo' ? '<em>not computed yet</em>' : chips(res(R));
        return `<li data-s="${i}" class="${state}"><b>${i + 1} · ${t}</b><span>${wt(what)}</span><div class="vals">${vals}</div></li>`;
      }).join('');
    };
  }

  return { menu, anim, playButton, stepper, stepView, chips, zoomable, theory, slider, lessonNav, py, show, r1, sgn, col, esc, notes, tok, plain, codeHTML, runPython, codePanel };
})();
