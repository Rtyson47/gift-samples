/* Sample bar for the full-screen samples: "‹ Prices | Samples" pill, top left, there all the way through.
   Samples opens a list of all of them, so nobody has to page round to get out (Kristen, 2026-12-21).
   Loaded only by the public samples (<script id="sampleNav" ...>); deploy.sh new-order strips it,
   so order pages never get it. Hidden inside the sales page's phone frame, which has its own tabs.
   Prices goes back to the sales page the visitor came from (/simple/, /interactive/ or the root).
   Left/right arrow keys switch too (not while typing in the lock), and stop at the ends.
   Also shows a "You're Dad..." card before the page opens, so a visitor knows whose shoes they're in.
   The pill stays usable over the card, and the card has its own previous/next links, so people can flick through without opening each one.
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
  var i = SAMPLES.findIndex(function (s) { return s.dir === here; });   // -1: a sample left out of the list (sample-photos)
  var url = function (s) { return '../' + s.dir + '/'; };

  /* visit counter (GoatCounter, no cookies). It lives here, not in the sample pages, because sample/ is the order template:
     deploy.sh strips this file from orders, so customers' gift pages are never counted. */
  var gc = document.createElement('script');
  gc.async = true;
  gc.src = 'https://gc.zgo.at/count.js';
  gc.setAttribute('data-goatcounter', 'https://drumrollgifts.goatcounter.com/count');
  gc.setAttribute('data-goatcounter-settings', JSON.stringify({ path: '/' + here + '/' }));
  document.head.appendChild(gc);

  /* which sales page to go back to; remembered while they move between samples */
  var from = '';
  try {
    var r = document.referrer && new URL(document.referrer);
    if (r && r.origin === location.origin) {
      var last = r.pathname.replace(/index\.html$/, '').split('/').filter(Boolean).pop();
      if (last === 'simple' || last === 'interactive') from = last + '/';
      else if (r.pathname.replace(/index\.html$/, '') === new URL('../', location.href).pathname) from = './';
      if (from) sessionStorage.setItem('drFrom', from);
    }
    from = from || sessionStorage.getItem('drFrom') || '';
  } catch (e) {}
  var prices = '../' + (/^(simple|interactive)\/$/.test(from) ? from : '') + '#price';
  document.querySelectorAll('#sampleTag, #credits a[href="../"]').forEach(function (a) { a.href = prices; });

  var css = document.createElement('style');
  css.textContent =
    '#sampleNavBar{position:fixed;left:12px;top:max(12px, env(safe-area-inset-top));z-index:80;color:#fff;font:600 14px/1 "Archivo",system-ui,sans-serif}' +
    '#sampleNavBar .pill,#sampleNavBar ul{background:rgba(10,12,20,.82);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);' +
    'border:1px solid rgba(255,255,255,.18);box-shadow:0 6px 20px rgba(0,0,0,.35)}' +
    '#sampleNavBar .pill{display:inline-flex;border-radius:999px;overflow:hidden}' +
    '#sampleNavBar a,#sampleNavBar button{display:flex;align-items:center;min-height:44px;padding:0 15px;border:0;background:none;color:#fff;' +
    'font:inherit;text-decoration:none;cursor:pointer;white-space:nowrap}' +
    '#sampleNavBar button{border-left:1px solid rgba(255,255,255,.18)}' +
    '#sampleNavBar a:hover,#sampleNavBar button:hover{background:rgba(255,255,255,.14)}' +
    '#sampleNavBar a:focus-visible,#sampleNavBar button:focus-visible{outline:2px solid #f0d48a;outline-offset:-3px}' +
    '#sampleNavBar ul{list-style:none;margin:8px 0 0;padding:6px 0;border-radius:16px;background:rgba(10,12,20,.96);max-height:calc(100vh - 90px);overflow:auto}' +
    '#sampleNavBar ul[hidden]{display:none}#sampleNavBar [aria-current]{color:#f0d48a}' +
    '@media(max-width:900px){#rhyme{top:calc(max(12px, env(safe-area-inset-top)) + 58px) !important}}';   // the running tally sits under the pill
  document.head.appendChild(css);

  var bar = document.createElement('nav');
  bar.id = 'sampleNavBar';
  bar.setAttribute('aria-label', 'Prices and other samples');
  bar.innerHTML =
    '<div class="pill"><a href="' + prices + '" aria-label="Back to prices">&lsaquo;&nbsp;Prices</a>' +
    '<button type="button" aria-expanded="false" aria-controls="sampleList">Samples</button></div>' +
    '<ul id="sampleList" hidden>' + SAMPLES.map(function (s, k) {
      return '<li><a href="' + url(s) + '"' + (k === i ? ' aria-current="page"' : '') + '>' + s.name + '</a></li>';
    }).join('') + '</ul>';
  document.body.appendChild(bar);
  var btn = bar.querySelector('button'), list = bar.querySelector('ul');
  var open = function (on) { list.hidden = !on; btn.setAttribute('aria-expanded', on); };
  btn.onclick = function () { open(list.hidden); };
  /* a tap elsewhere only closes the list: it mustn't also move the page on in tap mode */
  document.addEventListener('click', function (e) {
    if (list.hidden || bar.contains(e.target)) return;
    open(false); e.preventDefault(); e.stopPropagation();
  }, true);

  addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !list.hidden) { open(false); btn.focus(); return; }
    var t = e.target;
    if (i < 0 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    var to = e.key === 'ArrowLeft' ? SAMPLES[i - 1] : e.key === 'ArrowRight' ? SAMPLES[i + 1] : 0;
    if (to) location.href = url(to);
  });

  /* the lock: a visitor who doesn't know the answer can still see what's behind it */
  var gate = document.getElementById('gate'), note = document.getElementById('note'), box = document.getElementById('gatebox');
  if (gate && note && box) {
    css.textContent += '#lockPeek{min-height:44px;padding:0 14px;border:0;background:none;color:#c3c5cf;cursor:pointer;font:500 15px/1.2 "Archivo",system-ui,sans-serif;' +
      'text-decoration:underline;text-underline-offset:4px}#gate.done #lockPeek{display:none}';
    var peek = document.createElement('button');
    peek.type = 'button'; peek.id = 'lockPeek'; peek.textContent = 'Or open it for me';
    peek.onclick = function () {
      gate.classList.add('done'); note.classList.add('show');
      setTimeout(function () { note.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }, 450);
    };
    box.appendChild(peek);
  }
  if (i < 0) return;

  /* the card before the page */
  css.textContent +=
    '#sampleSet{position:fixed;inset:0;z-index:70;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;' +
    'padding:24px;text-align:center;background:#0d1222;color:#f7f1e6;transition:opacity .5s ease}' +
    '#sampleSet.off{opacity:0;pointer-events:none}' +
    '#sampleSet small{font:600 15px/1.4 "Archivo",system-ui,sans-serif;color:#c3c5cf}' +
    '#sampleSet p{max-width:17em;font:600 clamp(26px,6.6vw,42px)/1.25 "Fraunces",Georgia,serif;text-wrap:balance}' +
    '#sampleSet button{min-height:52px;padding:0 34px;border:0;border-radius:999px;background:#d9a943;color:#14192b;cursor:pointer;' +
    'font:700 17px/1 "Archivo",system-ui,sans-serif}' +
    '#sampleSet .flick{display:flex;justify-content:center;gap:28px;margin-top:-10px}' +
    '#sampleSet a{display:flex;align-items:center;min-height:44px;color:#c3c5cf;font:500 15px/1.2 "Archivo",system-ui,sans-serif;text-underline-offset:4px}' +
    '#sampleSet button:focus-visible{outline:3px solid #f0d48a;outline-offset:3px}' +
    'html.sampleHeld,html.sampleHeld body{overflow:hidden}';
  var root = document.documentElement;
  var set = document.createElement('div');
  set.id = 'sampleSet';
  set.setAttribute('role', 'dialog');
  set.setAttribute('aria-labelledby', 'sampleYou');
  set.innerHTML = '<small>A sample Drumroll page</small><p id="sampleYou"></p><button type="button">Open it</button><div class="flick">' +
    (SAMPLES[i - 1] ? '<a class="prev" href="' + url(SAMPLES[i - 1]) + '" aria-label="Previous sample: ' + SAMPLES[i - 1].name + '">&lsaquo;&nbsp;' + SAMPLES[i - 1].name + '</a>' : '') +
    (SAMPLES[i + 1] ? '<a class="next" href="' + url(SAMPLES[i + 1]) + '" aria-label="Next sample: ' + SAMPLES[i + 1].name + '">' + SAMPLES[i + 1].name + '&nbsp;&rsaquo;</a>' : '') + '</div>';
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
