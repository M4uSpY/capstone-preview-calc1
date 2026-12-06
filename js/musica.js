const audio = document.getElementById("musica");
const btn = document.getElementById("btnMusica");
const VOLUMEN = parseFloat(audio?.dataset.volumen) || 0.95; // el máximo posible es 1
const CLAVE_T = "musicaT_" + (audio?.dataset.clave || "inicio"); // cada página recuerda su propia posición

/* ---------- Almacenamiento seguro ---------- */
const leer = (k) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const guardar = (k, v) => {
  try {
    localStorage.setItem(k, v);
  } catch {}
};

/* ---------- Efectos de sonido (sin archivos) ---------- */
let ctx;
function tono(tipo, notas, dur, vol) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    const t = ctx.currentTime;
    const g = ctx.createGain();
    g.connect(ctx.destination);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.setValueAtTime(vol, t + dur * 0.2);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const o = ctx.createOscillator();
    o.type = tipo;
    notas.forEach(([f, dt]) => o.frequency.setValueAtTime(f, t + dt));
    o.connect(g);
    o.start(t);
    o.stop(t + dur + 0.05);
  } catch {}
}
// Moneda estilo Mario: Si5 → Mi6
const sonidoMoneda = () =>
  tono(
    "square",
    [
      [987.77, 0],
      [1318.51, 0.09],
    ],
    0.45,
    0.05,
  );
// Error: dos notas graves que bajan
const sonidoError = () =>
  tono(
    "sawtooth",
    [
      [220, 0],
      [150, 0.12],
    ],
    0.35,
    0.22,
  );
window.sonidoMoneda = sonidoMoneda; // para usarlos desde juego.js
window.sonidoError = sonidoError;

document.addEventListener("click", (e) => {
  const el = e.target.closest("button, .btn, .capitulo, .opt");
  if (!el || el.disabled || el.matches(".opt")) return;
  sonidoMoneda();

  // Los enlaces (Jugar, Inicio): esperamos un momento para que se oiga la moneda
  if (
    el.matches("a[href]") &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.shiftKey &&
    e.button === 0
  ) {
    e.preventDefault();
    setTimeout(() => {
      location.href = el.href;
    }, 280);
  }
});

/* ---------- Música de fondo ---------- */
if (audio && btn) {
  audio.volume = Math.min(1, VOLUMEN);
  const quiere = () => leer("musica") !== "off"; // por defecto, encendida

  function actualizar() {
    const sonando = !audio.paused;
    btn.textContent = sonando
      ? "🔊 Música"
      : quiere()
        ? "🔇 Activar música"
        : "🔇 Música";
    btn.setAttribute("aria-pressed", sonando);
  }

  // Retoma donde se quedó esta canción
  const t0 = parseFloat(leer(CLAVE_T));
  if (t0 > 0)
    audio.addEventListener(
      "loadedmetadata",
      () => {
        try {
          audio.currentTime = t0 % audio.duration;
        } catch {}
      },
      { once: true },
    );
  const guardarTiempo = () => guardar(CLAVE_T, audio.currentTime);
  audio.addEventListener("timeupdate", () => {
    if (Math.floor(audio.currentTime) % 2 === 0) guardarTiempo();
  });
  addEventListener("pagehide", guardarTiempo);

  // Botón de encender/apagar
  btn.addEventListener("click", () => {
    if (audio.paused) {
      audio.play().catch(() => {});
      guardar("musica", "on");
    } else {
      audio.pause();
      guardar("musica", "off");
    }
  });
  audio.addEventListener("play", actualizar);
  audio.addEventListener("pause", actualizar);

  // Intento de autoplay; si el navegador lo bloquea, arranca con el primer gesto
  const gestos = ["pointerdown", "pointerup", "keydown", "touchend", "click"];
  function alPrimerGesto(e) {
    if (btn.contains(e.target)) return; // el botón maneja lo suyo
    if (!quiere()) return quitar();
    audio
      .play()
      .then(quitar)
      .catch(() => {});
  }
  function quitar() {
    gestos.forEach((g) => removeEventListener(g, alPrimerGesto, true));
  }

  if (quiere()) {
    audio
      .play()
      .catch(() =>
        gestos.forEach((g) => addEventListener(g, alPrimerGesto, true)),
      );
  }
  actualizar();
}
