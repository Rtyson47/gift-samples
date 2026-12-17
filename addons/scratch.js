/* ============================================================
   Scratch-off card add-on for gift-reveal pages.
   deploy.sh build copies templates/addons/ to /addons/ in dist/, so a page
   (sample or order) loads it with:
     <link rel="stylesheet" href="../addons/scratch.css">
     <script src="../addons/scratch.js"></script>
   and switches it on with:
     ScratchCard.attach(element, {
       label: 'Scratch me',          // printed on the foil
       threshold: 0.6,               // share cleared before the rest clears itself
       buttonDelay: 8000,            // ms after the card is on screen before "Tap to reveal" shows
       buttonAfter: someElement,     // where the button goes (default: right after element)
       onReveal: () => {},           // runs once, however it was revealed
       foil: 'silver',               // or 'gold'; pick the one that contrasts with the card
       armed: true                   // false = foil ignores touches until handle.arm(true)
     });
   Use armed:false when the card moves with the scroll (an envelope reveal), so a
   finger on it still scrolls the page until it has settled; then call arm(true).
   The element must be position:relative or absolute; the foil covers it exactly.
   Scratching never scrolls the page: touch-action:none and a non-passive
   touchmove listener sit on the foil canvas only.
============================================================ */
(function () {
  'use strict';
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  const FOILS = {  // pick one that contrasts with what is underneath
    silver: { stops: ['#8b9097', '#e8ebee', '#aeb3ba', '#f5f7f9', '#969ca3', '#cfd3d8'], ink: '40,44,52' },
    gold:   { stops: ['#9c7a35', '#e9cf86', '#c39a45', '#f4e2a6', '#a8843c', '#d9b867'], ink: '58,42,14' },
  };
  function drawFoil(ctx, w, h, label, dpr, foil) {
    const f = FOILS[foil] || FOILS.silver;
    ctx.globalCompositeOperation = 'source-over';
    const g = ctx.createLinearGradient(0, 0, w, h);
    [0, .22, .45, .62, .82, 1].forEach((at, i) => g.addColorStop(at, f.stops[i]));
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    // fine diagonal brushing + sparkles, seeded so a redraw looks the same
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    ctx.globalAlpha = .08; ctx.strokeStyle = '#fff'; ctx.lineWidth = dpr;
    for (let x = -h; x < w; x += 5 * dpr) { ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + h, 0); ctx.stroke(); }
    ctx.globalAlpha = .55; ctx.fillStyle = '#fff8dc';
    for (let i = 0; i < (w * h) / (900 * dpr * dpr); i++) ctx.fillRect(rnd() * w, rnd() * h, dpr, dpr);
    ctx.globalAlpha = 1;
    // label
    const fs = Math.max(13 * dpr, Math.min(w * .075, 26 * dpr));
    ctx.font = `700 ${fs}px Archivo, system-ui, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = `rgba(${f.ink},.62)`;
    const txt = label.toUpperCase().split('').join(String.fromCharCode(8202));
    ctx.fillText(txt, w / 2, h / 2);
    ctx.font = `600 ${fs * .48}px Archivo, system-ui, sans-serif`;
    ctx.fillStyle = `rgba(${f.ink},.45)`;
    ctx.fillText('with your finger', w / 2, h / 2 + fs * 1.05);
  }

  function burst(fromEl) {
    if (reduced()) return;
    const r = fromEl.getBoundingClientRect();
    const c = document.createElement('canvas');
    c.className = 'sc-burst';
    document.body.appendChild(c);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    c.width = innerWidth * dpr; c.height = innerHeight * dpr;
    const x = c.getContext('2d');
    const cx = (r.left + r.width / 2) * dpr, cy = (r.top + r.height / 2) * dpr;
    const colors = ['#e8c06a', '#f3ecdf', '#5ef0a4', '#8f7dff', '#ff6f61'];
    const bits = Array.from({ length: 70 }, () => {
      const a = Math.random() * Math.PI * 2, v = (3 + Math.random() * 6) * dpr;
      return { px: cx, py: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3 * dpr,
        w: (4 + Math.random() * 4) * dpr, h: (6 + Math.random() * 7) * dpr,
        rot: Math.random() * 6, vr: (Math.random() - .5) * .3, col: colors[Math.random() * colors.length | 0] };
    });
    const t0 = performance.now();
    (function anim(t) {
      x.clearRect(0, 0, c.width, c.height);
      const life = (t - t0) / 1600;
      bits.forEach(b => {
        b.px += b.vx; b.py += b.vy; b.vy += .22 * dpr; b.vx *= .985; b.rot += b.vr;
        x.save(); x.globalAlpha = Math.max(0, 1 - life); x.translate(b.px, b.py); x.rotate(b.rot);
        x.fillStyle = b.col; x.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); x.restore();
      });
      if (life < 1) requestAnimationFrame(anim); else c.remove();
    })(t0);
  }

  function attach(el, opts = {}) {
    const o = Object.assign({ label: 'Scratch me', threshold: .6, buttonDelay: 8000, onReveal: null, armed: true, foil: 'silver' }, opts);
    const cv = document.createElement('canvas');
    cv.className = 'sc-foil';
    cv.setAttribute('aria-hidden', 'true');
    el.appendChild(cv);
    el.classList.add('sc-card');
    let armed = false, onScreen = false, timer = null;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    let dpr = 1, revealed = false, touched = false, moves = 0, last = null, down = false;

    function size() {
      const w = el.offsetWidth, h = el.offsetHeight;
      if (!w || !h) return;
      const nd = Math.min(devicePixelRatio || 1, 2);
      if (cv.width === Math.round(w * nd) && cv.height === Math.round(h * nd)) return;
      let keep = null;
      if (touched && cv.width) { keep = document.createElement('canvas'); keep.width = cv.width; keep.height = cv.height; keep.getContext('2d').drawImage(cv, 0, 0); }
      dpr = nd; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      if (keep) { ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(keep, 0, 0, cv.width, cv.height); }
      else drawFoil(ctx, cv.width, cv.height, o.label, dpr, o.foil);
    }
    size();
    if ('ResizeObserver' in window) new ResizeObserver(size).observe(el);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!touched && !revealed) drawFoil(ctx, cv.width, cv.height, o.label, dpr, o.foil); });

    const pt = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * cv.width, y: (e.clientY - r.top) / r.height * cv.height }; };
    function scratch(p) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineCap = ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(30 * dpr, cv.width * .13);
      ctx.beginPath(); ctx.moveTo((last || p).x, (last || p).y); ctx.lineTo(p.x + .01, p.y); ctx.stroke();
      last = p; touched = true;
      if (++moves % 6 === 0) check();
    }
    function cleared() {
      const d = ctx.getImageData(0, 0, cv.width, cv.height).data;
      const step = 4 * Math.max(1, Math.floor(cv.width * cv.height / 4000));
      let clear = 0, n = 0;
      for (let i = 3; i < d.length; i += step) { n++; if (d[i] < 128) clear++; }
      return n ? clear / n : 0;
    }
    function check() { if (!revealed && cleared() >= o.threshold) reveal(); }

    function reveal() {
      if (revealed) return; revealed = true;
      el.classList.add('sc-done');
      btn.classList.remove('sc-show'); btn.disabled = true;
      burst(el);
      setTimeout(() => cv.remove(), reduced() ? 0 : 700);
      if (typeof o.onReveal === 'function') o.onReveal();
    }

    cv.addEventListener('pointerdown', e => { if (revealed || !armed) return; down = true; last = null; try { cv.setPointerCapture(e.pointerId); } catch (_) {} scratch(pt(e)); e.preventDefault(); });
    cv.addEventListener('pointermove', e => { if (down && !revealed) { scratch(pt(e)); e.preventDefault(); } });
    const up = () => { if (down) { down = false; last = null; check(); } };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('lostpointercapture', up);
    // belt and braces for older mobile browsers: no page scroll while the finger is on the foil
    cv.addEventListener('touchmove', e => { if (armed && !revealed) e.preventDefault(); }, { passive: false });
    cv.addEventListener('touchstart', e => { if (armed && !revealed) e.preventDefault(); }, { passive: false });

    // fallback button: after buttonDelay on screen, at once for reduced motion,
    // and visible whenever it has keyboard focus (so Tab users find it)
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'sc-btn'; btn.textContent = 'Tap to reveal';
    const after = o.buttonAfter || el;
    after.parentNode.insertBefore(btn, after.nextSibling);
    btn.addEventListener('click', reveal);
    // the timer starts once the card is armed and at least half on screen
    const startTimer = () => {
      if (revealed || timer || !armed || !onScreen) return;
      if (reduced()) { btn.classList.add('sc-show'); return; }
      timer = setTimeout(() => { if (!revealed) btn.classList.add('sc-show'); }, o.buttonDelay);
    };
    new IntersectionObserver(es => es.forEach(en => { onScreen = en.isIntersecting && en.intersectionRatio > .5; startTimer(); }),
      { threshold: [0, .5, 1] }).observe(el);
    addEventListener('keydown', e => { if (e.key === 'Tab' && !revealed) btn.classList.add('sc-show'); }, { once: true });

    function arm(v) {
      armed = !!v; el.classList.toggle('sc-armed', armed);
      if (armed) startTimer();
    }
    arm(o.armed);

    return { reveal, arm, get revealed() { return revealed; }, cleared };
  }

  window.ScratchCard = { attach };
})();
