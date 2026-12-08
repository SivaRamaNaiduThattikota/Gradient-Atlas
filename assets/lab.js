// Shared helpers for every lesson: number formats that match Python,
// (i) notes, the code panel, and running code in Pyodide in the browser.
const GA = (() => {
  const PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v314.0.7/full/';

  // same text as Python's f"{v:.2f}" and f"{v:+.2f}"
  function py(v, digits = 2, plus = false) {
    const neg = v < 0 || Object.is(v, -0);
    return (neg ? '-' : plus ? '+' : '') + Math.abs(v).toFixed(digits);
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

  return { py, show, r1, sgn, col, esc, notes, tok, plain, codeHTML, runPython, codePanel };
})();
