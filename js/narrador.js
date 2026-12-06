(() => {
  if (!("speechSynthesis" in window)) {
    document.getElementById("btnNarrador")?.remove();
    return;
  }

  const $ = (id) => document.getElementById(id);
  // Funciona con la historia de Wilhelm (#cuento...) y con la de Ingrid (#relato...)
  const vozOculta = $("cuentoVoz") || $("relatoVoz");
  const textoVisible = $("cuentoTxt") || $("relato");
  const contenedor = $("cuento") || $("historia");
  const btn = $("btnNarrador");
  const musica = $("musica");
  if (!vozOculta && !textoVisible) return;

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
  const activo = () => leer("narrador") !== "off"; // por defecto, encendido

  /* ---------- Música más baja mientras habla ---------- */
  const base = () => Math.min(1, parseFloat(musica?.dataset.volumen) || 0.85);
  const bajarMusica = () => {
    if (musica) musica.volume = base() * 0.35;
  };
  const subirMusica = () => {
    if (musica) musica.volume = base();
  };

  /* ---------- Elegir la mejor voz en español ---------- */
  let voz = null;
  function elegirVoz() {
    const puntos = (v) =>
      (/natural|online/i.test(v.name) ? 4 : 0) +
      (/google/i.test(v.name) ? 2 : 0) +
      (/es-(mx|us|419)/i.test(v.lang) ? 1 : 0);
    voz =
      speechSynthesis
        .getVoices()
        .filter((v) => v.lang.toLowerCase().startsWith("es"))
        .sort((a, b) => puntos(b) - puntos(a))[0] || null;
  }
  elegirVoz();
  speechSynthesis.addEventListener("voiceschanged", elegirVoz);

  /* ---------- Hablar ---------- */
  let sesion = 0,
    timer,
    pendiente = null,
    ultimo = "";

  function hablar(texto) {
    const mi = ++sesion;
    speechSynthesis.cancel();
    // Se lee por frases: evita que Chrome corte las voces en textos largos
    const frases = (
      texto.replace(/\s+/g, " ").match(/[^.!?…]+[.!?…]*/g) || [texto]
    )
      .map((s) => s.trim())
      .filter((s) => /[\p{L}\p{N}]/u.test(s));
    frases.forEach((f, i) => {
      const u = new SpeechSynthesisUtterance(f);
      if (voz) {
        u.voice = voz;
        u.lang = voz.lang;
      } else u.lang = "es-ES";
      u.rate = 0.95; // velocidad (1 = normal)
      u.pitch = 0.9; // tono (menor = más grave)
      u.volume = 1;
      if (i === 0)
        u.onstart = () => {
          if (mi === sesion) bajarMusica();
        };
      u.onend = () => {
        if (mi === sesion && i === frases.length - 1) subirMusica();
      };
      u.onerror = (e) => {
        if (e.error === "not-allowed") pendiente = texto; // el navegador pide un clic primero
        if (mi === sesion && i === frases.length - 1) subirMusica();
      };
      speechSynthesis.speak(u);
    });
  }

  function parar() {
    sesion++;
    clearTimeout(timer);
    speechSynthesis.cancel();
    subirMusica();
  }

  const ocultoAhora = () => contenedor && contenedor.hidden;
  const textoActual = () =>
    vozOculta?.textContent.trim() || textoVisible?.textContent.trim() || "";

  function programar() {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!activo() || ocultoAhora()) return;
      const t = textoActual();
      if (!t || (t === ultimo && speechSynthesis.speaking)) return;
      ultimo = t;
      hablar(t);
    }, 250);
  }

  /* ---------- Detectar cambios de escena ---------- */
  const opciones = { childList: true, characterData: true, subtree: true };
  if (vozOculta) new MutationObserver(programar).observe(vozOculta, opciones);
  if (textoVisible && textoVisible !== vozOculta) {
    new MutationObserver(() => {
      if (!vozOculta || !vozOculta.textContent.trim()) programar();
    }).observe(textoVisible, opciones);
  }
  if (contenedor) {
    new MutationObserver(() => {
      ocultoAhora() ? parar() : programar();
    }).observe(contenedor, { attributes: true, attributeFilter: ["hidden"] });
  }

  // Si el navegador bloqueó la voz por falta de clic, empieza con el primer gesto
  ["pointerdown", "keydown", "touchend"].forEach((ev) =>
    addEventListener(
      ev,
      () => {
        if (pendiente && activo() && !ocultoAhora()) {
          const t = pendiente;
          pendiente = null;
          hablar(t);
        }
      },
      true,
    ),
  );

  addEventListener("pagehide", parar);

  /* ---------- Botón ---------- */
  function etiqueta() {
    if (!btn) return;
    btn.textContent = activo() ? "🎙️ Narrador" : "🔇 Narrador";
    btn.setAttribute("aria-pressed", activo());
  }
  btn?.addEventListener("click", () => {
    if (activo()) {
      guardar("narrador", "off");
      parar();
    } else {
      guardar("narrador", "on");
      programar();
    }
    etiqueta();
  });
  etiqueta();
  programar(); // por si la historia ya está en pantalla al cargar
})();
