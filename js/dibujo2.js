// Capítulo de Ingrid: DIBUJO. Imágenes de js/arte2.js y la gráfica de cada pregunta como puente.
// Si falta una imagen se usan los bloques de pixel de respaldo.
const Dibujo = (() => {
  const cv = document.getElementById('lienzo'), c = cv.getContext('2d');
  const QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w = 0, h = 0, escena = null, t0 = 0, dedo = null, leido = '', aviso = () => {};
  const AZUL = '#7fe7ff', VIOLETA = '#b48cff', ORO = '#ffd166';

  const IMG = {};
  for (const [k, v] of Object.entries(window.ARTE2 || {})) { const i = new Image(); i.onload = () => { if (QUIETO && escena) cuadro(1); }; i.src = v; IMG[k] = i; }
  const lista = k => IMG[k] && IMG[k].complete && IMG[k].naturalWidth ? IMG[k] : null;
  function fondo(k) { const i = lista(k); if (i) { c.imageSmoothingEnabled = false; c.drawImage(i, 0, 0, w, h); } return !!i; }
  // Sprite apoyado en (x, y) con el alto pedido en px
  function sprite(k, x, y, alto) { const i = lista(k); if (!i) return false; const a = i.width * alto / i.height; c.imageSmoothingEnabled = false; c.drawImage(i, Math.round(x - a / 2), Math.round(y - alto), Math.round(a), Math.round(alto)); return true; }
  const MISMA = { hilos: 'escombros' };
  function historia(k, t) {
    if (!fondo('c2_' + (MISMA[k] || k))) return (FONDOS[k] || FONDOS.ruinas)(t);
    if (k === 'hilos') for (let n = 0; n < 6; n++) for (let x = 6; x < 58; x += .7) bloque(x, 20 + Math.sin(x * .22 + t * 1.5 + n) * (2 + n), .5, .5, n % 2 ? AZUL : VIOLETA);
  }
  function medir() {
    const d = window.devicePixelRatio || 1; w = cv.clientWidth; h = cv.clientHeight;
    cv.width = Math.round(w * d); cv.height = Math.round(h * d); c.setTransform(d, 0, 0, d, 0, 0);
  }
  // Historia: cuadrícula de 64 × 36 bloques
  function bloque(x, y, a, b, col) { const u = w / 64; c.fillStyle = col; c.fillRect(Math.floor(x * u), Math.floor(y * u), Math.ceil(a * u), Math.ceil(b * u)); }
  function persona(x, y, pelo, ropa) { bloque(x, y, 3, 3, '#f2c7a5'); bloque(x - .5, y - 1, 4, 2, pelo); bloque(x - .5, y + 3, 4, 5, ropa); bloque(x, y + 8, 1, 2, '#24324d'); bloque(x + 2, y + 8, 1, 2, '#24324d'); }
  const ingrid = (x, y) => { persona(x, y, '#8a4b2a', '#7a3f5f'); bloque(x - 1, y + 1, 1, 4, '#8a4b2a'); };
  const wilhelm = (x, y) => { persona(x, y, '#3a3f4a', '#6b7280'); bloque(x + 4, y + 1, 1, 8, '#c9d6ea'); bloque(x - 2, y + 3, 1.5, 6, '#8b2635'); };
  const suelo = col => bloque(0, 29, 64, 7, col);
  function casas(fuego, t) {
    [[2, 14, 10], [15, 18, 8], [38, 16, 9], [51, 12, 11]].forEach(([x, y, a], i) => {
      bloque(x, y, a, 29 - y, '#2a2030'); bloque(x + 2, y + 4, 2, 3, fuego ? '#ff9d4d' : '#0d1526'); bloque(x + a - 4, y + 8, 2, 3, fuego ? '#ffd166' : '#0d1526');
      if (fuego) for (let k = 0; k < 3; k++) { const s = 2 + Math.round(Math.sin(t * 5 + i + k) + 1); bloque(x + 1 + k * 3, y - s, 2, s, k % 2 ? '#ffd166' : '#ff7a3d'); }
    });
  }
  function criatura(x, y, t, s) {
    const b = (a, e, m, n, col) => bloque(x + a * s, y + e * s, m * s, n * s, col);
    b(0, 6, 16, 12, '#6b2233'); b(-3, 3, 8, 8, '#84293d'); b(-4, 0, 2, 4, '#c98a9a'); b(2, -1, 2, 5, '#c98a9a');
    b(-1, 6, 1.4, 1.2, '#ffd166'); b(2, 6, 1.4, 1.2, '#ffd166'); b(14, 4, 4, 4, '#84293d'); b(1, 18, 3, 3, '#4f1826'); b(11, 18, 3, 3, '#4f1826');
    b(4, 11 + Math.sin(t * 3) * .4, 5, 1, '#ff6b6b');
  }
  const FONDOS = {
    taberna() { bloque(0, 0, 64, 36, '#3a2418'); suelo('#5a3a22'); bloque(0, 5, 64, 1, '#24160e'); [10, 32, 54].forEach(x => { bloque(x, 6, 1, 3, '#24160e'); bloque(x - 1, 9, 3, 2, ORO); }); bloque(40, 21, 20, 8, '#6b4528'); bloque(40, 20, 20, 1, '#8c6038'); ingrid(48, 11); wilhelm(22, 20); persona(13, 20, '#5a4130', '#3a6ea5'); persona(31, 20, '#24160e', '#3a6ea5'); },
    explosion(t) { bloque(0, 0, 64, 36, '#2a0f0c'); [[24, '#8b2616'], [17, '#ff7a3d'], [10, ORO], [5, '#fff3c4']].forEach(([r, col]) => { const s = r + Math.sin(t * 2) * .8; for (let y = -s; y < s; y++) { const m = Math.sqrt(s * s - y * y); bloque(32 - m, 22 + y, m * 2, 1, col); } }); suelo('#160a08'); },
    escombros(t) { bloque(0, 0, 64, 36, '#120d18'); casas(true, t); suelo('#241a20'); ingrid(30, 19); [[20, 25, 9, 4], [26, 27, 12, 4], [36, 24, 10, 5], [44, 27, 8, 3]].forEach(r => bloque(...r, '#4a3d44')); },
    hilos(t) { FONDOS.escombros(t); for (let k = 0; k < 6; k++) for (let x = 6; x < 58; x += 1) bloque(x, 22 + Math.sin(x * .22 + t * 1.5 + k) * (2 + k), .7, .7, k % 2 ? AZUL : VIOLETA); },
    ruinas(t) { bloque(0, 0, 64, 36, '#171427'); casas(false, t); suelo('#2a2633'); ingrid(30, 19); },
    camino() { bloque(0, 0, 64, 36, '#20203c'); bloque(44, 5, 6, 6, '#e9e3ff'); for (let x = 0; x < 64; x++) bloque(x, 20 + Math.sin(x * .15) * 4, 1, 12, '#171830'); suelo('#2d3340'); ingrid(24, 19); },
    criatura(t) { bloque(0, 0, 64, 36, '#2b0d12'); bloque(0, 16, 64, 13, '#4a141a'); suelo('#14080b'); criatura(30, 11, t, 1); ingrid(10, 19); },
    entidad(t) { bloque(0, 0, 64, 36, '#0a0818'); for (let k = 0; k < 40; k++) bloque((k * 37) % 64, (k * 23) % 30, .5, .5, k % 2 ? VIOLETA : AZUL); bloque(24, 8, 16, 21, '#171030'); bloque(28, 4, 8, 6, '#171030'); bloque(30, 14 + Math.sin(t) * .5, 4, 4, VIOLETA); suelo('#0c1630'); wilhelm(12, 19); },
    wilhelm(t) { bloque(0, 0, 64, 36, '#2a1a30'); bloque(0, 18, 64, 11, '#5a2a3a'); suelo('#1a1220'); wilhelm(QUIETO ? 46 : 44 + (t * 1.5) % 10, 19); ingrid(10, 19); }
  };
  // Gráfica de la pregunta: la curva es el puente; en las áreas se sombrea lo que se integra
  function grafica(e, t) {
    const q = e.q, prog = QUIETO ? 1 : Math.min(1, t / 1.6), area = q.tipo === 'area';
    fondo('c2_ruinas'); c.fillStyle = IMG.c2_ruinas ? 'rgba(9,8,24,.66)' : '#100e20'; c.fillRect(0, 0, w, h);
    const f = aFuncion(q.f), a = area ? (q.a + q.b) / 2 : 0;
    const x0 = area ? Math.min(q.a, q.b) - 1 : q.tipo === 'sustitucion' ? -1.2 : -1.6, x1 = area ? Math.max(q.a, q.b) + 1 : q.tipo === 'sustitucion' ? 1.2 : 1.6, ys = [0];
    for (let x = x0; x <= x1; x += (x1 - x0) / 60) { const y = f(x); if (isFinite(y)) ys.push(y); }
    const lo = Math.min(...ys) - 1, hi = Math.max(...ys) + 1, X = x => (x - x0) / (x1 - x0) * w, Y = y => h - 26 - (y - lo) / (hi - lo) * (h - 46);
    const linea = (g, p, r, col, grosor, raya) => { c.strokeStyle = col; c.lineWidth = grosor; c.setLineDash(raya || []); c.beginPath(); let ini = true; for (let i = 0; i <= 120; i++) { const x = p + (r - p) * i / 120, y = g(x); if (!isFinite(y)) continue; ini ? c.moveTo(X(x), Y(y)) : c.lineTo(X(x), Y(y)); ini = false; } c.stroke(); c.setLineDash([]); };
    c.font = '600 13px "JetBrains Mono", monospace'; c.textAlign = 'center';
    const rot = (t, x, y, col) => { c.lineWidth = 4; c.strokeStyle = '#0b0714'; c.strokeText(t, x, y); c.fillStyle = col; c.fillText(t, x, y); };
    for (let x = Math.ceil(x0); x <= x1; x++) { c.fillStyle = x === 0 ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.16)'; c.fillRect(X(x), 0, x === 0 ? 2 : 1, h - 22); if (X(x) > 34 && X(x) < w - 12) rot(String(x).replace('-', '−'), X(x), h - 7, '#e9f0fb'); }
    const cabe = Math.max(3, Math.floor(h / 34)), paso = [1, 2, 5, 10, 20, 50, 100].find(p => (hi - lo) / p <= cabe) || 200;
    c.textAlign = 'left';
    for (let y = Math.ceil(lo / paso) * paso; y <= hi; y += paso) { c.fillStyle = y === 0 ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.16)'; c.fillRect(0, Y(y), w, y === 0 ? 2 : 1); if (Y(y) > 10 && Y(y) < h - 24) rot(String(y).replace('-', '−'), 5, Y(y) + 4, '#e9f0fb'); }
    c.textAlign = 'center';
    const v = e.valor, hay = v !== undefined;
    if (area) {
      // Franjas del área: azul sobre el eje, roja bajo el eje; doradas si acertó
      const n = 80, d = (q.b - q.a) / n, hasta = Math.round(n * prog);
      for (let i = 0; i < hasta; i++) { const x = q.a + (i + .5) * d, y = f(x); c.fillStyle = y >= 0 ? (e.ok ? 'rgba(255,209,102,.45)' : 'rgba(127,231,255,.3)') : (e.ok ? 'rgba(255,140,90,.5)' : 'rgba(255,107,107,.34)'); c.fillRect(X(q.a + i * d), Math.min(Y(0), Y(y)), X(q.a + d) - X(q.a) + .5, Math.abs(Y(y) - Y(0))); }
      c.strokeStyle = 'rgba(255,209,102,.7)'; c.lineWidth = 2; c.setLineDash([4, 5]);
      for (const xb of [q.a, q.b]) { c.beginPath(); c.moveTo(X(xb), 0); c.lineTo(X(xb), h - 22); c.stroke(); }
      c.setLineDash([]);
      linea(f, x0, x1, AZUL, 5);
    } else {
      linea(f, x0, x1, AZUL, 5);
      // La derivada de la respuesta elegida: si coincide con el puente, la respuesta es correcta
      if (hay) linea(derivada(aFuncion(v)), x0, x0 + (x1 - x0) * prog, e.ok ? ORO : '#ff6b6b', 3, [8, 6]);
    }
    const altura = f;
    if (q.parte === 'criatura') { const s = [.62, .5, .38, .26][e.golpes]; if (!sprite('criatura', w * .84, h * .88, h * .62 * s)) criatura(60 - 18 * s, 30 - 21 * s, e.tm, s); }
    // Lectura con el dedo o el mouse
    if (dedo !== null) {
      const x = Math.round((x0 + dedo / w * (x1 - x0)) * 10) / 10; let txt;
      { const y = altura(x); txt = `x = ${x} → altura ${Math.round(y * 100) / 100}`; c.fillStyle = '#fff'; c.beginPath(); c.arc(X(x), Y(y), 4, 0, 7); c.fill(); }
      txt = txt.replace(/-/g, '−').replace(/[.]/g, ','); if (txt !== leido) { leido = txt; aviso(txt); }
    }
    // Ingrid camina sobre la gráfica: cruza si acierta, cae en el punto si falla
    let meta = x1 - .5; while (meta > a && Y(altura(meta)) < Math.max(50, Math.min(92, h * .2))) meta -= .05;
    const fin = !hay ? x0 + .5 : e.ok ? meta : a, px = !hay ? x0 + .5 : x0 + .5 + (fin - x0 - .5) * Math.min(1, prog * (e.ok ? 1 : 1.5));
    let yy; try { yy = altura(px === a ? px - 1e-4 : px); } catch { yy = lo; }
    let py = Y(yy);
    py = Math.max(Math.max(46, Math.min(88, h * .18)), Math.min(h - 24, py));
    if (hay && !e.ok && prog > .67) py += (prog - .67) / .33 * h * .5;
    if (sprite('ingrid', X(px), py, Math.max(42, Math.min(84, h * .17)))) return;
    const u = w / 64, k = Math.max(.5, Math.min(1, 14 / u / 1.2)) * .75, bx = X(px) / u, by = py / u;
    c.save(); c.translate(X(px), py); c.scale(k, k); c.translate(-bx * u, -by * u); ingrid(bx - 1.5, by - 10); c.restore();
  }
  function cuadro(ms) {
    if (!t0) t0 = ms; const t = (ms - t0) / 1000;
    if (escena) { if (escena.q) { escena.tm = QUIETO ? 0 : t; grafica(escena, t); } else historia(escena.img, QUIETO ? 0 : t); }
    if (!QUIETO) requestAnimationFrame(cuadro);
  }
  function mostrar(e, texto) { escena = e; t0 = 0; dedo = null; leido = ''; cv.setAttribute('aria-label', texto); if (QUIETO) cuadro(1); }
  new ResizeObserver(() => { medir(); if (QUIETO) cuadro(1); }).observe(cv);
  cv.addEventListener('pointermove', ev => { if (!escena || !escena.q) return; dedo = ev.clientX - cv.getBoundingClientRect().left; if (QUIETO) cuadro(9999); });
  cv.addEventListener('pointerdown', ev => { if (escena && escena.q) dedo = ev.clientX - cv.getBoundingClientRect().left; });
  medir(); if (!QUIETO) requestAnimationFrame(cuadro);
  return { mostrar, alLeer: f => { aviso = f; } };
})();
