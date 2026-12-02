// ARTE Y ANIMACIÓN con Phaser 3 (js/lib/phaser.min.js).
// Dibuja la cueva, anima a Valentín, al jefe y los efectos. La lógica (preguntas, vidas) está en js/juego.js,
// que llama a los métodos de `Vista`. Las imágenes vienen de js/arte.js (ARTE = {clave: dataURI});
// si falta alguna, se dibuja un sprite de respaldo para que el juego nunca se rompa.

/* ===== Escala: 1 unidad del mundo = 48 px de pantalla; cada pixel del arte = 2 px de pantalla ===== */
const U = 48, GW = W * U, GH = H * U, PX = 2;
const sx = x => x * U, sy = y => (H - y) * U;
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const BOSS_POS = { x: 21.2, y: 7 }, PRINCESS_POS = { x: 23, y: 7 };

const Vista = (() => {
  let sc, listo = false, alListo = [];
  const o = {}; // objetos de la escena

  class Cueva extends Phaser.Scene {
    constructor() { super('cueva'); }

    preload() {
      const arte = window.ARTE || {};
      for (const [k, v] of Object.entries(arte)) if (k !== 'portada') this.load.image(k, v);
    }

    create() {
      sc = this;
      respaldo(this);
      // Fondo
      if (this.textures.exists('fondo_cueva')) this.add.image(0, 0, 'fondo_cueva').setOrigin(0).setDisplaySize(GW, GH);
      else fondoDibujado(this);
      // Brillo de cristales de fondo
      for (const [x, s] of [[1.2, 1], [8.3, 1.3], [16.6, 1.1], [23, .9]]) {
        const c = this.add.image(sx(x), sy(WATER) + 4, 'cristal').setOrigin(.5, 1).setScale(PX * s);
        const g = this.add.image(c.x, c.y - c.displayHeight * .45, 'glow').setScale(3 * s).setTint(0x7fe7ff).setAlpha(.25).setBlendMode('ADD');
        if (!REDUCE) this.tweens.add({ targets: g, alpha: .5, duration: 1400 + x * 60, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      }
      estalactitas(this);
      plataformas(this);
      // Bola de pinchos con cadena
      const chain = this.add.graphics();
      for (let y = sy(STAL.bottom + .3); y < sy(BALL.y + .7); y += 8) chain.fillStyle(0x4a4f5c).fillRect(sx(BALL.x) - 2, y, 4, 5);
      o.ball = this.add.image(sx(BALL.x), sy(BALL.y), 'bola_pinchos');
      o.ball.setScale((BALL.r * 2.1 * U) / o.ball.height);
      // Agua (se redibuja cada cuadro)
      o.water = this.add.graphics().setDepth(5);
      // Estrellas
      o.stars = JUMPS.map((J, k) => {
        const p = PLAT[J.plat];
        const s = this.add.image(sx((p.x1 + p.x2) / 2), sy(p.top + 1.1), 'estrella').setScale(PX).setDepth(3);
        s.baseY = s.y; s.k = k; return s;
      });
      // Jefe
      o.boss = this.add.image(sx(BOSS_POS.x), sy(BOSS_POS.y), 'jefe').setOrigin(.5, 1).setDepth(4);
      o.boss.base = (2.2 * U) / o.boss.height; // alto del jefe: 2,2 unidades
      o.bossTxt = this.add.text(sx(20.4), sy(10.4), '', { fontFamily: 'JetBrains Mono, monospace', fontSize: '17px', fontStyle: '600', color: '#e9e3ff', stroke: '#1a1030', strokeThickness: 5 }).setOrigin(.5).setDepth(8);
      // Princesa y jaula
      o.princess = this.add.image(sx(PRINCESS_POS.x), sy(PRINCESS_POS.y), 'princesa').setOrigin(.5, 1).setDepth(4);
      o.princess.setScale((1.75 * U) / o.princess.height);
      o.cage = this.add.graphics().setDepth(6); jaula(o.cage);
      // Ejes, trayectoria y héroe
      o.axes = this.add.graphics().setDepth(6); o.axesTxt = [];
      o.path = this.add.graphics().setDepth(7);
      o.hero = this.add.image(0, 0, 'heroe_idle').setOrigin(.5, 1).setDepth(9);
      pose('idle');
      o.slash = this.add.graphics().setDepth(10).setBlendMode('ADD');
      // Partículas
      o.sparks = this.add.particles(0, 0, 'px', { lifespan: 600, speed: { min: 40, max: 160 }, scale: { start: 2, end: 0 }, tint: [0xffd166, 0xfff3c4], blendMode: 'ADD', emitting: false }).setDepth(11);
      o.splash = this.add.particles(0, 0, 'px', { lifespan: 700, speedY: { min: -260, max: -120 }, speedX: { min: -90, max: 90 }, gravityY: 600, scale: { start: 2.5, end: .5 }, tint: [0x7fe7ff, 0x2f8fd0, 0xffffff], emitting: false }).setDepth(11);
      o.dust = this.add.particles(0, 0, 'px', { lifespan: 450, speedX: { min: -70, max: 70 }, speedY: { min: -50, max: -10 }, scale: { start: 2.5, end: 0 }, tint: 0xcbb89a, alpha: { start: .8, end: 0 }, emitting: false }).setDepth(11);
      o.goo = this.add.particles(0, 0, 'px', { lifespan: 900, speed: { min: 60, max: 240 }, gravityY: 300, scale: { start: 3, end: 0 }, tint: [0x8b5cf6, 0xc4b5fd, 0x5b2bd6], emitting: false }).setDepth(11);
      o.hearts = this.add.particles(0, 0, 'corazon', { lifespan: 1600, speedY: { min: -90, max: -40 }, speedX: { min: -30, max: 30 }, scale: { start: PX, end: PX * .6 }, alpha: { start: 1, end: 0 }, emitting: false }).setDepth(11);
      if (!REDUCE) this.add.particles(0, 0, 'px', {
        x: { min: 0, max: GW }, y: { min: GH * .25, max: GH * .85 }, lifespan: 5000, frequency: 260,
        speedX: { min: -12, max: 12 }, speedY: { min: -18, max: -4 }, scale: { min: 1, max: 2 },
        alpha: { start: .9, end: 0 }, tint: [0x7fe7ff, 0xffd166, 0xb48cff], blendMode: 'ADD'
      }).setDepth(2);
      o.tm = 0;
      listo = true; alListo.forEach(f => f()); alListo = [];
    }

    update(_, dt) {
      o.tm += REDUCE ? 0 : dt / 1000; const tm = o.tm;
      // Agua con olas pixeladas
      const g = o.water.clear();
      for (let x = 0; x < GW; x += 6) {
        const h = Math.round((WATER + .08 * Math.sin(x / U * 2 + tm * 2)) * U / 3) * 3;
        g.fillStyle(0x1e6fa8).fillRect(x, GH - h, 6, h);
        g.fillStyle(0x7fe7ff, .55).fillRect(x, GH - h, 6, 3);
        g.fillStyle(0x0f4a7a).fillRect(x, GH - h + 18 + (x / 6 % 5 === 0 ? 3 : 0), 6, h);
      }
      if (!o.ball.spin) o.ball.rotation = tm * .6;
      for (const s of o.stars) if (s.visible && !s.flying) { s.y = s.baseY + Math.sin(tm * 2 + s.k) * 4; s.setScale(PX * (1 + .08 * Math.sin(tm * 3 + s.k))); }
      if (o.boss.visible && !o.boss.hit) {
        const b = o.boss.base * o.boss.hp;
        o.boss.setScale(b * (1 + .04 * Math.sin(tm * 2.4)), b * (1 - .04 * Math.sin(tm * 2.4)));
      }
      if (o.idle) o.hero.y = sy(o.idle.y) + (Math.sin(tm * 3) > .6 ? -2 : 0);
    }
  }

  /* ===== Texturas de respaldo (si falta un PNG en js/arte.js) ===== */
  function tex(s, key, w, h, draw) {
    if (s.textures.exists(key)) return;
    const g = s.make.graphics({ add: false }); draw(g); g.generateTexture(key, w, h); g.destroy();
  }
  function respaldo(s) {
    tex(s, 'px', 2, 2, g => g.fillStyle(0xffffff).fillRect(0, 0, 2, 2));
    tex(s, 'glow', 32, 32, g => { for (let r = 16; r > 0; r -= 2) g.fillStyle(0xffffff, .06).fillCircle(16, 16, r); });
    tex(s, 'corazon', 7, 6, g => { g.fillStyle(0xff6b8a); g.fillRect(1, 0, 2, 1).fillRect(4, 0, 2, 1).fillRect(0, 1, 7, 2).fillRect(1, 3, 5, 1).fillRect(2, 4, 3, 1).fillRect(3, 5, 1, 1); });
    tex(s, 'heroe_idle', 18, 36, g => heroe(g, 0));
    tex(s, 'heroe_salto', 18, 36, g => heroe(g, 1));
    tex(s, 'heroe_ataque', 30, 36, g => heroe(g, 2));
    tex(s, 'jefe', 60, 64, g => {
      g.fillStyle(0x2a1050).fillEllipse(30, 40, 60, 48); g.fillStyle(0x8b5cf6).fillEllipse(30, 40, 56, 44);
      g.fillStyle(0xa98bff).fillEllipse(22, 32, 20, 12);
      g.fillStyle(0xc4b5fd).fillTriangle(12, 22, 16, 4, 22, 20).fillTriangle(38, 20, 44, 4, 48, 22);
      g.fillStyle(0xffffff).fillRect(14, 34, 9, 8).fillRect(32, 34, 9, 8); g.fillStyle(0x1a1030).fillRect(14, 37, 4, 5).fillRect(32, 37, 4, 5);
      g.fillStyle(0x1a1030).fillRect(20, 50, 16, 3); g.fillStyle(0xffffff).fillRect(22, 50, 2, 2).fillRect(31, 50, 2, 2);
    });
    tex(s, 'princesa', 20, 40, g => {
      g.fillStyle(0x2a1a2a).fillRect(4, 8, 12, 16); g.fillStyle(0x3ecfb0).fillTriangle(10, 14, 0, 40, 20, 40); g.fillStyle(0x2a9c86).fillRect(2, 36, 16, 4);
      g.fillStyle(0xf2c7a5).fillRect(5, 6, 10, 9); g.fillStyle(0x1a1a1a).fillRect(6, 10, 2, 2);
      g.fillStyle(0xffd166).fillRect(5, 2, 10, 3).fillRect(5, 0, 2, 2).fillRect(9, 0, 2, 2).fillRect(13, 0, 2, 2);
    });
    tex(s, 'bola_pinchos', 40, 40, g => {
      g.fillStyle(0x3a3f4a); for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.fillTriangle(20 + Math.cos(a - .3) * 12, 20 + Math.sin(a - .3) * 12, 20 + Math.cos(a) * 20, 20 + Math.sin(a) * 20, 20 + Math.cos(a + .3) * 12, 20 + Math.sin(a + .3) * 12); }
      g.fillStyle(0x262a33).fillCircle(20, 20, 12); g.fillStyle(0x5a6070).fillRect(13, 13, 5, 3);
    });
    tex(s, 'estrella', 16, 16, g => {
      const pts = []; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 3.4 : 8; pts.push({ x: 8 + Math.cos(a) * r, y: 8.5 + Math.sin(a) * r }); }
      g.fillStyle(0xffd166).fillPoints(pts, true); g.fillStyle(0xfff3c4).fillRect(6, 6, 2, 2);
    });
    tex(s, 'cristal', 24, 40, g => {
      g.fillStyle(0x7fe7ff, .75).fillTriangle(4, 40, 10, 2, 16, 40); g.fillStyle(0x7fe7ff, .45).fillTriangle(12, 40, 19, 16, 24, 40);
      g.fillStyle(0xffffff, .6).fillRect(9, 10, 2, 14); g.fillStyle(0x2a3a52).fillRect(0, 36, 24, 4);
    });
    tex(s, 'tile_suelo', 24, 24, g => {
      g.fillStyle(0x6b4f37).fillRect(0, 0, 24, 24); g.fillStyle(0x5a4130); for (const [x, y] of [[3, 9], [14, 12], [8, 17], [19, 20], [1, 21]]) g.fillRect(x, y, 4, 2);
      g.fillStyle(0x5fbf6a).fillRect(0, 0, 24, 5); g.fillStyle(0x3f8f4a).fillRect(0, 5, 24, 1).fillRect(4, 6, 2, 1).fillRect(15, 6, 3, 1); g.fillStyle(0x9be69f).fillRect(0, 0, 24, 1);
    });
    tex(s, 'tile_roca', 24, 24, g => {
      g.fillStyle(0x5a4a3a).fillRect(0, 0, 24, 24); g.fillStyle(0x473a2d); for (const [x, y] of [[2, 3], [12, 7], [6, 14], [17, 18], [0, 20]]) g.fillRect(x, y, 5, 2);
      g.fillStyle(0x6e5c49).fillRect(9, 1, 3, 1).fillRect(19, 11, 3, 1);
    });
  }
  function heroe(g, pose) {
    const leg = pose === 1 ? 4 : 7;
    g.fillStyle(0x24324d).fillRect(5, 36 - leg, 3, leg).fillRect(10, 36 - leg, 3, leg);
    g.fillStyle(0x6b4f37).fillRect(4, 34, 4, 2).fillRect(10, 34, 4, 2);
    g.fillStyle(0x3a6ea5).fillRect(4, 18, 10, 12 + (pose === 1 ? -3 : 0));
    g.fillStyle(0xffd166).fillRect(3, 16, 12, 3).fillRect(0, 17, 4, 5);
    g.fillStyle(0xf2c7a5).fillRect(4, 6, 10, 10); g.fillStyle(0x1a1a1a).fillRect(10, 10, 2, 2);
    g.fillStyle(0x2b4f8a).fillRect(3, 3, 12, 4).fillRect(10, 6, 6, 2);
    if (pose === 2) { g.fillStyle(0x7fe7ff).fillRect(16, 6, 3, 18); g.fillStyle(0xffd166).fillRect(13, 22, 9, 2); g.fillStyle(0xffffff).fillRect(17, 7, 1, 14); }
  }
  function fondoDibujado(s) {
    const g = s.add.graphics();
    g.fillGradientStyle(0x163a63, 0x163a63, 0x0b1730, 0x0b1730, 1).fillRect(0, 0, GW, GH);
    const poly = (c, pts) => g.fillStyle(c).fillPoints(pts.map(([x, y]) => ({ x: sx(x), y: sy(y) })), true);
    poly(0x0d2242, [[0, 1], [2, 5], [4, 3.5], [7, 7], [9, 4], [12, 6.5], [15, 3.8], [18, 6], [21, 4], [24, 5.5], [24, 1]]);
    poly(0x0a1b36, [[0, 1], [1.5, 3], [3.5, 2], [6, 4.2], [8.5, 2.4], [11, 3.6], [14, 2.2], [17, 3.4], [20, 2], [24, 3], [24, 1]]);
  }
  function estalactitas(s) {
    const g = s.add.graphics().setDepth(3);
    g.fillStyle(0x8c7550).fillRect(sx(STAL.x1 - .2), 0, sx(STAL.x2 - STAL.x1 + .4), sy(H - .5));
    for (let x = STAL.x1; x < STAL.x2 - .1; x += .45) {
      const d = (Math.sin(x * 7) + 1) * .5, tip = sy(STAL.bottom + d * 1.2), x0 = sx(x), w = sx(.45);
      // triángulo escalonado (pixel art)
      for (let y = 0; y < tip; y += 4) {
        const k = 1 - y / tip, half = Math.max(2, Math.round(w / 2 * k / 2) * 2);
        g.fillStyle(0x5e4b31).fillRect(x0 + w / 2 - half - 2, y, half * 2 + 4, 4);
        g.fillStyle(0xb89a6a).fillRect(x0 + w / 2 - half, y, half * 2, 4);
        g.fillStyle(0xd9c08e).fillRect(x0 + w / 2 - half, y, 2, 4);
      }
    }
  }
  function plataformas(s) {
    for (const p of PLAT) {
      if (p.column) {
        s.add.tileSprite(sx(p.x1), sy(p.top), sx(p.x2 - p.x1), sy(WATER) - sy(p.top), 'tile_roca').setOrigin(0).setTileScale(PX / (s.textures.get('tile_roca').getSourceImage().width / 24));
        s.add.tileSprite(sx(p.x1) - 3, sy(p.top) - 3, sx(p.x2 - p.x1) + 6, 12, 'tile_suelo').setOrigin(0).setTileScale(PX / (s.textures.get('tile_suelo').getSourceImage().width / 24));
        continue;
      }
      const g = s.add.graphics(), x1 = sx(p.x1), x2 = sx(p.x2), t = sy(p.top), mid = (x1 + x2) / 2;
      const tip = sy(p.top - 1.15);
      for (let y = t + 20; y < tip; y += 4) {
        const k = (y - t - 20) / (tip - t - 20), l = x1 + (mid - x1) * k * k, r = x2 - (x2 - mid) * k * k;
        g.fillStyle(0x3a2a1c).fillRect(Math.round(l / 2) * 2 - 2, y, Math.round((r - l) / 2) * 2 + 4, 4);
        g.fillStyle(0x6b4f37).fillRect(Math.round(l / 2) * 2, y, Math.round((r - l) / 2) * 2, 4);
        g.fillStyle(0x4f3a28).fillRect(Math.round((mid + (r - mid) * .3) / 2) * 2, y, Math.round((r - mid) * .7 / 2) * 2, 4);
      }
      const ts = PX / (s.textures.get('tile_suelo').getSourceImage().width / 24);
      s.add.tileSprite(x1, t - 4, x2 - x1, 26, 'tile_suelo').setOrigin(0).setTileScale(ts);
    }
  }
  function jaula(g) {
    g.clear(); const x = sx(PRINCESS_POS.x), y = sy(PRINCESS_POS.y), w = 52, h = 96;
    g.fillStyle(0x5f6b7d).fillRect(x - w / 2, y - h, w, 6).fillRect(x - w / 2, y - 4, w, 4);
    for (let k = 0; k <= 5; k++) { g.fillStyle(0x8fa0b8).fillRect(x - w / 2 + k * (w - 4) / 5, y - h, 4, h); g.fillStyle(0xc9d6ea).fillRect(x - w / 2 + k * (w - 4) / 5, y - h, 2, h); }
    g.fillStyle(0xffd166).fillRect(x - 5, y - h / 2, 10, 10);
  }

  new Phaser.Game({
    type: Phaser.AUTO, parent: 'game', width: GW, height: GH, backgroundColor: '#0a1426',
    pixelArt: true, roundPixels: true,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_HORIZONTALLY },
    scene: Cueva, banner: false
  });

  /* ===== API que usa js/juego.js ===== */
  // Cambia la pose de Valentín (idle, salto, ataque) manteniendo su altura en pantalla
  function pose(k) { o.hero.setTexture('heroe_' + k); o.hero.setScale((1.5 * U) / o.hero.height); }
  function heroeEn(x, y) { o.hero.setPosition(sx(x), sy(y)); o.idle = { x, y }; }
  function dibujarEjes(J) {
    o.axes.clear(); o.axesTxt.forEach(t => t.destroy()); o.axesTxt = [];
    if (!J) return;
    const ox = sx(J.from.x), oy = sy(J.from.y), g = o.axes;
    const dash = (x1, y1, x2, y2) => { const L = Math.hypot(x2 - x1, y2 - y1), n = Math.floor(L / 12); for (let i = 0; i < n; i += 1) { const a = i / n, b = (i + .5) / n; g.lineBetween(x1 + (x2 - x1) * a, y1 + (y2 - y1) * a, x1 + (x2 - x1) * b, y1 + (y2 - y1) * b); } };
    g.lineStyle(2, 0xffffff, .4);
    dash(sx(J.from.x - 1), oy, sx(J.from.x + J.meta[0] + 2), oy);
    dash(ox, sy(J.from.y - 2), ox, sy(Math.min(H, J.from.y + 4)));
    const lbl = (s, x, y, c) => o.axesTxt.push(sc.add.text(x, y, s, { fontFamily: 'JetBrains Mono, monospace', fontSize: '13px', fontStyle: '600', color: c, stroke: '#070d1a', strokeThickness: 4 }).setOrigin(.5).setDepth(6));
    for (let k = 1; k <= J.meta[0] + 1; k++) { g.lineBetween(sx(J.from.x + k), oy - 5, sx(J.from.x + k), oy + 5); lbl(String(k), sx(J.from.x + k), oy + 18, 'rgba(255,255,255,.7)'); }
    const mx = sx(J.from.x + J.meta[0]), my = sy(J.from.y + J.meta[1]);
    g.lineStyle(3, 0xffd166, 1).strokeCircle(mx, my, 12);
    lbl(`meta (${J.meta[0]}, ${J.meta[1]})`, mx, my - 26, '#ffd166');
  }

  return {
    alListo(f) { listo ? f() : alListo.push(f); },
    // Estado completo (al reiniciar o cambiar de pregunta)
    sync(S, mostrarEjes) {
      o.hero.setVisible(true).setAlpha(1).setAngle(0); pose('idle'); heroeEn(S.hero.x, S.hero.y);
      o.path.clear();
      o.stars.forEach(s => { s.flying = false; s.setVisible(!S.collected.includes(s.k)).setAlpha(s.k < S.step ? .3 : 1); s.y = s.baseY; s.x = sx((PLAT[JUMPS[s.k].plat].x1 + PLAT[JUMPS[s.k].plat].x2) / 2); });
      o.boss.hp = .6 + .4 * (S.bossHp / 4); o.boss.hit = false; o.boss.setVisible(S.phase !== 'done').setAlpha(1).clearTint();
      o.bossTxt.setText(S.phase === 'boss' && BOSS[S.boss] ? 'P(x) = ' + BOSS[S.boss].p : '');
      jaula(o.cage); o.cage.setVisible(true).setY(0).setAlpha(1);
      dibujarEjes(mostrarEjes && S.phase === 'jump' && !S.busy ? JUMPS[S.step] : null);
    },
    ejes(J) { dibujarEjes(J); },
    // Anima el salto por los puntos de la trayectoria (unidades del mundo)
    saltar(pts, fin, done) {
      dibujarEjes(null); o.idle = null; pose('salto');
      const sp = sc.add.particles(0, 0, 'px', { lifespan: 500, speed: 20, scale: { start: 1.5, end: 0 }, tint: 0xffd166, blendMode: 'ADD', frequency: 30, follow: o.hero, followOffset: { y: -20 } }).setDepth(8);
      if (REDUCE) { drawPath(pts.length); const q = pts[pts.length - 1]; o.hero.setPosition(sx(q.x), sy(q.y)); sp.destroy(); return efectoFin(fin, q, done); }
      let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
      const c = { t: 0 };
      sc.tweens.add({
        targets: c, t: 1, duration: Phaser.Math.Clamp(L * 140, 600, 1500), ease: 'Sine.inOut',
        onUpdate: () => {
          const k = Math.max(1, Math.round(c.t * (pts.length - 1))), q = pts[k], p = pts[k - 1];
          o.hero.setPosition(sx(q.x), sy(q.y)); o.hero.setAngle(Phaser.Math.Clamp(-Math.atan2(q.y - p.y, q.x - p.x) * 57 * .35, -25, 25));
          drawPath(k + 1);
        },
        onComplete: () => { sp.stop(); sc.time.delayedCall(600, () => sp.destroy()); o.hero.setAngle(0); efectoFin(fin, pts[pts.length - 1], done); }
      });
      function drawPath(n) {
        const g = o.path.clear(); g.lineStyle(6, 0x7a5a10, .6); g.beginPath(); g.moveTo(sx(pts[0].x), sy(pts[0].y));
        for (let i = 1; i < n; i++) g.lineTo(sx(pts[i].x), sy(pts[i].y)); g.strokePath();
        g.lineStyle(3, 0xffd166, 1); g.beginPath(); g.moveTo(sx(pts[0].x), sy(pts[0].y));
        for (let i = 1; i < n; i++) g.lineTo(sx(pts[i].x), sy(pts[i].y)); g.strokePath();
      }
    },
    // Recoge la estrella del salto k (vuela hacia el contador)
    estrella(k) {
      const s = o.stars[k]; if (!s || !s.visible) return;
      s.flying = true; o.sparks.explode(18, s.x, s.y);
      sc.tweens.add({ targets: s, x: GW - 60, y: 20, scale: PX * 1.6, duration: REDUCE ? 1 : 700, ease: 'Cubic.in', onComplete: () => s.setVisible(false) });
    },
    // Valentín recibe daño: vuelve a su plataforma parpadeando
    dano(S) {
      if (!REDUCE) sc.cameras.main.shake(220, .008);
      sc.cameras.main.flash(260, 255, 80, 80);
      sc.time.delayedCall(REDUCE ? 0 : 500, () => {
        o.path.clear(); pose('idle'); heroeEn(S.hero.x, S.hero.y); o.hero.setAngle(0).setAlpha(1);
        if (!REDUCE) sc.tweens.add({ targets: o.hero, alpha: .2, duration: 90, yoyo: true, repeat: 4, onComplete: () => o.hero.setAlpha(1) });
      });
    },
    // Ataque al jefe: correcto → tajo y el jefe se encoge; incorrecto → el jefe embiste
    atacar(ok, S, done) {
      const hx = o.hero.x, bx = sx(BOSS_POS.x);
      o.idle = null;
      if (ok) {
        pose('ataque');
        sc.tweens.add({
          targets: o.hero, x: bx - 70, duration: REDUCE ? 1 : 220, ease: 'Quad.out', onComplete: () => {
            const g = o.slash.clear(); g.lineStyle(10, 0x7fe7ff, 1); g.beginPath(); g.arc(bx - 20, o.boss.y - 60, 70, -1.2, 1.1); g.strokePath();
            g.lineStyle(4, 0xffffff, 1); g.beginPath(); g.arc(bx - 20, o.boss.y - 60, 70, -1.1, 1.0); g.strokePath();
            o.slash.setAlpha(1); sc.tweens.add({ targets: o.slash, alpha: 0, duration: 450 });
            o.boss.hit = true; o.boss.setTintFill(0xffffff); o.goo.explode(26, bx, o.boss.y - 50);
            if (!REDUCE) sc.cameras.main.shake(160, .006);
            const nuevo = .6 + .4 * (S.bossHp / 4);
            sc.time.delayedCall(140, () => { o.boss.clearTint(); });
            sc.tweens.add({ targets: o.boss, x: bx + 14, duration: 70, yoyo: true, repeat: 2, onComplete: () => { o.boss.x = bx; o.boss.hp = nuevo; o.boss.hit = false; } });
            sc.tweens.add({ targets: o.hero, x: hx, duration: REDUCE ? 1 : 300, delay: 250, ease: 'Quad.inOut', onComplete: () => { pose('idle'); heroeEn(S.hero.x, S.hero.y); done && done(); } });
          }
        });
      } else {
        sc.tweens.add({
          targets: o.boss, x: bx - 60, duration: REDUCE ? 1 : 160, yoyo: true, ease: 'Quad.in', onYoyo: () => {
            if (!REDUCE) sc.cameras.main.shake(220, .01); sc.cameras.main.flash(260, 255, 80, 80);
            sc.tweens.add({ targets: o.hero, x: hx - 30, duration: 120, yoyo: true, onComplete: () => { heroeEn(S.hero.x, S.hero.y); } });
          }, onComplete: () => { o.boss.x = bx; done && done(); }
        });
      }
    },
    // El jefe desaparece y se abre la jaula
    victoria(S) {
      o.bossTxt.setText(''); o.boss.hit = true;
      o.goo.explode(80, o.boss.x, o.boss.y - 40);
      sc.tweens.add({ targets: o.boss, alpha: 0, scaleY: 0, scaleX: o.boss.scaleX * 1.6, duration: REDUCE ? 1 : 600, ease: 'Back.in', onComplete: () => o.boss.setVisible(false) });
      sc.cameras.main.flash(500, 255, 209, 102);
      sc.time.delayedCall(REDUCE ? 0 : 500, () => {
        sc.tweens.add({ targets: o.cage, y: -140, alpha: 0, duration: REDUCE ? 1 : 900, ease: 'Cubic.in' });
        o.idle = null; pose('salto');
        sc.tweens.add({
          targets: o.hero, x: sx(S.hero.x), duration: REDUCE ? 1 : 800, ease: 'Sine.inOut',
          onUpdate: tw => { o.hero.y = sy(PRINCESS_POS.y) - Math.sin(tw.progress * Math.PI) * 60; },
          onComplete: () => {
            pose('idle'); heroeEn(S.hero.x, S.hero.y);
            if (!REDUCE) { o.hearts.explode(10, sx(22.1), sy(9)); sc.time.addEvent({ delay: 500, repeat: 3, callback: () => o.hearts.explode(4, sx(22.1), sy(9)) }); }
          }
        });
      });
    }
  };

  function efectoFin(fin, q, done) {
    const x = sx(q.x), y = sy(q.y);
    if (fin === 'land') {
      pose('idle'); o.dust.explode(14, x, y);
      if (!REDUCE) sc.tweens.add({ targets: o.hero, scaleY: o.hero.scaleY * .8, scaleX: o.hero.scaleX * 1.15, duration: 90, yoyo: true });
      o.idle = { x: q.x, y: q.y };
    } else if (fin === 'water') {
      o.splash.explode(30, x, sy(WATER)); sc.tweens.add({ targets: o.hero, y: y + 40, alpha: 0, duration: REDUCE ? 1 : 350 });
    } else if (fin === 'spikes' || fin === 'ceiling' || fin === 'wall') {
      o.sparks.explode(16, x, y - 30);
      if (!REDUCE) sc.tweens.add({ targets: o.hero, x: x - 30, y: y + 20, angle: -90, duration: 300, ease: 'Quad.out' });
    } else if (fin === 'top') {
      if (!REDUCE) sc.tweens.add({ targets: o.hero, y: y - 120, alpha: 0, duration: 300 });
    }
    sc.time.delayedCall(REDUCE ? 0 : 250, done);
  }

})();
