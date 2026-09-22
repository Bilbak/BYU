// BYU — moteur de scroll « musée »
// Le hero garde sa chorégraphie (temple + larme qui naît de l'œil). Ensuite,
// la larme descend le long de la marge à travers les salles, puis s'épanouit
// en halo dans la salle de l'Oracle. Les salles se révèlent au scroll (data-rise).

(function () {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  const vw = () => window.innerWidth;
  const vh = () => window.innerHeight;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function prog(el) {
    const r = el.getBoundingClientRect();
    const travel = r.height - vh();
    if (travel <= 0) return clamp(-r.top / r.height);
    return clamp(-r.top / travel);
  }

  // ── révélations au scroll ──────────────────────────
  const io = new IntersectionObserver(
    (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }),
    { threshold: 0.18, rootMargin: '0px 0px -8% 0px' }
  );
  $$('[data-rise]').forEach((el) => io.observe(el));

  // ── compteurs ───────────────────────────────────────
  const cio = new IntersectionObserver(
    (es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target, to = parseFloat(el.dataset.to), suf = el.dataset.suffix || '';
      const dec = (el.dataset.to.split('.')[1] || '').length;
      const t0 = performance.now(), dur = 1500;
      (function step(now) {
        const t = clamp((now - t0) / dur);
        el.textContent = (to * ease(t)).toFixed(dec).replace('.', ',') + suf;
        if (t < 1) requestAnimationFrame(step);
      })(t0);
      cio.unobserve(el);
    }),
    { threshold: 0.6 }
  );
  $$('[data-to]').forEach((el) => cio.observe(el));

  // ── nœuds du hero ───────────────────────────────────
  const heroWrap = $('#hero-wrap'), heroTitle = $('#hero .title'),
        artwork = $('#hero .artwork'), artImg = $('#hero .art-img'),
        artBloom = $('#hero .art-bloom'), pilL = $('#hero .pil-l'), pilR = $('#hero .pil-r'),
        architrave = $('#hero .architrave'), heroWash = $('#hero .wash'), heroHint = $('.scroll-hint');

  const firstRoom = $('#act1-wrap'), oracleWrap = $('#act5-wrap');
  const thread = $('.thread'), tCore = $('.thread-core'), tTrail = $('.thread-trail');
  const curtains = $$('.curtain-i');

  const gutterX = () => {
    const m = $('.room-inner');
    return m ? Math.max(20, m.getBoundingClientRect().left - 14) : 24;
  };

  // La barre de nav flotte au-dessus du hero : publier sa hauteur réelle.
  const navEl = $('.nav');
  function syncNav() {
    if (!navEl) return;
    const h = navEl.offsetHeight;
    if (!h) return;
    document.documentElement.style.setProperty('--nav-h', h + 'px');
  }
  if (navEl && typeof ResizeObserver !== 'undefined') new ResizeObserver(syncNav).observe(navEl);
  else { addEventListener('resize', syncNav); addEventListener('load', syncNav); requestAnimationFrame(syncNav); }

  // Naissance de la larme à l'œil, puis dérive vers la marge gauche.
  function tearDuringHero(p) {
    if (!artBloom) return null;
    const r = artBloom.getBoundingClientRect();
    const park = ease(clamp((p - 0.46) / 0.54));
    const Lx = Math.max(26, gutterX()), Ly = vh() * 0.46;
    return {
      x: lerp(r.left + r.width / 2, Lx, park),
      y: lerp(r.top + r.height / 2, Ly, park),
      r: lerp(5, 18, clamp((p - 0.28) / 0.5)),
      op: clamp((p - 0.28) / 0.18),
    };
  }

  function driveThread() {
    if (!thread || !firstRoom) return;
    const y = window.scrollY;
    const roomTop = firstRoom.offsetTop;
    const oracleTop = oracleWrap ? oracleWrap.offsetTop : document.documentElement.scrollHeight;
    let st;
    if (y < roomTop && heroWrap) {
      st = tearDuringHero(prog(heroWrap));            // dans le hero
    } else if (y < oracleTop) {
      const g = clamp((y - roomTop) / Math.max(1, oracleTop - roomTop));
      st = { x: Math.max(26, gutterX()), y: lerp(0.46, 0.9, g) * vh(), r: 11, op: 1 }; // descente le long des salles
    } else {
      const g = clamp((y - oracleTop) / Math.max(1, vh()));
      st = {
        x: lerp(Math.max(26, gutterX()), vw() / 2, ease(g)),
        y: lerp(0.9 * vh(), 0.5 * vh(), ease(g)),
        r: lerp(11, 90, g),
        op: lerp(1, 0.12, ease(clamp(g / 0.5))),         // s'épanouit en halo puis se dissout
      };
    }
    if (!st) { thread.style.opacity = '0'; return; }
    const up = st.r * 2.8 * 0.68, down = st.r * 2.8 * 0.32;
    st.y = Math.min(vh() - down - 2, Math.max(up + 2, st.y));
    thread.style.transform = `translate3d(${st.x}px,${st.y}px,0)`;
    thread.style.opacity = String(st.op);
    if (tCore) { tCore.style.width = st.r * 2 + 'px'; tCore.style.height = st.r * 2.8 + 'px'; }
    if (tTrail) tTrail.style.height = st.r * 6 + 'px';
  }

  function apply() {
    // ── ACT 0 · le temple : titre qui s'efface, piliers qui montent, caméra qui entre ──
    if (heroWrap) {
      const p = prog(heroWrap);

      const tOut = clamp(p / 0.22);
      heroTitle.style.transform = `translate3d(0,${-tOut * vh() * 0.16}px,0) scale(${lerp(1, 0.94, tOut)})`;
      heroTitle.style.opacity = String(1 - tOut);
      heroTitle.style.filter = `blur(${tOut * 10}px)`;

      // piliers : montée depuis le sol (bas → haut) puis retrait vers le haut
      const rise = ease(clamp(p / 0.22));
      const exit = ease(clamp((p - 0.5) / 0.42));
      const pilY = lerp(116, 0, rise) - exit * 150;
      if (pilL) pilL.style.transform = `translate3d(0,${pilY}%,0)`;
      if (pilR) pilR.style.transform = `translate3d(0,${pilY}%,0)`;
      if (architrave) architrave.style.transform = `translate3d(0,${-exit * 120}%,0)`;

      // la fresque pivote pendant que la caméra pousse
      const push = ease(clamp(p / 0.84));
      if (artwork) {
        const sy = lerp(-15, 13, push), tx = lerp(5, -8, push), rz = lerp(-1.5, 1.2, push);
        artwork.style.transform =
          `translate3d(${push * 9}%,${push * 2.4}%,${push * 190}px) rotateY(${sy}deg) rotateX(${tx}deg) rotateZ(${rz}deg) scale(${lerp(1, 1.62, push)})`;
      }
      if (artImg) {
        artImg.style.transform = `scale(${lerp(1, 1.14, push)})`;
        artImg.style.objectPosition = `${lerp(48, 34, push).toFixed(1)}% ${lerp(38, 22, push).toFixed(1)}%`;
      }
      // l'étincelle naît au contact
      if (artBloom) {
        const s = clamp((p - 0.42) / 0.36);
        artBloom.style.opacity = String(s * 0.9 * clamp(1 - Math.max(0, p - 0.62) / 0.2));
        artBloom.style.transform = `translate(-50%,-50%) scale(${lerp(0.5, 1.5, s)})`;
      }
      if (heroWash) heroWash.style.opacity = String(clamp((p - 0.74) / 0.24));
      if (heroHint) heroHint.style.opacity = String(clamp(1 - p * 6));
    }

    // ── la larme traverse le musée ─────────────────────
    driveThread();

    // ── 3D · les cadres pivotent vers le visiteur au centre ──
    if (!reduce) {
      const H = vh(), W = vw();
      $$('.frame').forEach((f) => {
        const r = f.getBoundingClientRect();
        if (r.bottom < -220 || r.top > H + 220) return; // hors champ : on saute
        const cy = (r.top + r.height / 2) / H - 0.5; // -.5 (haut) → +.5 (bas)
        const rx = clamp(-cy, -0.5, 0.5) * 20;
        const ry = clamp(cy, -0.5, 0.5) * 4;
        const tz = -Math.abs(cy) * 150;
        const sc = lerp(1, 0.9, clamp((Math.abs(cy) - 0.05) / 0.5));
        f.style.transform = `perspective(1300px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(${tz.toFixed(0)}px) scale(${sc.toFixed(3)})`;
        f.style.opacity = String(lerp(1, 0.45, clamp((Math.abs(cy) - 0.32) / 0.35)).toFixed(3));
      });
      // ── créations : éventail 3D selon la position horizontale ──
      $$('.creation').forEach((c) => {
        const r = c.getBoundingClientRect();
        if (r.bottom < -220 || r.top > H + 220) return;
        const cx = (r.left + r.width / 2) / W - 0.5;
        const ry = clamp(cx, -0.6, 0.6) * -30;
        const tz = -Math.abs(cx) * 150;
        c.style.transform = `perspective(1200px) rotateY(${ry.toFixed(2)}deg) translateZ(${tz.toFixed(0)}px)`;
      });
    }

    // ── rideau (transition hero → acte I) ──────────────
    curtains.forEach((c) => {
      const r = c.getBoundingClientRect();
      const p = clamp((vh() - r.top) / (vh() * 0.9));
      const yy = (1 - ease(p)) * 100;
      c.style.clipPath = `polygon(0 ${yy}%,100% ${yy}%,100% 100%,0 100%)`;
    });
  }

  function frame() { apply(); requestAnimationFrame(frame); }
  requestAnimationFrame(frame);
  addEventListener('scroll', apply, { passive: true });
  addEventListener('resize', apply);
  document.addEventListener('visibilitychange', apply);
  addEventListener('load', apply);
  apply();

  // ── ancrages doux ───────────────────────────────────
  $$('a[href^="#"]').forEach((a) =>
    a.addEventListener('click', (e) => {
      const t = document.querySelector(a.getAttribute('href'));
      if (!t) return;
      e.preventDefault();
      window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY, behavior: 'smooth' });
    })
  );
})();
