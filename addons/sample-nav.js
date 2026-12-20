/* Sample switcher for the full-screen samples: "‹ 2 of 4 ›" pill, top left.
   Loaded only by the public samples (<script id="sampleNav" ...>); deploy.sh new-order strips it,
   so order pages never get it. Hidden inside the sales page's phone frame, which has its own tabs.
   Like the "get one made" pill, it shows on the intro and at the end only, so it never covers a caption.
   Left/right arrow keys switch too (not while typing in the lock).
   Also shows a "You're Dad..." card before the page opens, so a visitor knows whose shoes they're in.
   The `you` lines must never give away the present. */
(function () {
  if (window.top !== window.self) return;
  var SAMPLES = [
    { dir: 'sample-dad',    name: 'For Dad',
      you: "You're Dad. It's Christmas morning, and Laura's sent you this link." },
    { dir: 'sample-mum',    name: 'For Mum',
      you: "You're Mum. It's Christmas morning, and Sophie's sent you this link." },
    { dir: 'sample-kid',    name: 'For Ellie',
      you: "You're Ellie. It's Christmas morning, and Mum and Dad have handed you a phone." },
    { dir: 'sample-nan',    name: 'For Nan',
      you: "You're Nan. It's Christmas morning, and Josh and the cousins have sent you this link." },
    { dir: 'sample-tudor',  name: 'A theme',
      you: "You're Ruth, and you've read every book about Henry VIII. It's Christmas morning, and Sam's sent you this link." },
    { dir: 'sample-menu',   name: 'A dinner',
      you: "You're Maya. It's Christmas morning, and Joe's given you a card with a code to scan." },
    { dir: 'sample',        name: 'Drawn',
      you: "You're Priya. It's Christmas morning, and Tom's sent you this link." }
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

  /* the card before the page */
  css.textContent +=
    '#sampleSet{position:fixed;inset:0;z-index:70;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;' +
    'padding:24px;text-align:center;background:#0d1222;color:#f7f1e6;transition:opacity .5s ease}' +
    '#sampleSet.off{opacity:0;pointer-events:none}' +
    '#sampleSet small{font:600 15px/1.4 "Archivo",system-ui,sans-serif;color:#c3c5cf}' +
    '#sampleSet p{max-width:17em;font:600 clamp(26px,6.6vw,42px)/1.25 "Fraunces",Georgia,serif;text-wrap:balance}' +
    '#sampleSet button{min-height:52px;padding:0 34px;border:0;border-radius:999px;background:#d9a943;color:#14192b;cursor:pointer;' +
    'font:700 17px/1 "Archivo",system-ui,sans-serif}' +
    '#sampleSet button:focus-visible{outline:3px solid #f0d48a;outline-offset:3px}' +
    'html.sampleHeld,html.sampleHeld body{overflow:hidden}';
  var root = document.documentElement;
  var set = document.createElement('div');
  set.id = 'sampleSet';
  set.setAttribute('role', 'dialog');
  set.setAttribute('aria-modal', 'true');
  set.setAttribute('aria-labelledby', 'sampleYou');
  set.innerHTML = '<small>A sample Drumroll page</small><p id="sampleYou"></p><button type="button">Open it</button>';
  set.querySelector('p').textContent = SAMPLES[i].you;
  root.classList.add('sampleHeld');
  document.body.appendChild(set);
  set.querySelector('button').focus({ preventScroll: true });
  set.querySelector('button').onclick = function () {
    root.classList.remove('sampleHeld');
    scrollTo(0, 0);
    set.classList.add('off');
    setTimeout(function () { set.remove(); }, 500);
  };
})();
