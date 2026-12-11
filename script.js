/* ==========================================================================
   CECEI · script.js — JS vanilla, sin dependencias.
   Todo lo visible lo es por defecto; el JS solo lo mejora.
   ========================================================================== */
(function () {
  'use strict';

  /* ---- Único lugar donde vive el número de WhatsApp (formato 52 + 10 dígitos) ---- */
  const WHATSAPP = "522292654184";

  const html = document.documentElement;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const rmMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  const rm = rmMQ.matches;
  const fine = window.matchMedia('(pointer: fine)').matches;
  html.classList.add('sj');
  if (rm) html.classList.add('rm');

  let vw = window.innerWidth, vh = window.innerHeight;

  /* cache de estilos para no reescribir lo que no cambia */
  function sv(el, k, v) {
    if (!el) return;
    const c = el._sv || (el._sv = {});
    if (c[k] === v) return;
    c[k] = v;
    el.style.setProperty(k, v);
  }
  function prog(el) {
    const r = el.getBoundingClientRect();
    const d = r.height - vh;
    return d > 0 ? clamp(-r.top / d, 0, 1) : 0;
  }
  const inView = r => r.bottom > -vh * .2 && r.top < vh * 1.2;

  /* =====================  Cargador  ===================== */
  (function loader() {
    const l = $('#loader');
    const lc = $('#lcount');
    const t0 = performance.now();
    (function step(n) {
      const k = clamp((n - t0) / 1700, 0, 1);
      if (lc) lc.textContent = Math.round(k * 100);
      if (k < 1) requestAnimationFrame(step);
    })(t0);
    setTimeout(() => { if (l) l.remove(); }, 2600);
  })();

  /* =====================  WhatsApp  ===================== */
  const waURL = t => 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(t);
  if (!WHATSAPP) {
    html.classList.add('no-wa');
  } else {
    $$('[data-wa]').forEach(a => {
      a.href = waURL(a.dataset.wa);
      a.target = '_blank';
      a.rel = 'noopener';
    });
    const wb = $('#wabtn');
    if (wb) { wb.href = waURL('Hola, vi la página de CECEI y quiero información de los diplomados.'); wb.target = '_blank'; wb.rel = 'noopener'; }
    setTimeout(() => {
      const f = $('#wafloat'); if (f) f.classList.add('on');
    }, 2700);
    setTimeout(() => {
      const b = $('#wabub'); if (!b) return;
      b.classList.add('show');
      setTimeout(() => b.classList.remove('show'), 5000);
    }, 6500);
  }

  /* =====================  Utilidades de texto  ===================== */
  function splitWords(el) {
    (function walk(node) {
      Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(t => {
            if (!t) return;
            if (/^\s+$/.test(t)) frag.appendChild(document.createTextNode(' '));
            else { const s = document.createElement('span'); s.className = 'w'; s.textContent = t; frag.appendChild(s); }
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) walk(n);
      });
    })(el);
  }

  function fmt(n, dec) {
    return n.toLocaleString('es-MX', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  function count(el) {
    if (el._cnt) return; el._cnt = 1;
    const to = parseFloat(el.dataset.count), dec = +el.dataset.dec || 0, suf = el.dataset.suf || '';
    if (rm) { el.textContent = fmt(to, dec) + suf; return; }
    const t0 = performance.now();
    (function step(n) {
      const k = clamp((n - t0) / 1600, 0, 1), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(to * e, dec) + suf;
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }
  if (!rm) $$('[data-count]').forEach(el => { el.textContent = fmt(0, +el.dataset.dec || 0) + (el.dataset.suf || ''); });

  /* =====================  Revelados con respaldo  ===================== */
  const rvEls = $$('.rv, .clock');
  function reveal(el) {
    if (el.classList.contains('in')) return;
    el.classList.add('in');
    if (el.matches('[data-count]')) count(el);
    $$('[data-count]', el).forEach(count);
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => {
      es.forEach(e => { if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -8% 0px' });
    rvEls.forEach(el => io.observe(el));
  }
  function geoReveal() {
    rvEls.forEach(el => {
      if (el.classList.contains('in')) return;
      if (el.getBoundingClientRect().top < vh * .95) reveal(el);
    });
  }
  let geoQ = false;
  function queueGeo() {
    if (geoQ) return; geoQ = true;
    requestAnimationFrame(() => { geoQ = false; geoReveal(); });
  }
  window.addEventListener('scroll', queueGeo, { passive: true });
  window.addEventListener('resize', queueGeo);
  window.addEventListener('load', () => { setTimeout(geoReveal, 2000); setTimeout(geoReveal, 4500); });
  geoReveal();

  /* =====================  Encabezado y menú  ===================== */
  const hdr = $('#hdr'), burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    if (!menu) return;
    menu.classList.toggle('open', open);
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    html.classList.toggle('lock', open);
  }
  if (burger) {
    burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
    $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
    window.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', () => { if (innerWidth >= 1024) setMenu(false); });
  }

  /* =====================  Cursor y botones magnéticos  ===================== */
  const ring = $('#curRing'), dot = $('#curDot');
  let mx = -100, my = -100, rx = -100, ry = -100, dx = -100, dy = -100, mouseMoved = false;
  if (fine) {
    window.addEventListener('pointermove', e => {
      mx = e.clientX; my = e.clientY;
      if (!mouseMoved) { mouseMoved = true; rx = dx = mx; ry = dy = my; html.classList.add('cur'); }
    }, { passive: true });
    document.addEventListener('pointerover', e => {
      const t = e.target.closest && e.target.closest('a,button,[data-mag],summary');
      if (ring) ring.classList.toggle('big', !!t);
    });
    document.addEventListener('mouseleave', () => html.classList.remove('cur'));
    document.addEventListener('mouseenter', () => { if (mouseMoved) html.classList.add('cur'); });
    $$('[data-mag]').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        const x = clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2), -1, 1) * 8;
        const y = clamp((e.clientY - (r.top + r.height / 2)) / (r.height / 2), -1, 1) * 8;
        b.style.setProperty('--mx', x.toFixed(1) + 'px'); b.style.setProperty('--my', y.toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', () => { b.style.setProperty('--mx', '0px'); b.style.setProperty('--my', '0px'); });
    });
  }

  /* =====================  Hero: canvas de células  ===================== */
  const hero = $('#inicio');
  (function cells() {
    const cv = $('#cells'); if (!cv || !cv.getContext) return;
    const ctx = cv.getContext('2d');
    let w = 0, h = 0, parts = [], running = false, visible = true, px = -999, py = -999;
    const cols = ['140,198,63', '26,158,86', '42,48,149'];
    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = cv.getBoundingClientRect();
      w = r.width; h = r.height;
      cv.width = Math.max(1, w * dpr); cv.height = Math.max(1, h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(70, w * h / 22000));
      parts = [];
      for (let i = 0; i < n; i++) parts.push({
        x: Math.random() * w, y: Math.random() * h, r: 1.5 + Math.random() * 2.5,
        vy: .15 + Math.random() * .35, ph: Math.random() * 6.28, amp: .2 + Math.random() * .5,
        c: cols[i % 3], a: .25 + Math.random() * .25
      });
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        if (!rm) {
          p.y -= p.vy; p.ph += .012; p.x += Math.sin(p.ph) * p.amp;
          const ddx = p.x - px, ddy = p.y - py, d = Math.hypot(ddx, ddy);
          if (d < 120 && d > .1) { const f = (120 - d) / 120; p.x += ddx / d * f * 3; p.y += ddy / d * f * 3; }
          if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
          if (p.x < -10) p.x = w + 10; else if (p.x > w + 10) p.x = -10;
        }
      }
      ctx.lineWidth = 1;
      for (let i = 0; i < parts.length; i++) {
        for (let j = i + 1; j < parts.length; j++) {
          const a = parts[i], b = parts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 110) { ctx.strokeStyle = 'rgba(26,158,86,' + (.12 * (1 - d / 110)).toFixed(3) + ')'; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
        }
      }
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        ctx.fillStyle = 'rgba(' + p.c + ',' + p.a.toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
      }
    }
    function loop() {
      if (!running) return;
      draw();
      requestAnimationFrame(loop);
    }
    function start() { if (running || rm || !visible || document.hidden) return; running = true; requestAnimationFrame(loop); }
    function stop() { running = false; }
    size(); draw();
    window.addEventListener('resize', () => { size(); draw(); });
    if (hero) {
      hero.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; }, { passive: true });
      hero.addEventListener('pointerleave', () => { px = py = -999; });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => { visible = es[0].isIntersecting; visible ? start() : stop(); }).observe(cv);
    }
    document.addEventListener('visibilitychange', () => { document.hidden ? stop() : start(); });
    start();
  })();

  /* =====================  Manifiesto  ===================== */
  const manifest = $('#manifiesto'), mtext = $('#mtext');
  let mWords = [];
  if (mtext) { splitWords(mtext); mWords = $$('.w', mtext); if (rm) mWords.forEach(w => w.classList.add('lit')); }

  /* =====================  Descenso a las capas  ===================== */
  const dSec = $('#diplomados'), dTrack = $('#dtrack');
  const dPanels = $$('.dp'), dBands = $$('.band'), probe = $('#probe'), guide = $('#guide');
  const rdots = $$('.rdot'), dExt = $('#dExt');
  let dIdx = -1, dDark = false;
  function setLayer(i) {
    if (i === dIdx) return; dIdx = i;
    dPanels.forEach((p, k) => p.classList.toggle('on', k === i));
    dBands.forEach((b, k) => b.classList.toggle('act', k === i));
    rdots.forEach((d, k) => { d.classList.toggle('on', k === i); d.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
    if (dExt) dExt.textContent = 'Capa 0' + (i + 1) + ' / 03';
  }
  rdots.forEach((d, k) => d.addEventListener('click', () => {
    if (!dTrack) return;
    const r = dTrack.getBoundingClientRect();
    const target = window.scrollY + r.top + [.17, .5, .83][k] * (r.height - vh);
    window.scrollTo({ top: target, behavior: rm ? 'auto' : 'smooth' });
  }));
  function updateDescent() {
    if (!dTrack || rm) { if (dSec) sv(dSec, '--depth', '0'); return; }
    const r = dTrack.getBoundingClientRect();
    if (!inView(r)) return;
    const p = clamp(-r.top / (r.height - vh), 0, 1);
    sv(dSec, '--depth', p.toFixed(3));
    const dark = p > .55;
    if (dark !== dDark) { dDark = dark; dSec.classList.toggle('dark', dark); }
    setLayer(p < .33 ? 0 : p < .66 ? 1 : 2);
    let y;
    if (p < .33) y = lerp(14, 64, p / .33);
    else if (p < .66) y = lerp(64, 206, (p - .33) / .33);
    else y = lerp(206, 335, (p - .66) / .34);
    if (probe) probe.setAttribute('transform', 'translate(0 ' + y.toFixed(1) + ')');
    if (guide) guide.setAttribute('y2', y.toFixed(1));
    sv(dSec, '--rp', p.toFixed(3));
  }
  if (!rm) setLayer(0);

  /* =====================  Aula que se abre  ===================== */
  const aula = $('#aula'), aframe = $('#aframe'), aimg = $('#aimg');
  const hsList = $$('.hs');
  let hsTimer = null, hsUser = false, aulaShow = false, hsKey = '';
  function placeHot(w, h, s) {
    const iw = 1599, ih = 899;
    const k = Math.max(w / iw, h / ih), dw = iw * k, dh = ih * k;
    const ox = (w - dw) * .5, oy = (h - dh) * .55;
    hsList.forEach(b => {
      let x = ox + parseFloat(b.dataset.x) / 100 * dw, y = oy + parseFloat(b.dataset.y) / 100 * dh;
      x = w / 2 + (x - w / 2) * s; y = h / 2 + (y - h / 2) * s;
      b.style.left = x.toFixed(1) + 'px'; b.style.top = y.toFixed(1) + 'px';
    });
  }
  function hsChain(on) {
    if (on && !hsTimer && !hsUser) {
      let i = 0;
      const tick = () => { hsList.forEach((b, k) => { const o = k === i; b.classList.toggle('open', o); b.setAttribute('aria-expanded', o ? 'true' : 'false'); }); i = (i + 1) % hsList.length; };
      tick(); hsTimer = setInterval(tick, 2600);
    } else if (!on && hsTimer) {
      clearInterval(hsTimer); hsTimer = null;
      hsList.forEach(b => { b.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); });
    }
  }
  hsList.forEach(b => b.addEventListener('click', () => {
    hsUser = true; if (hsTimer) { clearInterval(hsTimer); hsTimer = null; }
    const was = b.classList.contains('open');
    hsList.forEach(o => { o.classList.remove('open'); o.setAttribute('aria-expanded', 'false'); });
    if (!was) { b.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
  }));
  function updateAula() {
    if (!aula || !aframe) return;
    const r = aula.getBoundingClientRect();
    if (!inView(r)) { if (aulaShow) { aulaShow = false; hsChain(false); } return; }
    let show;
    if (rm) {
      show = true;
      placeHot(aframe.offsetWidth, aframe.offsetHeight, 1);
    } else {
      const p = clamp(-r.top / (r.height - vh), 0, 1);
      const g = ease(clamp(p / .6, 0, 1));
      const w = lerp(vw * .78, vw, g), h = lerp(vh * .46, vh, g), rad = lerp(28, 0, g), s = lerp(1.25, 1, g);
      sv(aframe, '--w', w.toFixed(1) + 'px'); sv(aframe, '--h', h.toFixed(1) + 'px'); sv(aframe, '--r', rad.toFixed(1) + 'px'); sv(aframe, '--s', s.toFixed(3));
      let to = 1, ty = 0, tb = 0;
      if (p > .35) { const t = clamp((p - .35) / .35, 0, 1); to = 1 - t; ty = -t * 70; tb = t * 8; }
      sv(aframe, '--to', to.toFixed(3)); sv(aframe, '--ty', ty.toFixed(1) + 'px'); sv(aframe, '--tb', tb.toFixed(1) + 'px');
      const ov = clamp((p - .55) / .25, 0, 1);
      sv(aframe, '--ov', (.45 + ov * .55).toFixed(3));
      const ho = clamp((p - .7) / .15, 0, 1);
      sv(aframe, '--ho', ho.toFixed(3));
      show = p > .72;
      const key = Math.round(w) + 'x' + Math.round(h) + 'x' + s.toFixed(2);
      if (key !== hsKey) { hsKey = key; placeHot(w, h, s); }
    }
    if (show !== aulaShow) { aulaShow = show; aframe.classList.toggle('show', show); hsChain(show); }
  }
  if (rm && aframe) aframe.classList.add('show');

  /* =====================  Galería  ===================== */
  const gal = $('#practica'), gtrack = $('#gtrack'), gscroll = $('#gscroll');
  const gcards = $$('.gcard'), gdots = $$('#gdots i');
  let gDist = 0, gPinned = false;
  function setupGal() {
    if (!gal || !gtrack) return;
    const want = innerWidth >= 1024 && !rm;
    gal.classList.toggle('pin', want);
    gPinned = want;
    if (want) {
      gDist = Math.max(0, gtrack.scrollWidth - innerWidth);
      gal.style.height = (innerHeight + gDist) + 'px';
    } else {
      gal.style.height = '';
      gtrack.style.transform = '';
      gcards.forEach(c => { c.style.removeProperty('--ry'); const im = $('img', c); if (im) im.style.removeProperty('--px'); });
    }
  }
  function updateGal() {
    if (!gal) return;
    if (gPinned) {
      const r = gal.getBoundingClientRect();
      if (!inView(r)) return;
      const p = clamp(-r.top / (r.height - vh), 0, 1);
      gtrack.style.transform = 'translate3d(' + (-p * gDist).toFixed(1) + 'px,0,0)';
      gcards.forEach(c => {
        const cr = c.getBoundingClientRect();
        const d = (cr.left + cr.width / 2 - vw / 2) / vw;
        sv(c, '--ry', clamp(-d * 8, -6, 6).toFixed(2) + 'deg');
        const im = $('img', c); if (im) sv(im, '--px', (d * 8).toFixed(2));
      });
    }
  }
  if (gscroll) gscroll.addEventListener('scroll', () => {
    if (gPinned) return;
    const mid = gscroll.getBoundingClientRect().left + gscroll.clientWidth / 2;
    let best = 0, bd = 1e9;
    gcards.forEach((c, i) => { const r = c.getBoundingClientRect(); const d = Math.abs(r.left + r.width / 2 - mid); if (d < bd) { bd = d; best = i; } });
    gdots.forEach((d, i) => d.classList.toggle('on', i === best));
  }, { passive: true });

  /* =====================  Línea de tiempo  ===================== */
  const tl = $('#tl'), nodes = $$('.node');
  if (!rm) nodes.forEach(n => n.classList.remove('on'));
  function updateTL() {
    if (!tl || rm) return;
    const r = tl.getBoundingClientRect();
    if (!inView(r)) return;
    const p = clamp((vh * .65 - r.top) / r.height, 0, 1);
    sv(tl, '--tp', p.toFixed(3));
    nodes.forEach(n => {
      const nr = n.getBoundingClientRect();
      const ratio = (nr.top + nr.height / 2 - r.top) / r.height;
      const on = ratio <= p + .01;
      if (on !== n.classList.contains('on')) n.classList.toggle('on', on);
    });
  }

  /* =====================  Cursos: acordeón y miniatura  ===================== */
  $$('.row .rbtn:not(.static)').forEach(b => b.addEventListener('click', () => {
    const row = b.closest('.row');
    const open = !row.classList.contains('open');
    row.classList.toggle('open', open);
    b.setAttribute('aria-expanded', open ? 'true' : 'false');
  }));
  const thumb = $('#thumb'), thumbImg = $('#thumbImg');
  let tx = 0, ty = 0, tcx = 0, tcy = 0;
  if (thumb && fine) {
    $$('.row[data-img]').forEach(row => {
      row.addEventListener('pointerenter', () => { if (innerWidth < 1024) return; thumbImg.src = row.dataset.img; thumb.classList.add('show'); });
      row.addEventListener('pointerleave', () => thumb.classList.remove('show'));
    });
    window.addEventListener('pointermove', e => { tx = e.clientX + 30; ty = e.clientY - 140; }, { passive: true });
  }

  /* =====================  Horarios: hoy y estado  ===================== */
  (function hours() {
    try {
      const f = new Intl.DateTimeFormat('es-MX', { timeZone: 'America/Mexico_City', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' });
      const parts = {}; f.formatToParts(new Date()).forEach(p => { parts[p.type] = p.value; });
      const wd = parts.weekday.normalize('NFD').replace(/[̀-ͯ.]/g, '').toLowerCase().slice(0, 3);
      const map = { dom: 0, lun: 1, mar: 2, mie: 3, jue: 4, vie: 5, sab: 6 };
      const d = map[wd]; const m = parseInt(parts.hour, 10) * 60 + parseInt(parts.minute, 10);
      if (d === undefined || isNaN(m)) return;
      $$('.day').forEach(el => el.classList.toggle('today', +el.dataset.d === d));
      const open = (d >= 1 && d <= 6 && m >= 540 && m < 840) || ((d === 2 || d === 4) && m >= 930 && m < 1170);
      const st = $('#status'), tx = $('#statusTxt');
      if (st && tx) { st.classList.toggle('open', open); tx.textContent = open ? 'Abierto ahora' : 'Cerrado ahora'; }
    } catch (e) { /* el texto estático de horarios sigue presente */ }
  })();

  /* =====================  FAQ suave  ===================== */
  $$('.faq').forEach(d => {
    const s = $('summary', d);
    d.addEventListener('toggle', () => { if (rm) d.classList.toggle('on', d.open); });
    s.addEventListener('click', e => {
      if (rm) return;
      e.preventDefault();
      if (d.open && d.classList.contains('on')) {
        d.classList.remove('on');
        setTimeout(() => { if (!d.classList.contains('on')) d.open = false; }, 520);
      } else {
        d.open = true;
        requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('on')));
      }
    });
  });

  /* =====================  Formulario → WhatsApp  ===================== */
  (function form() {
    const f = $('#form'); if (!f) return;
    const err = $('#ferr'), btn = $('#sendBtn');
    f.addEventListener('submit', e => {
      e.preventDefault();
      if (!WHATSAPP) return;
      const nombre = f.nombre.value.trim(), interes = f.interes.value, horario = f.horario.value, msg = f.mensaje.value.trim();
      if (!nombre || !interes || !horario) { err.hidden = false; (!nombre ? f.nombre : !interes ? f.interes : f.horario).focus(); return; }
      err.hidden = true;
      const texto = 'Hola, soy ' + nombre + '. Me interesa: ' + interes + '. Horario preferido: ' + horario + '.' + (msg ? ' ' + msg : '');
      btn.classList.add('ok');
      window.open(waURL(texto), '_blank', 'noopener');
      setTimeout(() => btn.classList.remove('ok'), 4000);
    });
  })();

  /* =====================  Marquee, banda y bucle principal  ===================== */
  const mq = $('#mqTrack'), tb = $('#tbTrack'), pbar = $('#pbar');
  let mqX = 0, mqHalf = 0, tbW = 0;
  function measure() {
    vw = innerWidth; vh = innerHeight;
    if (mq) mqHalf = mq.scrollWidth / 2;
    if (tb && tb.firstElementChild) tbW = tb.firstElementChild.getBoundingClientRect().width;
  }

  const stk = $('#stk');
  let tiltX = 0, tiltY = 0, curRX = 0, curRY = 0;
  if (hero && fine) {
    hero.addEventListener('pointermove', e => {
      tiltY = (e.clientX / vw - .5) * 2 * 10; tiltX = -(e.clientY / vh - .5) * 2 * 10;
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { tiltX = tiltY = 0; });
  }
  const parEls = $$('[data-parallax]');

  let lastY = window.scrollY, vel = 0, lastT = performance.now(), hdrY = lastY;
  function frame(now) {
    const y = window.scrollY;
    const dt = clamp((now - lastT) / 16.67, .2, 3); lastT = now;
    vel = lerp(vel, clamp(y - lastY, -80, 80), .15); lastY = y;

    /* barra de progreso */
    const max = document.documentElement.scrollHeight - vh;
    sv(pbar, 'transform', 'scaleX(' + (max > 0 ? clamp(y / max, 0, 1) : 0).toFixed(4) + ')');
    if (pbar) pbar.style.transform = 'scaleX(' + (max > 0 ? clamp(y / max, 0, 1) : 0).toFixed(4) + ')';

    /* encabezado: se esconde al bajar */
    if (hdr && !(menu && menu.classList.contains('open'))) {
      if (y > 220 && y - hdrY > 6) { hdr.classList.add('hide'); hdrY = y; }
      else if (hdrY - y > 6 || y <= 220) { hdr.classList.remove('hide'); hdrY = y; }
      else if (y - hdrY < -1) hdrY = y;
    }

    /* parallax por capas */
    parEls.forEach(el => {
      const val = parseFloat(el.dataset.parallax) || 0;
      const sec = el.closest('section'); if (!sec) return;
      const r = sec.getBoundingClientRect();
      if (!inView(r)) return;
      let py;
      if (sec === hero) py = clamp(y / vh, 0, 1) * val;
      else py = (clamp((vh - r.top) / (vh + r.height), 0, 1) - .5) * 2 * val;
      if (rm) py = 0;
      sv(el, '--py', py.toFixed(1));
    });

    /* marquee con inercia de scroll */
    if (mq && !rm && mqHalf) {
      mqX -= (.7 + Math.abs(vel) * .5 * Math.sign(vel || 1)) * dt;
      if (mqX <= -mqHalf) mqX += mqHalf;
      if (mqX > 0) mqX -= mqHalf;
      mq.style.transform = 'translate3d(' + mqX.toFixed(1) + 'px,0,0)';
    }
    /* banda tipográfica */
    if (tb && !rm && tbW) {
      const r = tb.parentElement.getBoundingClientRect();
      if (inView(r)) {
        const x = -((y * .35) % tbW);
        tb.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0) skewX(' + clamp(vel * -.3, -12, 12).toFixed(2) + 'deg)';
      }
    }

    /* manifiesto: tinta que se enciende */
    if (manifest && mWords.length && !rm) {
      const r = manifest.getBoundingClientRect();
      if (inView(r)) {
        const p = prog(manifest);
        const t = clamp((p - .06) / .74, 0, 1);
        const n = mWords.length, lim = t * (n + 2);
        mWords.forEach((w, i) => { const on = i < lim; if (on !== w._on) { w._on = on; w.classList.toggle('lit', on); } });
      }
    }

    updateDescent();
    updateAula();
    updateGal();
    updateTL();

    /* inclinación 3D del hero */
    if (stk && hero && !rm) {
      const hr = hero.getBoundingClientRect();
      if (hr.bottom > 0) {
        if (fine) { curRX = lerp(curRX, tiltX, .08); curRY = lerp(curRY, tiltY, .08); }
        else { curRY = Math.sin(now / 8000 * Math.PI * 2) * 8; curRX = 0; }
        sv(stk, '--rx', curRX.toFixed(2) + 'deg'); sv(stk, '--ry', curRY.toFixed(2) + 'deg');
      }
    }

    /* cursor y miniatura con inercia */
    if (fine && ring && mouseMoved) {
      rx = lerp(rx, mx, .18); ry = lerp(ry, my, .18); dx = lerp(dx, mx, .55); dy = lerp(dy, my, .55);
      ring.style.transform = 'translate3d(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px,0)';
      dot.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0) rotate(45deg)';
    }
    if (thumb && fine && thumb.classList.contains('show')) {
      tcx = lerp(tcx || tx, tx, .12); tcy = lerp(tcy || ty, ty, .12);
      thumb.style.transform = 'translate3d(' + tcx.toFixed(1) + 'px,' + tcy.toFixed(1) + 'px,0) rotate(' + clamp((tx - tcx) * .08, -8, 8).toFixed(2) + 'deg)';
    }

    requestAnimationFrame(frame);
  }

  function onResize() { measure(); setupGal(); hsKey = ''; }
  window.addEventListener('resize', onResize);
  window.addEventListener('load', () => { measure(); setupGal(); });
  measure(); setupGal();
  requestAnimationFrame(t => { lastT = t; frame(t); });
})();
