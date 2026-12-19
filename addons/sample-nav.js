/* Sample switcher for the full-screen samples: "‹ 2 of 4 ›" pill, top left.
   Loaded only by the public samples (<script id="sampleNav" ...>); deploy.sh new-order strips it,
   so order pages never get it. Hidden inside the sales page's phone frame, which has its own tabs.
   Like the "get one made" pill, it shows on the intro and at the end only, so it never covers a caption.
   Left/right arrow keys switch too (not while typing in the lock). */
(function () {
  if (window.top !== window.self) return;
  var SAMPLES = [
    { dir: 'sample-dad',    name: 'For Dad' },
    { dir: 'sample-mum',    name: 'For Mum' },
    { dir: 'sample-kid',    name: 'For Ellie' },
    { dir: 'sample-nan',    name: 'For Nan' },
    { dir: 'sample-tudor',  name: 'A theme' },
    { dir: 'sample-menu',   name: 'A dinner' },
    { dir: 'sample',        name: 'Drawn' }
  ];
  var parts = location.pathname.split('/').filter(Boolean);
  if (parts[parts.length - 1] === 'index.html') parts.pop();
  var here = parts[parts.length - 1];
  var i = SAMPLES.findIndex(function (s) { return s.dir === here; });
  if (i < 0) return;
  var n = SAMPLES.length;
  var prev = SAMPLES[(i - 1 + n) % n], next = SAMPLES[(i + 1) % n];
  var url = function (s) { return '../' + s.dir + '/'; };

  var css = document.createElement('style');
  css.textContent =
    '#sampleNavBar{position:fixed;left:12px;top:max(12px, env(safe-area-inset-top));z-index:50;display:flex;align-items:center;' +
    'background:rgba(10,12,20,.72);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.18);' +
    'border-radius:999px;box-shadow:0 6px 20px rgba(0,0,0,.35);color:#fff;font:600 11px/1 "Archivo",system-ui,sans-serif;' +
    'letter-spacing:.14em;text-transform:uppercase;transition:opacity .3s ease}' +
    '#sampleNavBar a{display:flex;align-items:center;justify-content:center;width:38px;height:36px;color:#fff;text-decoration:none;' +
    'font-size:20px;letter-spacing:0;border-radius:999px}' +
    '#sampleNavBar a:hover,#sampleNavBar a:focus-visible{background:rgba(255,255,255,.14);outline:none}' +
    '#sampleNavBar span{padding:0 2px;white-space:nowrap}';
  document.head.appendChild(css);

  var bar = document.createElement('nav');
  bar.id = 'sampleNavBar';
  bar.setAttribute('aria-label', 'Other samples');
  bar.innerHTML =
    '<a href="' + url(prev) + '" aria-label="Previous sample: ' + prev.name + '" title="' + prev.name + '">&lsaquo;</a>' +
    '<span>Sample ' + (i + 1) + ' of ' + n + '</span>' +
    '<a href="' + url(next) + '" aria-label="Next sample: ' + next.name + '" title="' + next.name + '">&rsaquo;</a>';
  document.body.appendChild(bar);

  var show = function () {
    var doc = document.documentElement;
    var on = scrollY < innerHeight * 0.4 || scrollY + innerHeight > doc.scrollHeight - innerHeight * 0.6;
    bar.style.opacity = on ? 1 : 0;
    bar.style.pointerEvents = on ? 'auto' : 'none';
  };
  addEventListener('scroll', show, { passive: true });
  addEventListener('resize', show);
  show();

  addEventListener('keydown', function (e) {
    var t = e.target;
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    if (e.key === 'ArrowLeft') location.href = url(prev);
    else if (e.key === 'ArrowRight') location.href = url(next);
  });
})();
