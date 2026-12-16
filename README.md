# Gradient Atlas

The math behind neural networks, made visible. Each lesson shows one idea as an
interactive diagram, the formula with live numbers, short NumPy code and its real
output, all computed from the same values.

Roadmap: 19 parts, 111 lessons: Parts 1-8 go from a single neuron to a tiny GPT, Parts 9-14 cover the classical ML algorithms formula first (linear models, distance and margin methods, trees and ensembles, clustering, dimension reduction, anomalies and evaluation), and Parts 15-19 build a RAG assistant for a made-up expense-app guide (documents and chunks, retrieval, generation, evaluation, running it safely). Every lab from Part 9 on has a NumPy | scikit-learn toggle. See `roadmap.js`. `formulas.html` (built by `node build/cheatsheet.mjs`) lists every lesson's formula, and `quiz.html` has review questions per part.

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

## Framework lessons (Part 6)

The browser cannot run TensorFlow or PyTorch, so their output is produced on a real install:

    node build/fw.mjs lessons/6-2-framework-mlp.html

It runs the lesson's TensorFlow and PyTorch code for every slider setting and writes
`lessons/data/<lesson>.fw.js`. The page shows that output, and `check.mjs` fails if it differs
from the live NumPy output by one character or if the framework code changed since the run.
Needs Python with `tensorflow-cpu` and `torch`.


## Look and feel

- Themes: Auto, Light and Dark use Apple's iOS colours; Atlas is the original navy. `assets/boot.js` applies the saved theme in `<head>` before the first paint, so every page loads it there.
- Lesson diagrams draw with fixed hex colours. In the iOS themes `assets/site.css` swaps each of those colours for a theme variable with attribute selectors, so lessons need no changes. Add any new diagram colour to that list.
- Glossary terms live in `assets/terms.js`. They feed `glossary.html` and the dotted, tappable words in each lesson.
- Progress (lessons marked done, quiz answers) is kept in localStorage and can be exported and imported from the drawer or the settings panel.
