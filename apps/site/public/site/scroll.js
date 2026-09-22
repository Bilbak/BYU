// BYU — scroll cinema engine
// One rAF loop. Each pinned act gets a 0→1 progress; CSS is driven from JS vars.

(function () {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  // progress of a wrapper through its own sticky travel
  function prog(el) {
    const r = el.getBoundingClientRect();
    const travel = r.height - window.innerHeight;
    if (travel <= 0) return clamp(-r.top / r.height);
    return clamp(-r.top / travel);
  }

  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));

  // ── one-shot reveals ───────────────────────────────
  const io = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } });
  }, { threshold: .25, rootMargin: '0px 0px -8% 0px' });
  $$('[data-rise]').forEach(el => io.observe(el));

  // ── counters ───────────────────────────────────────
  const cio = new IntersectionObserver(es => {
    es.forEach(e => {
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
    });
  }, { threshold: .6 });
  $$('[data-to]').forEach(el => cio.observe(el));

  // ── cached nodes ───────────────────────────────────
  const heroWrap = $('#hero-wrap'), heroTitle = $('#hero .title'),
        artwork = $('#hero .artwork'), artImg = $('#hero .art-img'),
        artBloom = $('#hero .art-bloom'), heroPlate = $('#hero .plate'),
        pilL = $('#hero .pil-l'), pilR = $('#hero .pil-r'),
        architrave = $('#hero .architrave'), heroWash = $('#hero .wash'),
        heroHint = $('.scroll-hint');

  const act1Wrap = $('#act1-wrap'), words = $$('#act1 .word');

  const act2Wrap = $('#act2-wrap'), orders = $$('#act2 .order'), act2Head = $('#act2 .act-head');

  const act3Wrap = $('#act3-wrap'), track = $('.odys-track'), odysBar = $('.odys-prog i');

  const act5Wrap = $('#act5-wrap'), oracle = $('.oracle'), oracleGlow = $('#act5 .glow');

  const curtains = $$('.curtain-i');

  // ── le fil de lumière ──────────────────────────────
  // Une seule étincelle traverse tout le document. Elle naît dans la fresque,
  // s'en détache, puis encre les mots, fait lever les colonnes et trace
  // l'odyssée. Sa position vient des rects réels de chaque acte, donc elle
  // suit la mise en page à toute taille d'écran.
  const thread = $('.thread'), tCore = $('.thread-core'), tTrail = $('.thread-trail');
  const act4Wrap = $('#act4-wrap'), act4El = $('#act4');
  let orb = { x: 0, y: 0, r: 0, op: 0 };   // état courant, lu par les actes

  const vhNow = () => window.innerHeight;
  const vwNow = () => window.innerWidth;
  const midX = r => r.left + r.width / 2;

  // Ancres partagées aux frontières : chaque acte SORT exactement où le
  // suivant ENTRE, donc le fil est continu par construction — aucun
  // raccord mémorisé n'est nécessaire. Elles sont exprimées en fractions
  // de viewport pour rester justes quand l'élément d'ancrage d'un acte
  // n'est plus à l'écran.
  // Ancre de sortie du hero = entrée de l'acte I. La larme naît à l'œil de
  // l'ange, puis tombe : elle rejoint la marge gauche du manifeste et n'y
  // remonte jamais — une larme ne remonte pas.
  const midScreen = () => ({ x: vwNow() / 2, y: vhNow() * .5 });
  const leftPark = () => ({ x: Math.max(26, gutterX()), y: vhNow() * .46 });
  const railY = () => vhNow() * .957;                 // ligne basse (bases, barre)
  const gutterX = () => {
    const m = $('.manifest') || $('.orders');
    return m ? Math.max(16, m.getBoundingClientRect().left - 20) : 18;
  };
  const railX = () => {
    const w = act4El && act4El.querySelector('.act4-body');
    return w ? Math.min(vwNow() - 18, w.getBoundingClientRect().right + 18) : vwNow() - 18;
  };

  function heroOrb(p) {
    if (!artBloom) return null;
    const r = artBloom.getBoundingClientRect();
    // Perle à l'œil de l'ange, gonfle, puis se détache et glisse vers la
    // marge — la toile défile et sortirait du cadre.
    const park = ease(clamp((p - .46) / .54));
    const L = leftPark();
    return {
      x: lerp(midX(r), L.x, park),
      y: lerp(r.top + r.height / 2, L.y, park),
      r: lerp(5, 20, clamp((p - .28) / .5)),
      op: clamp((p - .28) / .18),
    };
  }
  function act1Orb(p) {
    const gx = gutterX(), L = leftPark();
    // Reprend exactement où le hero s'arrête et CHUTE : la dérive vers la
    // marge se fait tôt, la descente est monotone jusqu'à la ligne basse.
    const drift = ease(clamp(p / .22));
    return {
      x: lerp(L.x, gx, drift),
      y: lerp(L.y, railY(), p * p),   // accélération : une goutte tombe, elle ne freine pas
      r: lerp(20, 12, p),
      op: 1,
    };
  }
  function act2Orb(p) {
    // Balaie la base des colonnes de gauche à droite ; chaque colonne se
    // lève quand la lumière atteint son axe.
    return { x: lerp(gutterX(), vwNow() - 24, p), y: railY(), r: 13, op: 1 };
  }
  function act3Orb(p) {
    const b = $('.odys-prog');
    const r = b ? b.getBoundingClientRect() : null;
    const x0 = r ? r.left : gutterX(), w = r ? r.width : vwNow() - 2 * gutterX();
    const y = r ? r.top + 1 : railY();
    // Retour express vers le point de départ, puis la lumière trace la barre.
    if (p < .12) {
      const k = ease(p / .12);
      return { x: lerp(vwNow() - 24, x0, k), y: lerp(railY(), y, k), r: lerp(13, 10, k), op: 1 };
    }
    return { x: x0 + w * ((p - .12) / .88), y, r: 10, op: 1 };
  }
  function act4Orb(p) {
    // Une larme ne remonte pas : elle se reforme discrètement en haut de
    // marge — un voile d'opacité couvre le repositionnement — puis retombe
    // le long des chiffres jusqu'à la ligne basse.
    const rx = railX();
    if (p < .16) {
      const k = ease(p / .16);
      // La position atteint sa cible avant que le voile ne se lève : quand
      // la larme redevient visible, elle est déjà immobile en haut de marge.
      const s = ease(clamp(k / .74));
      const op = k < .16 ? .9 * (1 - k / .16) : k > .9 ? .9 * ((k - .9) / .1) : 0;
      return { x: lerp(vwNow() - 24, rx, s), y: lerp(railY(), vhNow() * .1, s),
               r: lerp(10, 7, s), op };
    }
    const k = (p - .16) / .84;
    return { x: rx, y: lerp(vhNow() * .1, railY(), ease(k)), r: lerp(7, 10, k), op: .9 };
  }
  function act5Orb(p) {
    // Reprend en bas de marge (sortie de l'acte IV) et se dissout : le cœur
    // s'efface à mesure que le halo grandit — la larme devient l'aura de
    // l'Oracle, pas un disque posé sur le titre.
    const m = midScreen(), t = ease(clamp(p / .7));
    // Le fondu précède la montée vers le centre : le cœur est déjà diffus
    // quand il quitte la ligne basse, donc la remontée n'est pas lisible.
    const fade = ease(clamp(p / .3));
    return { x: lerp(railX(), m.x, t), y: lerp(railY(), m.y, t),
             r: lerp(10, 92, p),
             op: lerp(1, .16, fade) * clamp(1 - Math.max(0, p - .8) / .2) };
  }

  const segs = [
    { el: heroWrap, f: heroOrb },
    { el: act1Wrap, f: act1Orb },
    { el: act2Wrap, f: act2Orb },
    { el: act3Wrap, f: act3Orb },
    { el: act4Wrap, f: act4Orb },
    { el: act5Wrap, f: act5Orb },
  ].filter(s => s.el);

  function driveThread() {
    if (!thread || !segs.length) return;
    // Les plages pavent le document sans trou : la fin d'un segment est
    // exactement le début du suivant. C'est ce qui manquait — prog() par
    // acte saturait un demi-écran avant le changement de segment, laissant
    // ~270px que personne ne pilotait à chaque frontière.
    const y = window.scrollY;
    const max = Math.max(1, document.documentElement.scrollHeight - vhNow());
    let idx = 0;
    for (let i = 0; i < segs.length; i++) if (segs[i].el.offsetTop <= y) idx = i;
    const from = segs[idx].el.offsetTop;
    const to = idx + 1 < segs.length ? segs[idx + 1].el.offsetTop : max;
    const lp = clamp((y - from) / Math.max(1, to - from));
    const st = segs[idx].f(lp);
    if (!st) { thread.style.opacity = '0'; return; }
    // Le cœur reste dans le cadre : l'ancrage d'un acte peut sortir de
    // l'écran quand son pin se relâche, ce qui rognerait le halo.
    // La goutte reste dans le cadre. Son ancrage est le bulbe (68 % de la
    // hauteur), donc les débords haut et bas sont asymétriques : les borner
    // avec le seul rayon laissait la pointe sortir par le haut.
    const up = st.r * 2.8 * .68, down = st.r * 2.8 * .32;
    st.y = Math.min(vhNow() - down - 2, Math.max(up + 2, st.y));
    orb = st;
    thread.style.transform = `translate3d(${st.x}px,${st.y}px,0)`;
    thread.style.opacity = String(st.op);
    if (tCore) {
      // La goutte est plus haute que large (viewBox 100×140) : son rayon
      // pilote la largeur, la hauteur suit le rapport de la forme.
      tCore.style.width = (st.r * 2) + 'px';
      tCore.style.height = (st.r * 2.8) + 'px';
    }
    if (tTrail) tTrail.style.height = (st.r * 6) + 'px';
  }

  // The fixed nav overlays the hero; publish its real height so the hero can
  // reserve that band. Measured via ResizeObserver so the first value arrives
  // after layout — and a 0 is never written, which would otherwise stamp an
  // inline custom property that permanently beats the stylesheet fallback.
  const navEl = $('.nav');
  function syncNav() {
    if (!navEl) return;
    const h = navEl.offsetHeight;
    if (!h) return;
    document.documentElement.style.setProperty('--nav-h', h + 'px');
  }
  if (navEl && typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(syncNav).observe(navEl);
  } else {
    addEventListener('resize', syncNav);
    addEventListener('load', syncNav);
    requestAnimationFrame(syncNav);
  }

  function frame() {
    apply();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  // rAF is paused while the tab is hidden or throttled — keep positions
  // correct by also applying on the events that change them.
  addEventListener('scroll', apply, { passive: true });
  addEventListener('resize', apply);
  document.addEventListener('visibilitychange', apply);
  addEventListener('load', apply);
  apply();

  function apply() {
    const vh = window.innerHeight;

    // ── ACT 0 · musée : le titre s'efface, la caméra entre dans l'œuvre ──
    if (heroWrap) {
      const p = prog(heroWrap);

      // 1. le titre se retire (0 → .22)
      const tOut = clamp(p / .22);
      heroTitle.style.transform = `translate3d(0,${-tOut * vh * .16}px,0) scale(${lerp(1, .94, tOut)})`;
      heroTitle.style.opacity = String(1 - tOut);
      heroTitle.style.filter = `blur(${tOut * 10}px)`;

      // 2. les piliers s'élèvent du sol (bas → haut), puis se retirent par le haut
      const rise = ease(clamp(p / .22));           // montée depuis le sol
      const exit = ease(clamp((p - .5) / .42));    // sortie vers le haut
      const pilY = lerp(116, 0, rise) - exit * 150;
      if (pilL) pilL.style.transform = `translate3d(0,${pilY}%,0)`;
      if (pilR) pilR.style.transform = `translate3d(0,${pilY}%,0)`;
      if (architrave) architrave.style.transform = `translate3d(0,${-exit * 120}%,0)`;

      // 3. la fresque pivote comme un panneau physique pendant que la
      //    caméra pousse et bascule sur Adam — c'est la rotation qui donne
      //    la lecture 3D, le zoom seul restait plat.
      const push = ease(clamp(p / .84));
      if (artwork) {
        const swingY = lerp(-15, 13, push);   // pivot horizontal
        const tiltX = lerp(5, -8, push);      // bascule verticale
        const roll = lerp(-1.5, 1.2, push);   // léger roulis
        artwork.style.transform =
          `translate3d(${push * 9}%,${push * 2.4}%,${push * 190}px)` +
          ` rotateY(${swingY}deg) rotateX(${tiltX}deg) rotateZ(${roll}deg)` +
          ` scale(${lerp(1, 1.62, push)})`;
      }
      if (artImg) {
        artImg.style.transform = `scale(${lerp(1, 1.14, push)})`;
        // le cadrage glisse vers le visage de l'ange et son œil
        artImg.style.objectPosition = `${lerp(48, 34, push).toFixed(1)}% ${lerp(38, 22, push).toFixed(1)}%`;
      }

      // 4. l'étincelle s'allume au contact (.42 → .78)
      // 4. l'étincelle naît au contact, puis le fil prend le relais
      if (artBloom) {
        const s = clamp((p - .42) / .36);
        artBloom.style.opacity = String(s * .9 * clamp(1 - Math.max(0, p - .62) / .2));
        artBloom.style.transform = `translate(-50%,-50%) scale(${lerp(.5, 1.5, s)})`;
      }

      // 5. cartel : présent puis retiré
      if (heroPlate) {
        const pl = clamp(1 - Math.max(0, p - .3) / .18);
        heroPlate.style.opacity = String(pl);
        heroPlate.style.transform = `translate3d(0,${(1 - pl) * 18}px,0)`;
      }

      // 6. fondu au marbre vers l'acte I
      if (heroWash) heroWash.style.opacity = String(clamp((p - .74) / .24));
      if (heroHint) heroHint.style.opacity = String(clamp(1 - p * 6));
    }

    // ── le fil traverse, avant les actes qu'il pilote ─────
    driveThread();

    // ── curtain wipes ────────────────────────────────
    curtains.forEach(c => {
      const r = c.getBoundingClientRect();
      const p = clamp((vh - r.top) / (vh * .9));
      const y = (1 - ease(p)) * 100;
      c.style.clipPath = `polygon(0 ${y}%,100% ${y}%,100% 100%,0 100%)`;
    });

    // ── ACT I · l'étincelle encre les mots en passant ────
    if (act1Wrap && words.length) {
      const p = prog(act1Wrap);
      const inHere = p > 0 && p < 1;
      words.forEach(w => {
        const r = w.getBoundingClientRect();
        w.classList.toggle('on', inHere ? (r.top + r.height * .55) < orb.y : p >= 1);
      });
    }

    // ── ACT II · l'étincelle fait lever chaque colonne en passant ──
    if (act2Wrap && orders.length) {
      const p = prog(act2Wrap);
      if (act2Head) {
        const hp = clamp(p / .16);
        act2Head.style.opacity = String(hp);
        act2Head.style.transform = `translate3d(0,${(1 - hp) * 34}px,0)`;
      }
      const inHere = p > 0 && p < 1;
      orders.forEach((o, i) => {
        const col = o.querySelector('.order-col');
        let t;
        if (inHere) {
          // La colonne se lève quand la lumière atteint son axe. On mesure
          // sur le conteneur, jamais sur .order-col : celle-ci porte la
          // rotation 3D, donc son rect bougerait avec l'animation qu'elle
          // déclenche — boucle de rétroaction.
          const cr = o.getBoundingClientRect();
          t = ease(clamp((orb.x - (cr.left + cr.width / 2 - 190)) / 250));
        } else {
          const start = .12 + i * .16;
          t = ease(clamp((p - start) / .3));
        }
        const shaft = o.querySelector('.shaft');
        const card = o.querySelector('.order-card');
        const cap = o.querySelector('.cap');
        if (shaft) shaft.style.transform = `scaleY(${lerp(.04, 1, t)})`;
        // la colonne se redresse depuis le sol et pivote : son épaisseur
        // se révèle au passage, d'où la lecture en volume.
        if (col) col.style.transform =
          `rotateX(${lerp(-62, 0, t)}deg) rotateY(${lerp(-22, 0, t)}deg) translateZ(${lerp(-130, 0, t)}px)`;
        if (cap) { const k = clamp((t - .72) / .28); cap.style.opacity = String(k); cap.style.transform = `translate3d(0,${(1 - k) * 14}px,0)`; }
        if (card) { const ct = clamp((t - .8) / .2); card.style.opacity = String(ct); card.style.transform = `translate3d(0,${(1 - ct) * 22}px,0)`; }
      });
    }

    // ── ACT III · travelling latéral dans la galerie ─────
    if (act3Wrap && track) {
      const p = prog(act3Wrap);
      const dist = Math.max(0, track.scrollWidth - window.innerWidth);
      const k = clamp((p - .06) / .88);
      track.style.transform = `translate3d(${-dist * k}px,0,0)`;
      if (odysBar) odysBar.style.width = (k * 100).toFixed(2) + '%';
      // chaque stèle se présente de face au passage de la caméra :
      // l'angle dépend de sa position à l'écran, pas d'un index fixe.
      const cx = window.innerWidth / 2;
      $$('#act3 .stele').forEach(st => {
        const r = st.getBoundingClientRect();
        const off = clamp(((r.left + r.width / 2) - cx) / window.innerWidth, -1, 1);
        st.style.transform =
          `rotateY(${(-off * 38).toFixed(2)}deg) translateZ(${(-Math.abs(off) * 90).toFixed(0)}px)`;
      });
      // le couloir recule pendant le travelling
      const cof = $('.coffer'), flo = $('.floorplan');
      if (cof) cof.style.transform = `rotateX(74deg) translate3d(${-k * 22}%,0,0)`;
      if (flo) flo.style.transform = `rotateX(-74deg) translate3d(${-k * 22}%,0,0)`;
    }

    // ── ACT V · oracle bloom ─────────────────────────
    // ── ACT IV · les socles pivotent et révèlent leur volume ──
    if (act4Wrap) {
      const p = prog(act4Wrap);
      const body = act4El && act4El.querySelector('.act4-body');
      if (body) {
        const k = ease(clamp(p / .26));
        body.style.opacity = String(k);
        body.style.transform = `translate3d(0,${(1 - k) * 28}px,0)`;
      }
      $$('#act4 .plinth').forEach((pl, i) => {
        const t = ease(clamp((p - (.14 + i * .11)) / .3));
        pl.style.transform =
          `rotateX(${lerp(-38, 0, t)}deg) rotateY(${lerp(34, 0, t)}deg) translateZ(${lerp(-110, 0, t)}px)`;
        pl.style.opacity = String(clamp(t * 1.5));
      });
      $$('#act4 .roster-row').forEach((r, i) => {
        const t = ease(clamp((p - (.5 + i * .07)) / .22));
        r.style.opacity = String(t);
        r.style.transform = `translate3d(${(1 - t) * -18}px,0,0)`;
      });
    }

    // ── ACT V · la couronne tourne, le trépied s'élève ─────
    if (act5Wrap && oracle) {
      const p = prog(act5Wrap);
      const t = ease(clamp(p / .5));
      oracle.style.transform = `scale(${lerp(.9, 1, t)})`;
      oracle.style.opacity = String(t);
      if (oracleGlow) oracleGlow.style.transform = `translate(-50%,-50%) scale(${lerp(.55, 1.25, t)})`;
      const lau = $('.laurel'), tri = $('.tripod');
      if (lau) lau.style.transform =
        `rotateX(${lerp(76, 58, t)}deg) rotateZ(${(p * 150).toFixed(1)}deg) scale(${lerp(.72, 1, t)})`;
      if (tri) tri.style.transform =
        `rotateY(${(p * 60 - 20).toFixed(1)}deg) translate3d(0,${lerp(40, 0, t)}px,0) scale(${lerp(.82, 1, t)})`;
    }
  }

  // ── smooth anchor jumps ────────────────────────────
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const t = document.querySelector(a.getAttribute('href'));
    if (!t) return;
    e.preventDefault();
    window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY, behavior: 'smooth' });
  }));
})();
