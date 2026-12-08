# Gradient Atlas

The math behind neural networks, made visible. Each lesson shows one idea as an
interactive diagram, the formula with live numbers, short NumPy code and its real
output, all computed from the same values.

Roadmap: 7 parts, 41 lessons, from a single neuron to attention. See `roadmap.js`.

## Layout

- `index.html` home page and course map, built from `roadmap.js`
- `lessons/` one HTML page per lesson
- `assets/site.css`, `assets/lab.js` shared styles and helpers (number formats that match
  Python, (i) notes, the code panel, Pyodide in the browser)
- `build/check.mjs` the publish gate

## Check before publishing

    node build/check.mjs

For every built lesson it runs the Python panel in Pyodide and compares the output with
the terminal, diagram, formula and table, for the defaults and 30 random slider states
set through the real inputs. It also checks a 390px phone layout, console errors, Play
and every (i) note. It exits non-zero on any mismatch.

Needs `playwright-core` with system Chrome and the Node `pyodide` package (with the NumPy
wheel). Set `GA_TOOLS` to the folder that holds them. `GA_NOFONTS=1` skips web fonts when
they are slow to load.
