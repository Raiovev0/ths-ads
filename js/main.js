/* ═══════════════════════════════════════════
   THS ADS — Animações
   GSAP + ScrollTrigger + Lenis
   ═══════════════════════════════════════════ */

gsap.registerPlugin(ScrollTrigger);

/* ── smooth scroll (Lenis) ── */
const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
window.lenis = lenis;
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

const mm = gsap.matchMedia();
const EASE = 'power3.out';

/* ═══════════ FUNDO GLOBAL — GRID 3D EM LOOP ═══════════
   Planos de grade em perspectiva (canvas fixo atrás de tudo).
   As cores de fundo e linha fazem transição fluida por dobra
   via GridBG.set(mix): 0 = tema claro, 1 = tema escuro.      */
const GridBG = (function () {
  const canvas = document.querySelector('.gridbg');
  if (!canvas) return { set() {} };
  const ctx = canvas.getContext('2d');

  const LIGHT = { bg: [239, 243, 238], line: [14, 32, 26],   alpha: 0.13 };
  const DARK  = { bg: [13, 31, 25],   line: [48, 211, 161], alpha: 0.32 };

  const CELL = 92, F = 760;
  const PLANES = [
    // topo-esquerda (teto inclinado)
    { rx: -1.12, rz: -0.32, tx: -0.06, ty: -0.42, tz: 90,  span: 1500, depth: 1700, dir: 1,  dim: 1 },
    // baixo-direita (piso inclinado)
    { rx:  1.12, rz: -0.32, tx:  0.22, ty:  0.46, tz: 90,  span: 1500, depth: 1700, dir: -1, dim: 1 },
    // retalho médio à esquerda, mais fraco
    { rx:  1.02, rz: -0.32, tx: -0.62, ty:  0.30, tz: 420, span: 1000, depth: 1000, dir: -1, dim: 0.55 },
  ];

  let mixCur = 0, mixTgt = 0, dpr = 1, W = 0, H = 0, boost = 0, themeFn = null;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = canvas.width = Math.round(innerWidth * dpr);
    H = canvas.height = Math.round(innerHeight * dpr);
  }
  resize();
  addEventListener('resize', resize);

  const lerp = (a, b, t) => a + (b - a) * t;
  const mix3 = (a, b, t) => [lerp(a[0], b[0], t) | 0, lerp(a[1], b[1], t) | 0, lerp(a[2], b[2], t) | 0];

  function project(p, u, v, w, h, cx, cy) {
    const a = Math.abs(p.rx), sy = Math.sign(p.rx);
    const x1 = u, y1 = v * Math.cos(a) * sy, z = v * Math.sin(a) + p.tz;
    const cz = Math.cos(p.rz), sz = Math.sin(p.rz);
    const x = x1 * cz - y1 * sz + p.tx * w;
    const y = x1 * sz + y1 * cz + p.ty * h;
    const s = F / (F + z);
    return [cx + x * s, cy + y * s];
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let last = performance.now(), t = 0;

  (function draw(now) {
    requestAnimationFrame(draw);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!reduced) t += dt * (1 + boost);
    boost *= 0.92;
    mixCur += (mixTgt - mixCur) * 0.07;

    const bg = mix3(LIGHT.bg, DARK.bg, mixCur);
    const ln = mix3(LIGHT.line, DARK.line, mixCur);
    const baseA = lerp(LIGHT.alpha, DARK.alpha, mixCur);

    if (themeFn) mixTgt = themeFn();

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const w = W / dpr, h = H / dpr, cx = w / 2, cy = h / 2;
    ctx.fillStyle = `rgb(${bg[0]},${bg[1]},${bg[2]})`;
    ctx.fillRect(0, 0, w, h);
    ctx.lineWidth = 1;

    for (const p of PLANES) {
      const off = ((t * p.dir * 26) % CELL + CELL) % CELL;

      // linhas transversais — deslizam ao longo do plano (loop contínuo)
      for (let v = CELL - off; v <= p.depth; v += CELL) {
        const a = baseA * Math.pow(1 - v / p.depth, 1.6) * p.dim;
        if (a < 0.005) continue;
        const [x1, y1] = project(p, -p.span, v, w, h, cx, cy);
        const [x2, y2] = project(p, p.span, v, w, h, cx, cy);
        ctx.strokeStyle = `rgba(${ln[0]},${ln[1]},${ln[2]},${a})`;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      }

      // linhas longitudinais — somem em direção ao centro
      for (let u = -p.span; u <= p.span; u += CELL) {
        const [x1, y1] = project(p, u, 0, w, h, cx, cy);
        const [x2, y2] = project(p, u, p.depth, w, h, cx, cy);
        const g = ctx.createLinearGradient(x1, y1, x2, y2);
        g.addColorStop(0, `rgba(${ln[0]},${ln[1]},${ln[2]},${baseA * p.dim})`);
        g.addColorStop(1, `rgba(${ln[0]},${ln[1]},${ln[2]},0)`);
        ctx.strokeStyle = g;
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      }
    }
  })(performance.now());

  // o scroll acelera o grid de leve (interativo)
  lenis.on('scroll', (e) => {
    boost = Math.min(4, Math.abs(e.velocity || 0) * 0.12);
  });

  return {
    set(m) { mixTgt = Math.max(0, Math.min(1, m)); },
    drive(fn) { themeFn = fn; },
  };
})();

/* ═══════════ 1+2+3. HERO PINNED + VÍDEO SCRUB + ASSINATURA ═══════════
   O vídeo da hero avança junto com o scroll: uma rolagem longa
   percorre os 6s do vídeo e entrega a transição para a dobra 2.  */
(function heroPin() {
  const sigPath = document.querySelector('[data-sig-path]');
  const sigLen = sigPath.getTotalLength();
  gsap.set(sigPath, { strokeDasharray: sigLen, strokeDashoffset: sigLen });

  // scrub por SEQUÊNCIA DE IMAGENS (estilo Apple): cada posição de scroll = um
  // frame exato desenhado num canvas. Sem decodificação nem seek → fluidez
  // perfeita nos dois sentidos. Mapeamento DIRETO 1:1 com o scroll.
  const seq = document.querySelector('[data-hero-seq]');
  if (seq) {
    const ctx = seq.getContext('2d');
    const N = 209, base = 'public/videoframe/ezgif-frame-';
    const url = (i) => base + String(i + 1).padStart(3, '0') + '.jpg';
    const imgs = new Array(N);
    const pin = document.querySelector('.heroPin');
    const mqMobile = window.matchMedia('(max-width: 760px)');
    let curIdx = -1, curFit = -1;

    function nearest(i) {
      if (imgs[i] && imgs[i].__ok) return imgs[i];
      for (let d = 1; d < N; d++) {
        if (imgs[i - d] && imgs[i - d].__ok) return imgs[i - d];
        if (imgs[i + d] && imgs[i + d].__ok) return imgs[i + d];
      }
      return null;
    }
    // fitT: 0 = cover (preenche, corta) → 1 = contain (quadro inteiro, sem corte)
    function draw(i, fitT, force) {
      i = Math.max(0, Math.min(N - 1, i | 0));
      if (i === curIdx && fitT === curFit && !force) return;
      const img = nearest(i);
      if (!img) return;
      curIdx = i; curFit = fitT;
      const cw = seq.width, ch = seq.height;
      const iw = img.naturalWidth, ih = img.naturalHeight;
      const sCover = Math.max(cw / iw, ch / ih);
      const sContain = Math.min(cw / iw, ch / ih);
      const s = sCover + (sContain - sCover) * fitT;
      const dw = iw * s, dh = ih * s;
      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
    }
    // estado a partir do scroll: índice do frame + quanto de "pullback" (só mobile)
    function state() {
      const dist = pin.offsetHeight - window.innerHeight;
      const p = dist > 0 ? Math.max(0, Math.min(1, (window.scrollY - pin.offsetTop) / dist)) : 0;
      const vp = Math.min(1, p / 0.5); // progresso da fase do vídeo (1os 50% do pin)
      return { idx: vp * (N - 1), fitT: mqMobile.matches ? vp : 0 };
    }
    function fit() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = seq.offsetWidth, h = seq.offsetHeight;
      if (!w || !h) return;
      seq.width = Math.round(w * dpr);
      seq.height = Math.round(h * dpr);
      const s = state(); draw(s.idx, s.fitT, true);
    }

    // pré-carrega o 1º frame e mostra na hora; o resto entra em background
    for (let i = 0; i < N; i++) {
      const im = new Image();
      imgs[i] = im;
      im.onload = () => {
        im.__ok = true;
        if (i === 0) fit();
        else if (i === curIdx) { const s = state(); draw(s.idx, s.fitT, true); }
      };
      im.src = url(i);
    }
    window.addEventListener('resize', fit);

    gsap.ticker.add(() => { const s = state(); draw(s.idx, s.fitT); });
  }

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '.heroPin',
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.6,
    },
  });

  tl
    // fase 1 (0 → 0.5): tela parada, só o vídeo avança (scrub no onUpdate)
    .to('.heroCard__hint', { opacity: 0, duration: 0.06 }, 0.02)
    // fase 2 (0.5 → 1): vídeo estático no último frame, transição acontece
    .fromTo('[data-hero-card]', { scale: 1 }, { scale: 0.36, ease: 'power1.inOut', duration: 0.32 }, 0.5)
    .fromTo('[data-hero-shade]', { opacity: 0 }, { opacity: 0.45, duration: 0.26 }, 0.58)
    // linhas gigantes surgem e deslizam em direções opostas
    .fromTo('[data-row-l]', { opacity: 0 }, { opacity: 1, duration: 0.07 }, 0.54)
    .fromTo('[data-row-r]', { opacity: 0 }, { opacity: 1, duration: 0.07 }, 0.55)
    .fromTo('[data-row-l]', { xPercent: 4 }, { xPercent: -28, ease: 'none', duration: 0.46 }, 0.54)
    .fromTo('[data-row-r]', { xPercent: -32 }, { xPercent: 0, ease: 'none', duration: 0.46 }, 0.54)
    // cabeçalho e rodapé da dobra escura
    .to('.darkstage__head', { opacity: 1, duration: 0.07 }, 0.71)
    .to('.darkstage__foot', { opacity: 1, duration: 0.07 }, 0.73)
    // assinatura desenhada (stroke reveal)
    .to(sigPath, { strokeDashoffset: 0, ease: 'power1.inOut', duration: 0.18 }, 0.7)
    // respiro final: assinatura encolhe junto do card
    .to('.signature', { scale: 0.82, transformOrigin: '50% 50%', ease: 'none', duration: 0.1 }, 0.9);
})();

/* ═══════════ 4. REVEAL DE LINHAS (máscara) ═══════════ */
document.querySelectorAll('.line__inner').forEach((el) => {
  // linhas dentro de áreas pinadas são animadas nas timelines próprias
  if (el.closest('[data-meet]')) return;
  gsap.to(el, {
    y: 0,
    duration: 1.1,
    ease: EASE,
    scrollTrigger: { trigger: el.closest('.line'), start: 'top 88%', once: true },
    onComplete() {
      const hl = el.querySelector('.hl');
      if (hl) playHighlight(hl);
    },
  });
});

/* ═══════════ 5. GRIFADO VERDE ═══════════ */
function playHighlight(hl) {
  if (hl.dataset.played) return;
  hl.dataset.played = '1';
  const path = hl.querySelector('.hl__svg path');
  const text = hl.querySelector('.hl__text');
  const len = path.getTotalLength();
  gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
  const tl = gsap.timeline();
  tl.to(path, { strokeDashoffset: 0, duration: 0.7, ease: 'power2.inOut' })
    .to(text, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: 'power2.out' }, 0.18);
}

/* ═══════════ 6+7+8. CARROSSEL + BG + PARALLAX ═══════════ */
(function gallery() {
  const section = document.querySelector('[data-gallery]');
  const track = document.querySelector('[data-track]');
  const counter = document.querySelector('[data-gallery-count]');
  const pieces = gsap.utils.toArray('.piece');

  function distance() {
    return Math.max(0, track.scrollWidth - window.innerWidth);
  }
  // altura da seção = distância horizontal + 1 tela
  function setHeight() {
    section.style.height = distance() + window.innerHeight + 'px';
  }
  setHeight();
  window.addEventListener('resize', () => { setHeight(); ScrollTrigger.refresh(); });

  const scroller = gsap.to(track, {
    x: () => -distance(),
    ease: 'none',
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.5,
      invalidateOnRefresh: true,
      onUpdate(self) {
        const idx = Math.min(8, Math.max(1, Math.round(self.progress * 7) + 1));
        counter.textContent = String(idx).padStart(2, '0');
      },
    },
  });

  // o fundo em si é o grid global (ver gridThemes); aqui só os rótulos escurecem
  gsap.timeline({
    scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: true },
  })
    .to({}, { duration: 0.45 })
    .to('.gallery__head .eyebrow, .gallery__count', { color: '#0e201a', ease: 'none', duration: 0.4 });

  // parallax: cada peça anda numa velocidade diferente
  pieces.forEach((piece) => {
    const speed = parseFloat(piece.dataset.speed || 1);
    gsap.to(piece, {
      x: () => (1 - speed) * distance() * 0.18,
      y: () => (speed - 1) * 60,
      ease: 'none',
      scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.8 },
    });
  });
})();

/* ═══════════ 9. DOBRA DO ENCONTRO (laterais + cards) ═══════════ */
(function meet() {
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '[data-meet]',
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.6,
    },
  });

  tl
    .fromTo('[data-meet-left]',
      { xPercent: -70, yPercent: -50, rotate: -6 },
      { xPercent: -12, yPercent: -50, rotate: -3, ease: 'power1.out', duration: 0.6 }, 0)
    .fromTo('[data-meet-right]',
      { xPercent: 70, yPercent: -50, rotate: 6 },
      { xPercent: 12, yPercent: -50, rotate: 3, ease: 'power1.out', duration: 0.6 }, 0)
    .to('.meet__title .line__inner', { y: 0, stagger: 0.06, ease: EASE, duration: 0.3 }, 0.18)
    .add(() => {
      const hl = document.querySelector('.meet__title .hl');
      if (hl) playHighlight(hl);
    }, 0.55)
    .to('.meet__cards .card', { opacity: 1, y: 0, stagger: 0.08, ease: EASE, duration: 0.3 }, 0.55);
})();

/* ═══════════ 10. MICROINTERAÇÕES ═══════════ */

/* preview flutuante nos serviços */
(function servicesPreview() {
  const preview = document.querySelector('[data-srv-preview]');
  if (!preview || matchMedia('(hover: none)').matches) return;
  const xTo = gsap.quickTo(preview, 'x', { duration: 0.4, ease: 'power3' });
  const yTo = gsap.quickTo(preview, 'y', { duration: 0.4, ease: 'power3' });

  document.querySelectorAll('[data-srv]').forEach((row) => {
    row.addEventListener('mouseenter', () => {
      preview.src = row.dataset.img;
      gsap.to(preview, { opacity: 1, scale: 1, rotate: -2, duration: 0.35, ease: EASE });
    });
    row.addEventListener('mouseleave', () => {
      gsap.to(preview, { opacity: 0, scale: 0.9, rotate: 3, duration: 0.3 });
    });
    row.addEventListener('mousemove', (e) => {
      xTo(e.clientX + 30);
      yTo(e.clientY - 140);
    });
  });
})();

/* botão magnético */
document.querySelectorAll('[data-magnetic]').forEach((btn) => {
  const xTo = gsap.quickTo(btn, 'x', { duration: 0.4, ease: 'power3' });
  const yTo = gsap.quickTo(btn, 'y', { duration: 0.4, ease: 'power3' });
  btn.addEventListener('mousemove', (e) => {
    const r = btn.getBoundingClientRect();
    xTo((e.clientX - r.left - r.width / 2) * 0.35);
    yTo((e.clientY - r.top - r.height / 2) * 0.35);
  });
  btn.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
});

/* menu overlay */
(function menu() {
  const menuEl = document.querySelector('[data-menu]');
  const toggle = document.querySelector('[data-menu-toggle]');
  toggle.addEventListener('click', () => {
    const open = menuEl.classList.toggle('is-open');
    open ? lenis.stop() : lenis.start();
  });
  document.querySelectorAll('[data-menu-link]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      menuEl.classList.remove('is-open');
      lenis.start();
      lenis.scrollTo(a.getAttribute('href'), { offset: 0, duration: 1.6 });
    });
  });
})();

/* ═══════════ ARQUIVO — grid de cases ═══════════ */
gsap.utils.toArray('[data-acard]').forEach((card, i) => {
  gsap.to(card, {
    opacity: 1, y: 0, duration: 1, ease: EASE, delay: (i % 2) * 0.12,
    scrollTrigger: { trigger: card, start: 'top 85%', once: true },
  });
  // flutuação sutil da peça central
  gsap.to(card.querySelector('img'), {
    y: -12, duration: 2.6 + i * 0.3, ease: 'sine.inOut', yoyo: true, repeat: -1,
  });
});

gsap.utils.toArray('[data-reveal]').forEach((el) => {
  gsap.from(el, {
    opacity: 0, y: 40, duration: 1.1, ease: EASE,
    scrollTrigger: { trigger: el, start: 'top 85%', once: true },
  });
});

/* ═══════════ DESTAQUE — parallax das imagens ═══════════ */
gsap.utils.toArray('[data-fpar]').forEach((el) => {
  const speed = parseFloat(el.dataset.fpar || 1);
  gsap.fromTo(el, { y: (speed - 1) * 140 }, {
    y: (1 - speed) * 140, ease: 'none',
    scrollTrigger: { trigger: '.feature', start: 'top bottom', end: 'bottom top', scrub: 0.8 },
  });
});

/* ═══════════ COLLABS — script "escrito" + marquee ═══════════ */
(function collabsScript() {
  const script = document.querySelector('[data-script]');
  if (!script) return;
  gsap.to(script, {
    clipPath: 'inset(-20% 0% -20% 0)',
    duration: 1.6, ease: 'power2.inOut',
    scrollTrigger: { trigger: script, start: 'top 78%', once: true },
  });
})();

/* ═══════════ SOCIAIS — leque de publicações ═══════════ */
(function fan() {
  const cards = gsap.utils.toArray('.fan__card');
  if (!cards.length) return;
  cards.forEach((c, i) => {
    const off = i - (cards.length - 1) / 2; // -2..2
    c.style.zIndex = 10 - Math.abs(off) * 2;
    gsap.set(c, { xPercent: -50, yPercent: -50, rotation: 0, transformOrigin: '50% 130%' });
    gsap.to(c, {
      xPercent: -50 + off * 44,
      rotation: off * 10,
      duration: 1.3,
      ease: 'elastic.out(0.9, 0.7)',
      delay: 0.08 * Math.abs(off),
      scrollTrigger: { trigger: '[data-fan]', start: 'top 72%', once: true },
    });
  });
})();

/* ═══════════ FOOTER — assinatura desenhada ═══════════ */
(function footerSig() {
  const path = document.querySelector('[data-fsig-path]');
  if (!path) return;
  const len = path.getTotalLength();
  gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
  gsap.to(path, {
    strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut',
    scrollTrigger: { trigger: '[data-fcard]', start: 'top 60%', once: true },
  });
})();

/* ═══════════ TEMAS DO GRID POR DOBRA ═══════════
   Fonte única de verdade: o mix (0=claro, 1=escuro) é calculado
   a partir da posição de scroll a cada frame. Zonas graduais
   (hero, carrossel) fazem transição contínua; ilhas escuras
   (arquivo, CTA) fazem crossfade suave nas bordas.            */
(function gridThemes() {
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const el = (s) => document.querySelector(s);
  const hero = el('.heroPin'), gal = el('[data-gallery]');
  const arquivo = el('#arquivo'), contato = el('#contato');

  // ilhas escuras: [início, fim] em scroll, com margem de crossfade
  function darkIsland(node, mid, y) {
    if (!node) return 0;
    const vh = innerHeight, top = node.offsetTop, bot = top + node.offsetHeight;
    const center = y + vh / 2, fade = vh * 0.6;
    if (center < top - fade || center > bot + fade) return 0;
    if (center < top) return clamp((center - (top - fade)) / fade);      // entrando
    if (center > bot) return clamp(((bot + fade) - center) / fade);      // saindo
    return 1;                                                            // dentro
  }

  GridBG.drive(function () {
    const y = window.scrollY, vh = innerHeight;

    // hero: claro durante a fase do vídeo; escurece quando a transição começa (50% do pin)
    if (hero) {
      const t = hero.offsetTop, e = t + hero.offsetHeight - vh;
      if (y <= e) return clamp(((y - t) / (e - t) - 0.5) / 0.2);
    }
    // entre hero e carrossel: escuro
    if (gal && y < gal.offsetTop) return 1;
    // carrossel: escuro → claro ao longo do álbum
    if (gal) {
      const t = gal.offsetTop, e = t + gal.offsetHeight - vh;
      if (y <= e) return 1 - clamp((y - t) / (e - t));
    }
    // demais dobras: claras, exceto ilhas escuras (arquivo, CTA)
    return Math.max(darkIsland(arquivo, 0, y), darkIsland(contato, 0, y));
  });
})();

/* recalcula triggers após fontes/imagens */
window.addEventListener('load', () => ScrollTrigger.refresh());
