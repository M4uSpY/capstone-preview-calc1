// Inicio: al elegir un capítulo cambian el color, el texto y el botón Jugar.
(() => {
  const CAPS = {
    wilhelm: { t: 'Wilhelm: sangre por venganza', p: 'Wilhelm lo perdió todo. Salta siguiendo funciones, vence al jefe con derivadas y rescata a la princesa.', url: 'wilhelm.html' },
    ingrid: { t: 'Ingrid: sangre por reencuentro', p: 'Ingrid busca a Wilhelm entre las ruinas. Usa límites, continuidad y derivadas para unir lo que está roto.', url: 'ingrid.html' }
  };
  const $ = id => document.getElementById(id), botones = [...document.querySelectorAll('.capitulo')];
  function elegir(k) {
    document.body.dataset.cap = k; $('capT').textContent = CAPS[k].t; $('capP').textContent = CAPS[k].p; $('jugar').href = CAPS[k].url;
    botones.forEach(b => b.setAttribute('aria-pressed', b.dataset.cap === k));
  }
  botones.forEach(b => { b.onclick = () => elegir(b.dataset.cap); });
  elegir(location.hash === '#ingrid' ? 'ingrid' : 'wilhelm');
})();
