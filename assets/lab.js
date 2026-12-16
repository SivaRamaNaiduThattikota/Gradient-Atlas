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

  // np.exp, bit for bit: Pyodide's NumPy calls musl's exp (a 128-entry table and a short polynomial),
  // while Math.exp can differ in the last bit. Long training runs amplify that, so lessons use this one.
  const npexp = (() => {
    const TAB = ['0000000000000000','3ff0000000000000','3c9b3b4f1a88bf6e','3feff63da9fb3335','bc7160139cd8dc5d','3fefec9a3e778061','bc905e7a108766d1','3fefe315e86e7f85','3c8cd2523567f613','3fefd9b0d3158574','bc8bce8023f98efa','3fefd06b29ddf6de','3c60f74e61e6c861','3fefc74518759bc8','3c90a3e45b33d399','3fefbe3ecac6f383','3c979aa65d837b6d','3fefb5586cf9890f','3c8eb51a92fdeffc','3fefac922b7247f7','3c3ebe3d702f9cd1','3fefa3ec32d3d1a2','bc6a033489906e0b','3fef9b66affed31b','bc9556522a2fbd0e','3fef9301d0125b51','bc5080ef8c4eea55','3fef8abdc06c31cc','bc91c923b9d5f416','3fef829aaea92de0','3c80d3e3e95c55af','3fef7a98c8a58e51','bc801b15eaa59348','3fef72b83c7d517b','bc8f1ff055de323d','3fef6af9388c8dea','3c8b898c3f1353bf','3fef635beb6fcb75','bc96d99c7611eb26','3fef5be084045cd4','3c9aecf73e3a2f60','3fef54873168b9aa','bc8fe782cb86389d','3fef4d5022fcd91d','3c8a6f4144a6c38d','3fef463b88628cd6','3c807a05b0e4047d','3fef3f49917ddc96','3c968efde3a8a894','3fef387a6e756238','3c875e18f274487d','3fef31ce4fb2a63f','3c80472b981fe7f2','3fef2b4565e27cdd','bc96b87b3f71085e','3fef24dfe1f56381','3c82f7e16d09ab31','3fef1e9df51fdee1','bc3d219b1a6fbffa','3fef187fd0dad990','3c8b3782720c0ab4','3fef1285a6e4030b','3c6e149289cecb8f','3fef0cafa93e2f56','3c834d754db0abb6','3fef06fe0a31b715','3c864201e2ac744c','3fef0170fc4cd831','3c8fdd395dd3f84a','3feefc08b26416ff','bc86a3803b8e5b04','3feef6c55f929ff1','bc924aedcc4b5068','3feef1a7373aa9cb','bc9907f81b512d8e','3feeecae6d05d866','bc71d1e83e9436d2','3feee7db34e59ff7','bc991919b3ce1b15','3feee32dc313a8e5','3c859f48a72a4c6d','3feedea64c123422','bc9312607a28698a','3feeda4504ac801c','bc58a78f4817895b','3feed60a21f72e2a','bc7c2c9b67499a1b','3feed1f5d950a897','3c4363ed60c2ac11','3feece086061892d','3c9666093b0664ef','3feeca41ed1d0057','3c6ecce1daa10379','3feec6a2b5c13cd0','3c93ff8e3f0f1230','3feec32af0d7d3de','3c7690cebb7aafb0','3feebfdad5362a27','3c931dbdeb54e077','3feebcb299fddd0d','bc8f94340071a38e','3feeb9b2769d2ca7','bc87deccdc93a349','3feeb6daa2cf6642','bc78dec6bd0f385f','3feeb42b569d4f82','bc861246ec7b5cf6','3feeb1a4ca5d920f','3c93350518fdd78e','3feeaf4736b527da','3c7b98b72f8a9b05','3feead12d497c7fd','3c9063e1e21c5409','3feeab07dd485429','3c34c7855019c6ea','3feea9268a5946b7','3c9432e62b64c035','3feea76f15ad2148','bc8ce44a6199769f','3feea5e1b976dc09','bc8c33c53bef4da8','3feea47eb03a5585','bc845378892be9ae','3feea34634ccc320','bc93cedd78565858','3feea23882552225','3c5710aa807e1964','3feea155d44ca973','bc93b3efbf5e2228','3feea09e667f3bcd','bc6a12ad8734b982','3feea012750bdabf','bc6367efb86da9ee','3fee9fb23c651a2f','bc80dc3d54e08851','3fee9f7df9519484','bc781f647e5a3ecf','3fee9f75e8ec5f74','bc86ee4ac08b7db0','3fee9f9a48a58174','bc8619321e55e68a','3fee9feb564267c9','3c909ccb5e09d4d3','3feea0694fde5d3f','bc7b32dcb94da51d','3feea11473eb0187','3c94ecfd5467c06b','3feea1ed0130c132','3c65ebe1abd66c55','3feea2f336cf4e62','bc88a1c52fb3cf42','3feea427543e1a12','bc9369b6f13b3734','3feea589994cce13','bc805e843a19ff1e','3feea71a4623c7ad','bc94d450d872576e','3feea8d99b4492ed','3c90ad675b0e8a00','3feeaac7d98a6699','3c8db72fc1f0eab4','3feeace5422aa0db','bc65b6609cc5e7ff','3feeaf3216b5448c','3c7bf68359f35f44','3feeb1ae99157736','bc93091fa71e3d83','3feeb45b0b91ffc6','bc5da9b88b6c1e29','3feeb737b0cdc5e5','bc6c23f97c90b959','3feeba44cbc8520f','bc92434322f4f9aa','3feebd829fde4e50','bc85ca6cd7668e4b','3feec0f170ca07ba','3c71affc2b91ce27','3feec49182a3f090','3c6dd235e10a73bb','3feec86319e32323','bc87c50422622263','3feecc667b5de565','3c8b1c86e3e231d5','3feed09bec4a2d33','bc91bbd1d3bcbb15','3feed503b23e255d','3c90cc319cee31d2','3feed99e1330b358','3c8469846e735ab3','3feede6b5579fdbf','bc82dfcd978e9db4','3feee36bbfd3f37a','3c8c1a7792cb3387','3feee89f995ad3ad','bc907b8f4ad1d9fa','3feeee07298db666','bc55c3d956dcaeba','3feef3a2b84f15fb','bc90a40e3da6f640','3feef9728de5593a','bc68d6f438ad9334','3feeff76f2fb5e47','bc91eee26b588a35','3fef05b030a1064a','3c74ffd70a5fddcd','3fef0c1e904bc1d2','bc91bdfbfa9298ac','3fef12c25bd71e09','3c736eae30af0cb3','3fef199bdd85529c','3c8ee3325c9ffd94','3fef20ab5fffd07a','3c84e08fd10959ac','3fef27f12e57d14b','3c63cdaf384e1a67','3fef2f6d9406e7b5','3c676b2c6c921968','3fef3720dcef9069','bc808a1883ccb5d2','3fef3f0b555dc3fa','bc8fad5d3ffffa6f','3fef472d4a07897c','bc900dae3875a949','3fef4f87080d89f2','3c74a385a63d07a7','3fef5818dcfba487','bc82919e2040220f','3fef60e316c98398','3c8e5a50d5c192ac','3fef69e603db3285','3c843a59ac016b4b','3fef7321f301b460','bc82d52107b43e1f','3fef7c97337b9b5f','bc892ab93b470dc9','3fef864614f5a129','3c74b604603a88d3','3fef902ee78b3ff6','3c83c5ec519d7271','3fef9a51fbc74c83','bc8ff7128fd391f0','3fefa4afa2a490da','bc8dae98e223747d','3fefaf482d8e67f1','3c8ec3bc41aa2008','3fefba1bee615a27','3c842b94c3a9eb32','3fefc52b376bba97','3c8a64a931d185ee','3fefd0765b6e4540','bc8e37bae43be3ed','3fefdbfdad9cbe14','3c77893b4d91cd9d','3fefe7c1819e90d8','3c5305c14160cc89','3feff3c22b8f71f1'].map(h => BigInt('0x' + h)), M = 0xffffffffffffffffn;
    const dv = new DataView(new ArrayBuffer(8)), asd = u => { dv.setBigUint64(0, u); return dv.getFloat64(0); }, asu = d => { dv.setFloat64(0, d); return dv.getBigUint64(0); };
    const hf = (m, e) => (1 + parseInt(m, 16) / 16 ** m.length) * 2 ** e;
    const INV = hf('71547652b82fe', 0) * 128, SHIFT = hf('8', 52), HI = -hf('62e42fefa0000', -8), LO = -hf('cf79abc9e3b3a', -47);
    const C2 = hf('ffffffffffdbd', -2), C3 = hf('555555555543c', -3), C4 = hf('55555cf172b91', -5), C5 = hf('1111167a4d017', -7);
    return x => {
      if (!(Math.abs(x) < 700)) return Math.exp(x);   // far outside anything a lesson computes
      let kd = INV * x + SHIFT; const ki = asu(kd); kd -= SHIFT;
      const r = x + kd * HI + kd * LO, idx = 2 * Number(ki % 128n), top = (ki << 45n) & M;
      const tail = asd(TAB[idx]), scale = asd((TAB[idx + 1] + top) & M), r2 = r * r;
      const tmp = tail + r + r2 * (C2 + r * C3) + r2 * r2 * (C4 + r * C5);
      return scale + scale * tmp;
    };
  })();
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
    if (/^\s*(from|import)\s+sklearn/m.test(code)) await pyo.loadPackage('scikit-learn');   // about 10 MB more, the first time only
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
    right.append(settings(), textSize(), wrap);
    const btn = wrap.querySelector('.lm-btn'), panel = wrap.querySelector('.lm-panel');
    const set = open => { pop(panel, btn, open); if (open) panel.querySelector('.here')?.scrollIntoView({ block: 'center' }); };
    btn.addEventListener('click', e => { e.stopPropagation(); set(panel.hidden); });
    document.addEventListener('click', e => { if (!wrap.contains(e.target)) set(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
    toTop();
    drawer(id, root);
    if (id) contents(right);
    reveal(); springDetails(); topBar(); transitions();
    if (id) setTimeout(() => words(id, root), 0);
  }

  // ---------- tap a word: glossary terms in a lesson's prose show their definition ----------
  const PLAIN = new Set(['Weight', 'Bias', 'Loss', 'Token', 'Attention', 'Rank', 'Channel', 'Filter', 'Vocabulary']);
  function words(id, root) {
    const s = document.createElement('script');
    s.src = root + 'assets/terms.js';
    s.onload = () => linkWords(id, root);
    document.head.appendChild(s);
  }
  function linkWords(id, root) {
    const terms = window.TERMS || [], esc = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const alts = [];
    terms.forEach(([name, , lid, more], i) => {
      if (lid === id || PLAIN.has(name)) return;
      const low = name.toLowerCase();
      [name, ...more.filter(m => m.toLowerCase().includes(low) || /[\s-]/.test(m) || m === m.toUpperCase())].forEach(w => alts.push([w, i]));
    });
    alts.sort((x, y) => y[0].length - x[0].length);
    const left = new Set(alts.map(x => x[1]));
    const skip = 'code, pre, a, button, summary, h1, h2, h3, svg, .mono, .chip, .lab, #walk, .math, .tm, .def-word, table, .kicker, .meta';
    const scope = [...document.querySelectorAll('.wrap > p, .wrap > ul li, .defn p, .thb p, .ans, .prob p, .hero .lede, .i-note p, .i-note li')];
    const nodes = [];
    for (const el of scope) {
      if (el.closest('.lab')) continue;
      const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: n => (!n.parentElement.closest(skip) && n.data.trim().length > 2 ? 1 : 2) });
      while (tw.nextNode()) nodes.push(tw.currentNode);
    }
    const make = () => { const live = alts.filter(x => left.has(x[1])); return live.length ? new RegExp('(^|[^\\w-])(' + live.map(x => esc(x[0])).join('|') + ')(?![\\w-])', 'i') : null; };
    let re = make();
    for (let node of nodes) {
      while (re && node) {
        const m = re.exec(node.data);
        if (!m) break;
        const at = m.index + m[1].length, word = m[2], hit = alts.find(x => left.has(x[1]) && x[0].toLowerCase() === word.toLowerCase());
        if (!hit || (hit[0] === hit[0].toUpperCase() && word !== hit[0])) { node = node.splitText(at + word.length); continue; }
        const w = node.splitText(at), rest = w.splitText(word.length);
        const span = document.createElement('span');
        span.className = 'def-word'; span.tabIndex = 0; span.setAttribute('role', 'button'); span.dataset.i = hit[1]; span.textContent = w.data;
        w.replaceWith(span);
        left.delete(hit[1]); re = make(); node = rest;
      }
    }
    const tip = document.createElement('div');
    tip.className = 'def-tip'; tip.hidden = true; tip.setAttribute('role', 'dialog');
    document.body.appendChild(tip);
    const all = ROADMAP.flatMap(p => p.lessons);
    let on = null;
    const hide = () => { if (tip.hidden) return; on?.classList.remove('on'); on = null; popOut(tip); };
    const show = w => {
      const [name, def, lid] = terms[w.dataset.i], l = all.find(x => x[0] === lid);
      tip.innerHTML = `<b>${name}</b><span>${def}</span><div class="dt-links">${l && l[3] ? `<a href="${root}${l[3]}">From ${lid} · ${l[1]} ›</a>` : ''}<a href="${root}glossary.html">All terms ›</a></div>`;
      on?.classList.remove('on'); on = w; w.classList.add('on');
      tip.getAnimations().forEach(x => x.cancel()); tip.hidden = false;
      const r = w.getBoundingClientRect(), h = tip.offsetHeight, wd = tip.offsetWidth, below = r.bottom + 10 + h < innerHeight - 20;
      const left = Math.max(10, Math.min(r.left + r.width / 2 - wd / 2, innerWidth - wd - 10));
      tip.style.left = left + 'px'; tip.style.top = (below ? r.bottom + 8 : r.top - h - 8) + scrollY + 'px';
      popIn(tip, `${r.left + r.width / 2 - left}px ${below ? '0' : '100%'}`);
    };
    document.addEventListener('click', e => { const w = e.target.closest('.def-word'); if (w) { if (on === w) hide(); else show(w); } else if (!tip.contains(e.target)) hide(); });
    document.addEventListener('keydown', e => { const w = e.target.closest?.('.def-word'); if (w && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); show(w); } else if (e.key === 'Escape') hide(); });
    addEventListener('resize', hide);
  }

  // ---------- motion: the same springs as iOS. Popovers open with a slow, soft bounce and close fast ----------
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const BOUNCE = 'linear(0,.04,.143,.285,.445,.606,.756,.886,.991,1.069,1.122,1.152,1.163,1.158,1.143,1.12,1.095,1.068,1.043,1.022,1.004,.99,.981,.976,.974,.974,.976,.98,.984,.988,.992,.996,.999,1.001,1.003,1.004,1.004,1.003,1.002,1.001,1)';
  const SETTLE = 'linear(0,.048,.166,.32,.483,.637,.772,.882,.965,1.023,1.06,1.078,1.084,1.079,1.07,1.057,1.043,1.03,1.019,1.01,1.003,.998,.995,.993,.993,.993,.994,.995,.996,.997,.998,.999,1)';
  const moves = el => !still.matches && el && el.animate;
  function popIn(el, origin = 'top right') {
    if (!moves(el)) return;
    el.style.transformOrigin = origin;
    el.animate([{ opacity: 0, transform: 'scale(.82)' }, { opacity: 1, offset: .3 }, { opacity: 1, transform: 'scale(1)' }], { duration: 760, easing: BOUNCE });
    [...el.children].slice(0, 14).forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 30 + i * 28, easing: SETTLE, fill: 'backwards' }));
  }
  function popOut(el) {
    if (!moves(el)) { el.hidden = true; return; }
    el.getAnimations().forEach(a => a.cancel());
    el.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.92)' }], { duration: 170, easing: 'ease-in' }).onfinish = () => { el.hidden = true; };
  }
  // open or close a popover panel from its button
  function pop(panel, btn, open) {
    btn.setAttribute('aria-expanded', String(open));
    if (open) { panel.getAnimations().forEach(a => a.cancel()); panel.hidden = false; popIn(panel); }
    else if (!panel.hidden && !panel.dataset.closing) { panel.dataset.closing = '1'; popOut(panel); setTimeout(() => { delete panel.dataset.closing; }, 200); }
  }
  // <details> open with a springy height, and their content settles in with a little blur
  function springDetails() {
    for (const d of document.querySelectorAll('.wrap > details, details.th, .prob details')) {
      const sum = d.querySelector('summary');
      if (!sum || d.dataset.spring) continue;
      d.dataset.spring = '1';
      sum.addEventListener('click', e => {
        if (!moves(d)) return;
        e.preventDefault();
        const opening = !d.open || d.dataset.closing, from = d.offsetHeight, kids = [...d.children].filter(c => c !== sum);
        d.anim?.cancel(); delete d.dataset.closing; d.style.overflow = 'hidden';
        if (opening) {
          kids.forEach(c => c.getAnimations().forEach(a => a.cancel()));
          d.open = true;
          d.anim = d.animate({ height: [from + 'px', d.offsetHeight + 'px'] }, { duration: 900, easing: BOUNCE });
          kids.forEach(c => c.animate([{ opacity: 0, transform: 'translateY(-10px) scale(.97)', filter: 'blur(3px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 620, easing: SETTLE }));
        } else {
          d.open = false; const to = d.offsetHeight; d.open = true; d.dataset.closing = '1';
          d.anim = d.animate({ height: [from + 'px', to + 'px'] }, { duration: 560, easing: SETTLE });
          kids.forEach(c => c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' }));
        }
        d.anim.onfinish = () => {
          if (d.dataset.closing) { d.open = false; delete d.dataset.closing; kids.forEach(c => c.getAnimations().forEach(a => a.cancel())); }
          d.style.overflow = ''; d.anim = null;
        };
      });
    }
  }
  // the top bar: frosted once you scroll, with a thin reading-progress line. Section headings rise word by word
  function topBar() {
    const top = document.querySelector('.top');
    if (!top || top.querySelector('.readbar')) return;
    const bar = document.createElement('i'); bar.className = 'readbar'; top.appendChild(bar);
    let ticking = false;
    const tick = () => {
      const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
      top.classList.toggle('scrolled', y > 8);
      bar.style.transform = `scaleX(${h > 0 ? Math.min(1, y / h) : 0})`;
      ticking = false;
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(tick); } }, { passive: true });
    tick();
    for (const h of document.querySelectorAll('.wrap > h2')) {
      let k = 0;
      const walk = node => [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.data.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(part); return; }
            const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', k++); s.textContent = part; frag.append(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.classList.contains('w')) walk(n);
      });
      walk(h);
    }
  }
  // page transitions: like an iOS navigation stack. Going on in the course pushes in from the right, going back pops
  function transitions() {
    const order = ['index.html', ...ROADMAP.flatMap(p => p.lessons).filter(l => l[3]).map(l => l[3]), 'formulas.html', 'glossary.html', 'quiz.html'];
    const rank = url => { const f = decodeURIComponent(new URL(url, location.href).pathname); if (/\/$/.test(f)) return 0; const i = order.findIndex(o => f.endsWith('/' + o)); return i < 0 ? 0 : i; };
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      sessionStorage.setItem('ga-dir', rank(url.href) < rank(location.href) ? 'back' : 'forward');
    });
    const dir = () => sessionStorage.getItem('ga-dir');
    addEventListener('pageswap', e => { if (e.viewTransition && dir()) e.viewTransition.types.add(dir()); });
    addEventListener('pagereveal', e => { if (e.viewTransition && dir()) e.viewTransition.types.add(dir()); sessionStorage.removeItem('ga-dir'); });
  }

  // ---------- progress: which lessons you marked done, kept in this browser ----------
  const DONE_KEY = 'ga-done';
  const progress = {
    get() { try { return new Set(JSON.parse(localStorage.getItem(DONE_KEY)) || []); } catch { return new Set(); } },
    set(id, on) {
      const s = progress.get(); if (on) s.add(id); else s.delete(id);
      localStorage.setItem(DONE_KEY, JSON.stringify([...s]));
      document.dispatchEvent(new CustomEvent('ga-progress'));
    },
    export() {
      const data = { done: [...progress.get()], quiz: JSON.parse(localStorage.getItem('ga-quiz') || '{}'), saved: new Date().toISOString().slice(0, 10) };
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' }));
      a.download = 'gradient-atlas-progress.json'; a.click(); URL.revokeObjectURL(a.href);
    },
    import(file, then) {
      file.text().then(t => {
        const d = JSON.parse(t);
        if (Array.isArray(d.done)) localStorage.setItem(DONE_KEY, JSON.stringify(d.done));
        if (d.quiz && typeof d.quiz === 'object') localStorage.setItem('ga-quiz', JSON.stringify(d.quiz));
        document.dispatchEvent(new CustomEvent('ga-progress')); then && then(true);
      }).catch(() => then && then(false));
    },
  };

  // ---------- the drawer: every lesson, search, progress. Slides out over the page ----------
  function drawer(id, root) {
    const top = document.querySelector('.top');
    if (!top || document.querySelector('.drawer')) return;
    const all = ROADMAP.flatMap(p => p.lessons.map(l => ({ id: l[0], title: l[1], what: l[2], href: l[3], part: p.part })));
    const btn = document.createElement('button');
    btn.className = 'dr-btn'; btn.setAttribute('aria-label', 'All lessons, search and progress'); btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 4h14M2 9h14M2 14h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
    top.prepend(btn);
    const dr = document.createElement('div');
    dr.className = 'drawer';
    dr.innerHTML = `<div class="dr-back"></div><nav class="dr-in" aria-label="All lessons">
      <div class="dr-head"><b>Gradient <em>Atlas</em></b><button class="dr-x" aria-label="Close">×</button></div>
      <label class="dr-search"><svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M11 11l3.5 3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg><input type="search" placeholder="Search lessons" aria-label="Search lessons"><kbd>Ctrl K</kbd></label>
      <div class="dr-prog"><div class="bar"><i></i></div><span></span></div>
      <div class="dr-links"><a href="${root}index.html">Home</a><a href="${root}formulas.html">Formula sheet</a><a href="${root}glossary.html">Glossary</a><a href="${root}quiz.html">Quiz</a></div>
      <div class="dr-list"></div>
      <div class="dr-foot"><span>Progress is kept in this browser.</span><button class="dr-exp">Export</button><label class="dr-imp">Import<input type="file" accept=".json,application/json" hidden></label></div>
    </nav>`;
    document.body.appendChild(dr);
    const list = dr.querySelector('.dr-list'), input = dr.querySelector('input[type=search]');
    const draw = (q = '') => {
      const done = progress.get(), terms = q.toLowerCase().split(/\s+/).filter(Boolean);
      const hit = l => terms.every(t => `${l.id} ${l.title} ${l.what}`.toLowerCase().includes(t));
      list.innerHTML = ROADMAP.map(p => {
        const ls = all.filter(l => l.part === p.part && hit(l));
        if (!ls.length) return '';
        const nd = ls.filter(l => done.has(l.id)).length;
        return `<div class="dr-part"><div class="dr-pn"><span>Part ${p.part} · ${p.title} <em>${p.accent}</em></span><i>${nd}/${p.lessons.length}</i></div>` +
          ls.map(l => {
            const cls = `dr-l${l.id === id ? ' here' : ''}${done.has(l.id) ? ' done' : ''}${l.href ? '' : ' soon'}`, inner = `<i class="dot" aria-hidden="true"></i><span class="id">${l.id}</span><span class="t">${l.title}</span>`;
            return l.href ? `<a class="${cls}" href="${root}${l.href}">${inner}</a>` : `<span class="${cls}">${inner}</span>`;
          }).join('') + '</div>';
      }).join('') || '<p class="dr-none">No lesson matches. Try "softmax", "gradient" or "attention".</p>';
      const n = done.size, tot = all.length;
      dr.querySelector('.dr-prog i').style.width = `${(100 * n / tot).toFixed(1)}%`;
      dr.querySelector('.dr-prog span').textContent = `${n} of ${tot} lessons done`;
    };
    const dock = !id && window.matchMedia('(min-width: 1280px)').matches;
    const open = (on, focus) => {
      if (dock) { if (focus) input.focus(); return; }
      dr.classList.toggle('open', on); btn.setAttribute('aria-expanded', String(on));
      document.documentElement.classList.toggle('dr-lock', on);
      if (on) { draw(input.value); setTimeout(() => (focus ? input : dr.querySelector('.here') || dr.querySelector('.dr-x')).focus({ preventScroll: true }), 60); dr.querySelector('.here')?.scrollIntoView({ block: 'center' }); }
    };
    if (dock) { document.body.classList.add('dock'); dr.classList.add('open', 'docked'); }
    btn.addEventListener('click', () => open(!dr.classList.contains('open')));
    dr.querySelector('.dr-x').addEventListener('click', () => open(false));
    dr.querySelector('.dr-back').addEventListener('click', () => open(false));
    input.addEventListener('input', () => draw(input.value));
    const sheet = dr.querySelector('.dr-in');
    let x0 = null, dx = 0;
    sheet.addEventListener('touchstart', e => { if (!dock) { x0 = e.touches[0].clientX; dx = 0; } }, { passive: true });
    sheet.addEventListener('touchmove', e => { if (x0 === null) return; dx = Math.min(0, e.touches[0].clientX - x0); sheet.style.transition = 'none'; sheet.style.transform = `translateX(${dx}px)`; }, { passive: true });
    sheet.addEventListener('touchend', () => { if (x0 === null) return; sheet.style.transition = ''; sheet.style.transform = ''; if (dx < -80) open(false); x0 = null; });
    input.addEventListener('keydown', e => { if (e.key === 'Enter') { const a = list.querySelector('a.dr-l'); if (a) a.click(); } });
    document.addEventListener('keydown', e => {
      const typing = /input|textarea|select/i.test(document.activeElement?.tagName || '');
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); open(true, true); }
      else if (e.key === '/' && !typing) { e.preventDefault(); open(true, true); }
      else if (e.key === 'Escape' && dr.classList.contains('open')) open(false);
    });
    dr.querySelector('.dr-exp').addEventListener('click', () => progress.export());
    dr.querySelector('.dr-imp input').addEventListener('change', e => { const f = e.target.files[0]; if (f) progress.import(f, ok => { dr.querySelector('.dr-foot span').textContent = ok ? 'Progress imported.' : 'That file could not be read.'; }); });
    document.addEventListener('ga-progress', () => draw(input.value));
    draw();
  }

  // ---------- "On this page": the lesson's sections, plus mark as done ----------
  function contents(right) {
    const hs = [...document.querySelectorAll('.wrap > h2')];
    if (!hs.length) return;
    hs.forEach((h, i) => { if (!h.id) h.id = `sec-${i + 1}`; });
    const id = document.querySelector('script[data-lesson]')?.dataset.lesson || (document.title.match(/^(\d+\.\d+)/) || [])[1];
    const box = document.createElement('div');
    box.className = 'toc';
    box.innerHTML = `<button class="toc-btn" aria-label="On this page" aria-expanded="false" aria-haspopup="true"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 3.5h1M6 3.5h8M2 8h1M6 8h8M2 12.5h1M6 12.5h8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></button>
      <div class="toc-panel" hidden><b>On this page</b>${hs.map(h => `<a href="#${h.id}">${h.textContent.replace(/\s+/g, ' ').trim()}</a>`).join('')}
      ${id ? '<button class="done-btn" aria-pressed="false"></button>' : ''}</div>`;
    right.prepend(box);
    const btn = box.querySelector('.toc-btn'), panel = box.querySelector('.toc-panel');
    const set = open => pop(panel, btn, open);
    btn.addEventListener('click', e => { e.stopPropagation(); set(panel.hidden); });
    panel.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
    document.addEventListener('click', e => { if (!box.contains(e.target)) set(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
    if (id) {
      const mark = () => { const on = progress.get().has(id); for (const b of document.querySelectorAll('.done-btn')) { b.setAttribute('aria-pressed', String(on)); b.innerHTML = on ? '✓ Done · tap to undo' : 'Mark this lesson done'; } };
      const nav = document.getElementById('lnav');
      if (nav) { const d = document.createElement('div'); d.className = 'ldone'; d.innerHTML = '<button class="done-btn" aria-pressed="false"></button><span class="muted">Your progress shows on the home page and in the lesson list.</span>'; nav.before(d); }
      document.addEventListener('click', e => { const b = e.target.closest('.done-btn'); if (b) progress.set(id, b.getAttribute('aria-pressed') !== 'true'); });
      document.addEventListener('ga-progress', mark); mark();
    }
  }

  // ---------- soft reveals as sections scroll into view ----------
  function reveal() {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const heads = CSS.supports('animation-timeline: view()') ? '' : '.wrap > h2, ';
    const els = [...document.querySelectorAll(heads + '.walk li, .prob, details.th, .sym, .bridge pre, .lessons li, .qz, .fx-row, .std, .wrap > .card, .fcard')];
    // with "replay" on (Settings), an element that leaves the screen hides again, so it animates each time it comes back
    const replay = () => localStorage.getItem('ga-reveal-replay') !== '0';
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); if (!replay()) io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
    const away = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting && replay()) e.target.classList.remove('in'); }), { threshold: 0 });
    els.forEach((el, i) => { el.classList.add('rv'); el.style.setProperty('--rv-d', `${(i % 4) * 60}ms`); io.observe(el); away.observe(el); });
    window.gaReplayOn = () => els.forEach(el => io.observe(el));
  }

  // ---------- settings: theme, brightness, progress. Opens from the gear in the top bar ----------
  const THEMES = [['auto', 'Auto', 'Auto follows your system: iOS light by day, iOS dark at night.'], ['light', 'Light', 'Apple iOS light: a #F2F2F7 page with white cards.'],
    ['dark', 'Dark', 'Apple iOS dark: a true black page with #1C1C1E cards.'], ['atlas', 'Atlas', 'The original Gradient Atlas look: deep navy with amber.']];
  function settings() {
    const box = document.createElement('div');
    box.className = 'setwrap';
    box.innerHTML = `<button class="set-btn" aria-label="Settings" aria-expanded="false" aria-haspopup="true"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg></button>
      <div class="set-panel" hidden role="dialog" aria-label="Settings">
        <div class="sp-h"><b>Settings</b><button class="sp-reset">Reset to standard</button></div>
        <div class="sp-sec"><div class="sp-t">Theme</div><div class="seg" role="radiogroup" aria-label="Theme"><span class="thumb"></span>${THEMES.map(([k, n]) => `<button role="radio" data-v="${k}" aria-checked="false">${n}</button>`).join('')}</div><p class="sp-desc"></p></div>
        <div class="sp-sec sp-l"><div class="sp-t">Light mode brightness <i hidden>in use now</i></div><div class="sp-range"><span>Soft</span><input type="range" min="0" max="100" step="1" aria-label="Light mode brightness"><span>Bright</span></div><div class="sp-now"></div><p>100 is Apple's standard. Lower it to cut glare on a bright screen.</p></div>
        <div class="sp-sec sp-d"><div class="sp-t">Dark mode depth <i hidden>in use now</i></div><div class="sp-range"><span>Dim grey</span><input type="range" min="0" max="100" step="1" aria-label="Dark mode depth"><span>True black</span></div><div class="sp-now"></div><p>100 is Apple's true black. Lower is easier on the eyes on screens that are not OLED. Dragging it switches to dark.</p></div>
        <div class="sp-sec"><div class="sp-t">Scroll animations</div><div class="sp-sw-row"><span>Animate sections every time they come into view</span><button class="sp-sw" role="switch" aria-checked="true" aria-label="Animate sections every time they come into view"><i></i></button></div><p>On: sections fade in again each time you scroll back to them. Off: they appear once per visit and then stay.</p></div>
        <div class="sp-sec"><div class="sp-t">Progress</div><p class="sp-count" style="margin:0 0 8px"></p><div class="sp-row"><button class="sp-exp">Export progress</button><label class="sp-imp">Import<input type="file" accept=".json,application/json" hidden></label></div></div>
      </div>`;
    const btn = box.querySelector('.set-btn'), panel = box.querySelector('.set-panel'), seg = panel.querySelector('.seg'), thumb = seg.querySelector('.thumb');
    const lr = panel.querySelector('.sp-l input'), dr = panel.querySelector('.sp-d input');
    const mq = matchMedia('(prefers-color-scheme: dark)');
    lr.value = localStorage.getItem('ga-light') || 100; dr.value = localStorage.getItem('ga-dark') || 100;
    const place = () => { const on = seg.querySelector('[aria-checked="true"]'); if (on) { thumb.style.left = on.offsetLeft + 'px'; thumb.style.width = on.offsetWidth + 'px'; } };
    const show = () => {
      const v = window.gaTheme ? gaTheme() : 'atlas', look = window.gaLook ? gaLook() : {}, th = document.documentElement.dataset.theme;
      for (const b of seg.querySelectorAll('button')) b.setAttribute('aria-checked', String(b.dataset.v === v));
      panel.querySelector('.sp-desc').textContent = THEMES.find(x => x[0] === v)[2];
      panel.querySelector('.sp-l i').hidden = th !== 'light'; panel.querySelector('.sp-d i').hidden = th !== 'dark';
      const std = x => (+x === 100 ? ' · standard' : '');
      panel.querySelector('.sp-l .sp-now').textContent = `${lr.value}${std(lr.value)}${th === 'light' ? ` · page ${look.bg}, cards ${look.card}` : ''}`;
      panel.querySelector('.sp-d .sp-now').textContent = `${dr.value}${std(dr.value)}${th === 'dark' ? ` · page ${look.bg}, cards ${look.card}` : ''}`;
      const n = progress.get().size, tot = ROADMAP.flatMap(p => p.lessons).length;
      panel.querySelector('.sp-count').textContent = `${n} of ${tot} lessons marked done.`;
      place();
    };
    const setTheme = v => { localStorage.setItem('ga-theme', v); show(); };
    seg.addEventListener('click', e => {
      const b = e.target.closest('button[data-v]'); if (!b) return;
      setTheme(b.dataset.v);
      if (moves(b)) b.animate([{ transform: 'scale(1)' }, { transform: 'scale(.88)' }, { transform: 'scale(1.05)' }, { transform: 'scale(1)' }], { duration: 520, easing: BOUNCE });
    });
    lr.addEventListener('input', () => { localStorage.setItem('ga-light', lr.value); if (document.documentElement.dataset.theme !== 'light') localStorage.setItem('ga-theme', 'light'); show(); });
    dr.addEventListener('input', () => { localStorage.setItem('ga-dark', dr.value); if (document.documentElement.dataset.theme !== 'dark') localStorage.setItem('ga-theme', 'dark'); show(); });
    panel.querySelector('.sp-reset').addEventListener('click', () => { ['ga-theme', 'ga-light', 'ga-dark'].forEach(k => localStorage.removeItem(k)); lr.value = dr.value = 100; show(); });
    const sw = panel.querySelector('.sp-sw');
    const swShow = () => sw.setAttribute('aria-checked', String(localStorage.getItem('ga-reveal-replay') !== '0'));
    swShow();
    sw.addEventListener('click', () => {
      const on = localStorage.getItem('ga-reveal-replay') === '0';
      localStorage.setItem('ga-reveal-replay', on ? '1' : '0'); swShow();
      if (on && window.gaReplayOn) gaReplayOn();
    });
    panel.querySelector('.sp-exp').addEventListener('click', () => progress.export());
    panel.querySelector('.sp-imp input').addEventListener('change', e => { const f = e.target.files[0]; if (f) progress.import(f, ok => { panel.querySelector('.sp-count').textContent = ok ? 'Progress imported.' : 'That file could not be read.'; }); });
    mq.addEventListener('change', show);
    document.addEventListener('ga-progress', () => { if (!panel.hidden) show(); });
    const set = open => { pop(panel, btn, open); if (open) { show(); requestAnimationFrame(place); } };
    btn.addEventListener('click', e => { e.stopPropagation(); set(panel.hidden); });
    document.addEventListener('click', e => { if (!box.contains(e.target)) set(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
    return box;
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
    const set = open => pop(panel, btn, open);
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
        head.innerHTML = `Step <b>${st + 1}</b> of ${N} · ${wt(t)}${st < LAST ? '<span>press › for the next</span>' : '<span>done</span>'}`;
        body.innerHTML = `<p>${wt(what)}</p><div class="vals">${chips(res(R))}</div>`;
      }
      card.classList.toggle('on', live && !predicting && !blocked);
      if (fresh >= 0) { card.classList.remove('fresh'); void card.offsetWidth; card.classList.add('fresh'); }
      list.innerHTML = steps.map(([t, what, res], i) => {
        const state = !live ? 'done' : i === st ? 'on' : i < st ? 'done' : 'todo';
        const vals = predicting || blocked ? '<span class="v">?</span>' : state === 'todo' ? '<em>not computed yet</em>' : chips(res(R));
        return `<li data-s="${i}" class="${state}"><b>${i + 1} · ${wt(t)}</b><span>${wt(what)}</span><div class="vals">${vals}</div></li>`;
      }).join('');
    };
  }


  // ---------- the shared lab machinery for Part 2 onwards ----------
  // A lesson gives its numbers and pictures; the kit runs Play, ‹ ›, the step card, Predict, Nudge,
  // Break it, the ghost trail, Reset, the code panel and the terminal the same way on every page.
  // cfg: { S, id, file, nsteps, compute(), draw(R), sentence(R), steps, summary(R), codeLines(), codeHL{},
  //        focusHL(f), output(R), shown[], reset(), atStart(), ghost(), snap(), restore(s), score(), compare(out),
  //        blocked(R), tol: [exact, very close, close], onChange() }
  function labKit(cfg) {
    const S = cfg.S, N = cfg.nsteps, LAST = N - 1, $ = id => document.getElementById(id);
    Object.assign(S, { step: LAST, playing: false, manual: false, fresh: -1, focus: null, predicting: false, guess: null, ghost: null, broken: null });
    const playBtn = $('play'), term = $('term'), dots = $('dots'), predOut = $('predOut'), brkOut = $('brkOut');
    let timer = null, panel = null, ghostTimer = null, nudgeSaved = null, drawSteps = null;
    for (let i = 0; i < N; i++) dots.appendChild(document.createElement('i'));
    const k = { LAST, get panel() { return panel; } };
    k.live = () => S.playing || S.manual;
    k.reached = st => !k.live() || S.step >= st;
    k.hide = st => S.predicting || !k.reached(st);
    k.stop = () => { S.playing = false; clearTimeout(timer); playBtn.textContent = 'Play'; };
    k.renderTerm = R => {
      if (S.predicting) { term.innerHTML = `<span class="prompt">$ python ${cfg.file}</span>\n<span class="prompt">(output hidden while you predict)</span>`; return; }
      const all = cfg.output(R), shown = k.live() ? Math.min(all.length, cfg.shown[S.step]) : all.length;
      const fresh = k.live() ? shown - 1 : -1;
      term.innerHTML = `<span class="prompt">$ python ${cfg.file}</span>\n` +
        all.slice(0, shown).map((l, i) => `<span class="out${i === fresh ? ' new' : ''}">${esc(l)}</span>`).join('') +
        (shown < all.length ? '<span class="cursor"></span>' : '');
    };
    k.renderCode = () => {
      const hl = S.focus !== null && cfg.focusHL ? cfg.focusHL(S.focus) : cfg.codeHL[S.step];
      if (!panel || !panel.editing) $('code').innerHTML = codeHTML(cfg.codeLines(), hl);
    };
    k.render = () => {
      const R = cfg.compute();
      cfg.draw(R);
      k.renderCode(); k.renderTerm(R);
      $('sentence').innerHTML = cfg.sentence(R);
      [...dots.children].forEach((d, i) => d.classList.toggle('on', i === S.step));
      drawSteps(R, { st: S.step, live: k.live(), predicting: S.predicting, fresh: S.fresh, blocked: cfg.blocked ? cfg.blocked(R) : null });
      for (const b of document.querySelectorAll('#reset, .reset2')) b.disabled = cfg.atStart();
    };
    k.go = st => { S.step = Math.max(0, Math.min(LAST, st)); S.fresh = S.step; k.render(); S.fresh = -1; };
    const tick = () => {
      if (!S.playing) return;
      if (S.step >= LAST) { k.stop(); k.render(); score(); return; }
      k.go(S.step + 1); timer = setTimeout(tick, cfg.stepMs || 1700);
    };
    k.full = () => { S.step = LAST; S.manual = false; };
    k.changed = () => { panel.exit(); k.stop(); k.full(); k.render(); if (cfg.onChange) cfg.onChange(); };
    k.markGhost = () => {
      if (!S.ghost) S.ghost = cfg.ghost();
      clearTimeout(ghostTimer);
      ghostTimer = setTimeout(() => { S.ghost = null; k.render(); }, 2200);
    };
    k.setFocus = f => { k.stop(); k.full(); S.focus = S.focus === f ? null : f; k.render(); };
    playBtn.onclick = () => {
      if (S.playing) { k.stop(); k.render(); return; }
      panel.exit(); S.focus = null; S.manual = false; S.playing = true; playBtn.textContent = 'Pause';
      k.go(0); timer = setTimeout(tick, cfg.stepMs || 1700);
    };
    const walk = dir => {
      k.stop(); S.focus = null; $('allSteps').open = false;
      if (!S.manual) { S.manual = true; k.go(dir > 0 ? 0 : LAST - 1); } else k.go(S.step + dir);
    };
    $('prev').onclick = () => walk(-1);
    $('next').onclick = () => walk(1);
    const showPred = () => { $('predIdle').hidden = S.predicting; $('predAsk').hidden = !S.predicting; };
    const showBreak = msg => { brkOut.innerHTML = msg; $('brkUndo').hidden = !S.broken; };
    k.resetAll = () => {
      panel.exit(); k.stop(); k.markGhost(); cfg.reset();
      k.full(); S.focus = null; S.predicting = false; S.broken = null; showPred(); showBreak('');
      k.render(); if (cfg.onChange) cfg.onChange();
    };
    for (const b of document.querySelectorAll('#reset, .reset2')) b.onclick = k.resetAll;
    for (const t of document.querySelectorAll('.tab-b')) t.addEventListener('click', () => {
      for (const o of document.querySelectorAll('.tab-b')) { const on = o === t; o.setAttribute('aria-selected', String(on)); $(o.dataset.tab).hidden = !on; }
    });
    $('predStart').onclick = () => {
      k.stop(); panel.exit(); S.focus = null; S.predicting = true; S.guess = null; k.full();
      predOut.textContent = ''; showPred(); k.render();
      $('guess').value = ''; $('guess').focus();
    };
    $('predReveal').onclick = () => {
      const g = parseFloat($('guess').value);
      if (!Number.isFinite(g)) { predOut.className = 'live'; predOut.textContent = 'Type a number first.'; return; }
      S.guess = g; S.predicting = false; showPred();
      predOut.className = 'live'; predOut.textContent = 'Watch it being worked out…';
      S.manual = false; S.playing = true; playBtn.textContent = 'Pause';
      k.go(0); timer = setTimeout(tick, 1100);
    };
    $('guess').addEventListener('keydown', e => { if (e.key === 'Enter') $('predReveal').click(); });
    const score = () => {
      if (S.guess === null) return;
      const [real, dg, name, hint] = cfg.score(), off = Math.abs(S.guess - real), [t0, t1, t2] = cfg.tol || [0.0005, 0.01, 0.05];
      const verdict = off < t0 ? 'Exact.' : off < t1 ? 'Very close.' : off < t2 ? 'Close.' : 'Not yet. ' + hint;
      predOut.className = 'live' + (off < t1 ? ' ok' : '');
      predOut.textContent = `You said ${show(S.guess, dg)}. The real ${name} is ${show(real, dg)}, off by ${show(off, dg)}. ${verdict}`;
      S.guess = null;
    };
    k.nudge = html => {
      $('nudgeGo').onclick = () => {
        if (!nudgeSaved) nudgeSaved = { step: S.step, focus: S.focus, manual: S.manual };
        $('nudgeOut').innerHTML = html() + '<p class="nudge-note">Your values did not change: the nudge is a what-if. Undo clears it.</p>';
        $('nudgeUndo').hidden = false;
        k.stop(); k.full(); k.render();
      };
      $('nudgeUndo').onclick = () => {
        $('nudgeOut').innerHTML = ''; $('nudgeUndo').hidden = true;
        if (nudgeSaved) { S.step = nudgeSaved.step; S.focus = nudgeSaved.focus; S.manual = nudgeSaved.manual; nudgeSaved = null; }
        k.render();
      };
    };
    k.picker = (boxId, items, onPick, first = 0) => {
      const box = $(boxId);
      box.innerHTML = items.map(([v, t], i) => `<button class="chip-b" data-k="${v}" aria-pressed="${i === first}">${t}</button>`).join('');
      box.addEventListener('click', e => {
        const b = e.target.closest('.chip-b'); if (!b) return;
        for (const o of box.children) o.setAttribute('aria-pressed', String(o === b));
        onPick(b.dataset.k);
      });
    };
    k.breakIt = (btnId, change, msg) => {
      $(btnId).onclick = () => {
        k.stop(); panel.exit(); k.markGhost();
        if (!S.broken) S.broken = cfg.snap();
        const before = cfg.compute(); change(); const after = cfg.compute();
        S.focus = null; k.full(); k.render(); showBreak(msg(before, after));
        if (cfg.onChange) cfg.onChange();
      };
    };
    $('brkUndo').onclick = () => { k.markGhost(); cfg.restore(S.broken); S.broken = null; k.render(); showBreak('Back to your numbers.'); if (cfg.onChange) cfg.onChange(); };
    for (const id of ['math', 'tbl']) {
      const e = $(id); if (!e) continue;
      const pickF = t => k.setFocus(cfg.focusKey ? cfg.focusKey(t.dataset.f) : t.dataset.f);
      e.addEventListener('click', ev => { const t = ev.target.closest('[data-f]'); if (t) pickF(t); });
      e.addEventListener('keydown', ev => { const t = ev.target.closest('[data-f]'); if (t && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); pickF(t); } });
    }
    k.start = () => {
      drawSteps = stepView(cfg.steps, { jump: i => { k.stop(); S.focus = null; S.manual = true; k.go(i); }, summary: cfg.summary });
      panel = codePanel({
        editor: $('editor'), area: $('area'), runBtn: $('runpy'), editBtn: $('edit'), check: $('check'),
        code: () => plain(cfg.codeLines()), expected: () => cfg.output(cfg.compute()),
        showOutput: text => { term.innerHTML = `<span class="prompt">$ python ${cfg.file}</span>\n` + text.split('\n').map(l => `<span class="out">${esc(l)}</span>`).join(''); },
        reset: k.render,
      });
      notes(); theory(); menu(cfg.id, '../'); lessonNav(cfg.id, '../');
      k.render();
      window.__lab = {
        code: () => plain(cfg.codeLines()),
        terminal: () => [...term.querySelectorAll('.out')].map(e => e.textContent).join('\n'),
        compare: cfg.compare,
      };
    };
    return k;
  }

  return { npexp, labKit, menu, progress, anim, playButton, stepper, stepView, chips, zoomable, theory, slider, lessonNav, py, show, r1, sgn, col, esc, notes, tok, plain, codeHTML, runPython, codePanel };
})();
