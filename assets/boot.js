// Runs in <head> before the page is drawn, so the saved theme shows from the first frame.
// Themes: auto (follows the system), light and dark (Apple's iOS colours), atlas (the original navy).
(function () {
  var h = document.documentElement;
  window.gaTheme = function () {
    var v = localStorage.getItem('ga-theme') || 'auto';
    var dark = v === 'dark' || (v === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
    h.dataset.theme = v === 'atlas' ? 'atlas' : dark ? 'dark' : 'light';
    h.classList.toggle('ios', v !== 'atlas');
    return v;
  };
  // Brightness: ga-light and ga-dark go from 0 to 100. 100 is Apple's standard:
  // iOS light is a #F2F2F7 page with white cards, iOS dark a true black page with #1C1C1E cards.
  window.gaLook = function () {
    var dk = h.dataset.theme === 'dark', s = h.style;
    var t = +(localStorage.getItem(dk ? 'ga-dark' : 'ga-light') || 100) / 100;
    var P = dk ? { bg: [[42, 42, 42], [0, 0, 0]], card: [[58, 58, 60], [28, 28, 30]] }
               : { bg: [[208, 208, 214], [242, 242, 247]], card: [[232, 232, 236], [255, 255, 255]] };
    var hex = function (c) { return '#' + c.map(function (x) { return (x < 16 ? '0' : '') + x.toString(16); }).join('').toUpperCase(); };
    var o = {};
    for (var k in P) o[k] = hex(P[k][0].map(function (x, i) { return Math.round(x + (P[k][1][i] - x) * t); }));
    s.setProperty('--bg', o.bg); s.setProperty('--card', o.card);
    return o;
  };
  window.gaTheme();
  window.gaLook();
})();
