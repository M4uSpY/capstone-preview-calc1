(() => {
  const VOL = 0.8; // volumen general de los efectos (0 a 1)
  const $ = (id) => document.getElementById(id);

  /* ---------- Generador de sonidos ---------- */
  let ctx;
  const audio = () => {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  };

  function nota(tipo, f0, f1, inicio, dur, vol) {
    const c = audio(),
      t = c.currentTime + inicio;
    const g = c.createGain(),
      o = c.createOscillator();
    o.type = tipo;
    o.frequency.setValueAtTime(f0, t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol * VOL, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  function ruido(inicio, dur, vol, f0, f1) {
    const c = audio(),
      t = c.currentTime + inicio;
    const n = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, n, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource();
    s.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(vol * VOL, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f);
    f.connect(g);
    g.connect(c.destination);
    s.start(t);
  }

  const seguro =
    (fn) =>
    (...a) => {
      try {
        fn(...a);
      } catch {}
    };
  let tMalo = 0;

  const sfx = {
    // Golpe al enemigo: impacto seco
    golpe: seguro(() => {
      ruido(0, 0.12, 0.5, 3000, 300);
      nota("square", 220, 60, 0, 0.14, 0.35);
    }),
    // Respuesta correcta: arpegio ascendente
    acierto: seguro(() =>
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
        nota("square", f, 0, i * 0.07, 0.12, 0.2),
      ),
    ),
    // Respuesta incorrecta o daño (evita sonar dos veces seguidas)
    malo: seguro(() => {
      if (performance.now() - tMalo < 400) return;
      tMalo = performance.now();
      nota("sawtooth", 260, 110, 0, 0.3, 0.25);
      ruido(0, 0.1, 0.2, 1500, 300);
    }),
    // Muerte: notas que bajan y un golpe grave
    muerte: seguro(() => {
      [392, 370, 349, 294].forEach((f, i) =>
        nota("triangle", f, f * 0.97, i * 0.28, 0.4, 0.35),
      );
      nota("sawtooth", 150, 40, 1.1, 0.8, 0.25);
    }),
    // Estrella ganada: campanita
    estrella: seguro(() => {
      nota("sine", 1318.5, 0, 0, 0.12, 0.3);
      nota("sine", 1760, 0, 0.09, 0.25, 0.3);
    }),
    // Fanfarria de victoria
    victoria: seguro(() => {
      [
        [523.25, 0, 0.15],
        [659.25, 0.13, 0.15],
        [783.99, 0.26, 0.15],
        [659.25, 0.42, 0.15],
        [1046.5, 0.6, 0.7],
      ].forEach(([f, t, d]) => nota("square", f, 0, t, d, 0.22));
    }),
    // Enemigo derrotado: explosión y luego fanfarria
    jefeDerrotado: seguro(() => {
      ruido(0, 0.9, 0.6, 4000, 100);
      nota("sine", 200, 30, 0, 0.8, 0.5);
      setTimeout(sfx.victoria, 700);
    }),
  };
  sfx.error = sfx.malo;
  window.sfx = sfx; // para llamarlos desde juego.js o ingrid.js

  /* ---------- Detección automática ---------- */
  const esJefe = () =>
    /jefe|polinomio|deriv/i.test(
      ($("zone") || $("zona") || {}).textContent || "",
    );

  // Acierto / error en las opciones
  const opts = $("opts");
  if (opts) {
    const vistos = new WeakSet();
    let timer;
    const evaluar = () => {
      const malas = [...opts.querySelectorAll(".wrong")].filter(
        (e) => !vistos.has(e),
      );
      const buenas = [...opts.querySelectorAll(".right")].filter(
        (e) => !vistos.has(e),
      );
      [...malas, ...buenas].forEach((e) => vistos.add(e));
      if (malas.length) return sfx.error();
      if (buenas.length && !opts.querySelector(".wrong")) {
        if (esJefe()) {
          sfx.golpe();
          setTimeout(sfx.acierto, 150);
        } else sfx.acierto();
      }
    };
    new MutationObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(evaluar, 30);
    }).observe(opts, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["class"],
    });
  }

  // Vidas: perder una vida o morir
  const hearts = $("hearts") || $("vidas");
  const cuentaVidas = () =>
    ((hearts && hearts.textContent.match(/[♥❤]/g)) || []).length;
  if (hearts) {
    let prev = cuentaVidas();
    new MutationObserver(() => {
      const n = cuentaVidas();
      if (n < prev) (n === 0 ? sfx.muerte : sfx.malo)();
      prev = n;
    }).observe(hearts, {
      childList: true,
      characterData: true,
      subtree: true,
      attributes: true,
    });
  }

  // Estrellas: suena cuando el número sube
  const stars = $("stars") || $("estrellas");
  if (stars) {
    const num = () => parseInt((stars.textContent.match(/\d+/) || [0])[0], 10);
    let prev = num();
    new MutationObserver(() => {
      const n = num();
      if (n > prev) sfx.estrella();
      prev = n;
    }).observe(stars, { childList: true, characterData: true, subtree: true });
  }

  // Pantalla final de Wilhelm: si aún tienes vidas, ganaste
  const fin = $("endOv");
  if (fin) {
    new MutationObserver(() => {
      if (!fin.hidden)
        setTimeout(() => {
          if (cuentaVidas() > 0) sfx.jefeDerrotado();
        }, 250);
    }).observe(fin, { attributes: true, attributeFilter: ["hidden"] });
  }
})();
