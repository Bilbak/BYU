// BYU — moteur cinématique
// 1) Canvas : champ de particules en 3D qui file vers la caméra (tunnel) + parallaxe souris.
// 2) Révélations au scroll, compteurs, tilt 3D des cartes/créations, texte kinétique.

(function () {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── nav : fond au scroll ────────────────────────────
  const nav = $('.nav');
  const onScrollNav = () => nav && nav.classList.toggle('scrolled', window.scrollY > 40);
  addEventListener('scroll', onScrollNav, { passive: true });
  onScrollNav();

  // ── révélations ─────────────────────────────────────
  const io = new IntersectionObserver(
    (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }),
    { threshold: 0.15, rootMargin: '0px 0px -8% 0px' }
  );
  $$('[data-rise]').forEach((el) => io.observe(el));

  // ── étapes du process : allumage séquentiel ─────────
  const sio = new IntersectionObserver(
    (es) => es.forEach((e) => { if (e.isIntersecting) e.target.classList.add('on'); }),
    { threshold: 0.6 }
  );
  $$('.step').forEach((el) => sio.observe(el));

  // ── compteurs ───────────────────────────────────────
  const cio = new IntersectionObserver(
    (es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target, to = parseFloat(el.dataset.to), suf = el.dataset.suffix || '', pre = el.dataset.prefix || '';
      const dec = (el.dataset.to.split('.')[1] || '').length;
      const t0 = performance.now(), dur = 1600;
      (function step(now) {
        const t = clamp((now - t0) / dur);
        el.textContent = pre + (to * ease(t)).toFixed(dec).replace('.', ',') + suf;
        if (t < 1) requestAnimationFrame(step);
      })(t0);
      cio.unobserve(el);
    }),
    { threshold: 0.6 }
  );
  $$('[data-to]').forEach((el) => cio.observe(el));

  // ── texte kinétique : mots qui s'allument ───────────
  const litEls = $$('.statement');
  function litScan() {
    const mid = innerHeight * 0.55;
    litEls.forEach((s) => {
      $$('.g', s.parentNode === null ? document : s).forEach(() => {});
      Array.from(s.querySelectorAll('.g')).forEach((w) => {
        const r = w.getBoundingClientRect();
        w.classList.toggle('lit', r.top < mid);
      });
    });
  }

  // ── tilt 3D des cartes (souris) ─────────────────────
  const tiltEls = $$('.plan');
  if (!reduce) {
    tiltEls.forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `rotateY(${(px * 12).toFixed(2)}deg) rotateX(${(-py * 12).toFixed(2)}deg) translateZ(10px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  // ── créations : éventail 3D piloté au scroll ────────
  const works = $$('.work');
  function tiltWorks() {
    if (reduce) return;
    const W = innerWidth, H = innerHeight;
    works.forEach((c) => {
      const r = c.getBoundingClientRect();
      if (r.bottom < -240 || r.top > H + 240) return;
      const cx = (r.left + r.width / 2) / W - 0.5;
      const cy = (r.top + r.height / 2) / H - 0.5;
      const ry = clamp(cx, -0.6, 0.6) * -26;
      const rx = clamp(-cy, -0.5, 0.5) * 12;
      const tz = -Math.abs(cx) * 120;
      c.style.transform = `rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) translateZ(${tz.toFixed(0)}px)`;
    });
  }

  // ── parallaxe légère ────────────────────────────────
  const parEls = $$('[data-par]');
  function parallax() {
    if (reduce) return;
    const mid = innerHeight / 2;
    parEls.forEach((el) => {
      const speed = parseFloat(el.dataset.par) || 0.1;
      const r = el.getBoundingClientRect();
      const off = (r.top + r.height / 2 - mid) * speed;
      el.style.transform = `translate3d(0,${(-off).toFixed(1)}px,0)`;
    });
  }

  function onScroll() { tiltWorks(); parallax(); litScan(); }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  const fine = window.matchMedia('(pointer: fine)').matches;

  /* ── scroll fluide (inertie) · desktop uniquement ──── */
  let smoothTo = (y) => window.scrollTo(0, y);
  if (fine && !reduce) {
    let target = window.scrollY, current = target, ticking = false;
    const maxY = () => Math.max(0, document.documentElement.scrollHeight - innerHeight);
    const run = () => {
      current += (target - current) * 0.11;
      if (Math.abs(target - current) < 0.4) { current = target; ticking = false; }
      window.scrollTo(0, current);
      if (ticking) requestAnimationFrame(run);
    };
    const kick = () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } };
    addEventListener('wheel', (e) => {
      if (e.ctrlKey) return;                       // laisser le zoom navigateur
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1;
      target = clamp(target + e.deltaY * unit, 0, maxY());
      kick();
    }, { passive: false });
    addEventListener('scroll', () => { if (!ticking) { target = current = window.scrollY; } }, { passive: true });
    addEventListener('resize', () => { target = clamp(target, 0, maxY()); });
    smoothTo = (y) => { target = clamp(y, 0, maxY()); kick(); };
  }

  /* ── ancres douces ─────────────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const t = document.querySelector(id);
      if (!t) return;
      e.preventDefault();
      smoothTo(t.getBoundingClientRect().top + window.scrollY - 64);
    });
  });

  /* ── preloader (compteur 0→100) ────────────────────── */
  const pre = document.getElementById('preloader');
  let loaded = false;
  const endLoad = () => {
    if (loaded) return; loaded = true;
    document.body.classList.remove('is-loading');
    document.body.classList.add('loaded');
    if (pre) { pre.classList.add('done'); setTimeout(() => pre.remove(), 900); }
  };
  if (pre && !reduce) {
    const cEl = pre.querySelector('.pre-count');
    const t0 = performance.now(), dur = 1100;
    const step = (now) => {
      const t = clamp((now - t0) / dur);
      if (cEl) cEl.textContent = String(Math.round(ease(t) * 100));
      if (t < 1) requestAnimationFrame(step); else endLoad();
    };
    requestAnimationFrame(step);
    setTimeout(endLoad, 2600); // sécurité anti-blocage
  } else {
    endLoad();
  }

  /* ── curseur personnalisé + boutons magnétiques ────── */
  if (fine && !reduce) {
    document.documentElement.classList.add('has-cursor');
    const ring = document.createElement('div'); ring.className = 'cursor-ring';
    const dot = document.createElement('div'); dot.className = 'cursor-dot';
    document.body.append(ring, dot);
    let rx = innerWidth / 2, ry = innerHeight / 2, tx = rx, ty = ry;
    addEventListener('pointermove', (e) => {
      tx = e.clientX; ty = e.clientY;
      dot.style.transform = `translate(${tx}px,${ty}px) translate(-50%,-50%)`;
    });
    const cursorLoop = () => {
      rx += (tx - rx) * 0.18; ry += (ty - ry) * 0.18;
      ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
      requestAnimationFrame(cursorLoop);
    };
    cursorLoop();
    const hoverSel = 'a,button,.btn,[data-magnetic]';
    addEventListener('pointerover', (e) => { if (e.target.closest && e.target.closest(hoverSel)) document.documentElement.classList.add('cursor-lg'); });
    addEventListener('pointerout', (e) => { if (e.target.closest && e.target.closest(hoverSel)) document.documentElement.classList.remove('cursor-lg'); });

    document.querySelectorAll('.btn,[data-magnetic]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const mx = e.clientX - (r.left + r.width / 2), my = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${(mx * 0.28).toFixed(1)}px,${(my * 0.4).toFixed(1)}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ════════════════════════════════════════════════════
     CANVAS · tunnel de particules 3D
     ════════════════════════════════════════════════════ */
  const canvas = $('#hero-canvas');
  if (canvas && !reduce) {
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, cx = 0, cy = 0, dpr = Math.min(2, window.devicePixelRatio || 1);
    const N = 220, FOCAL = 320;
    let stars = [];
    let mx = 0, my = 0, tmx = 0, tmy = 0;
    let running = true;

    function resize() {
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = Math.floor(W * dpr); canvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx = W / 2; cy = H / 2;
    }
    function spawn(z) {
      return { x: (Math.random() * 2 - 1) * W, y: (Math.random() * 2 - 1) * H, z: z != null ? z : Math.random() * W, pz: 0 };
    }
    function init() { stars = Array.from({ length: N }, () => spawn()); }

    addEventListener('pointermove', (e) => { tmx = (e.clientX / innerWidth - 0.5); tmy = (e.clientY / innerHeight - 0.5); });
    document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) loop(); });

    // n'anime que si le hero est visible (économie CPU)
    const hero = $('.hero');
    let heroVisible = true;
    if (hero) new IntersectionObserver((es) => { heroVisible = es[0].isIntersecting; if (heroVisible && running) loop(); }, { threshold: 0.01 }).observe(hero);

    let rafId = 0;
    function frame() {
      mx = lerp(mx, tmx, 0.05); my = lerp(my, tmy, 0.05);
      ctx.clearRect(0, 0, W, H);
      const ox = mx * 60, oy = my * 60;
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.pz = s.z;
        s.z -= 3.2;                       // avance vers la caméra
        if (s.z < 1) { stars[i] = spawn(W); continue; }
        const k = FOCAL / s.z, pk = FOCAL / s.pz;
        const x = cx + s.x * k + ox, y = cy + s.y * k + oy;
        const px = cx + s.x * pk + ox, py = cy + s.y * pk + oy;
        const a = clamp((W - s.z) / W);
        const r = Math.max(0.4, (1 - s.z / W) * 2.4);
        // traînée
        ctx.strokeStyle = `rgba(150,170,255,${(a * 0.5).toFixed(3)})`;
        ctx.lineWidth = r;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke();
        // point
        ctx.fillStyle = `rgba(190,210,255,${a.toFixed(3)})`;
        ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
      }
    }
    function loop() {
      cancelAnimationFrame(rafId);
      if (!running || !heroVisible) return;
      frame();
      rafId = requestAnimationFrame(loop);
    }
    addEventListener('resize', () => { resize(); });
    resize(); init(); loop();
  }
})();
