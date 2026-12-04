// Capítulo de Ingrid: une el recorrido, los textos y el dibujo con los botones.
(() => {
  const $ = id => document.getElementById(id), R = Recorrido;
  const QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NOMBRE = { escombros: 'Escombros · Límites', ruinas: 'Ruinas · Continuidad', camino: 'Camino · Derivadas', criatura: 'La criatura' };
  const num = v => String(v).replace('-', '−').replace('.', ',');
  let s = R.nuevo(), reloj = null, completo = true;

  const enunciado = q => q.tipo === 'limite' ? `¿A qué valor se acerca f(x) cuando x se acerca a ${q.a}?`
    : q.tipo === 'continuidad' ? '¿Qué valor de k une los dos tramos del puente?'
    : `¿Cuál es la pendiente del camino en x = ${q.a}?`;
  const formula = q => q.tipo === 'limite' ? Mate.mat(`lim[x→${q.a}] ${q.f}`) : q.tipo === 'continuidad' ? Mate.tramos(q.izq, q.der, q.a) : Mate.mat(`f(x) = ${q.f} , f′(${q.a}) =`) + ' ?';
  const opcion = (q, v) => q.tipo === 'continuidad' ? `k = ${num(v)}` : num(v);
  function hud() {
    $('vidas').textContent = '♥'.repeat(s.vidas) + '♡'.repeat(3 - s.vidas); $('vidas').setAttribute('aria-label', `${s.vidas} de 3 vidas`);
    $('estrellas').textContent = `★ ${s.estrellas}/10`;
  }
  function escribir(txt) {
    clearInterval(reloj); $('relatoVoz').textContent = txt;
    if (QUIETO) { $('relato').textContent = txt; completo = true; return; }
    let n = 0; completo = false; $('relato').textContent = '';
    reloj = setInterval(() => { $('relato').textContent = txt.slice(0, ++n); if (n >= txt.length) { clearInterval(reloj); completo = true; } }, 28);
  }
  function terminarTexto() { clearInterval(reloj); $('relato').textContent = $('relatoVoz').textContent; completo = true; }
  function pintar() {
    const p = R.actual(s); hud();
    const esHistoria = p.tipo !== 'pregunta';
    $('historia').hidden = !esHistoria; $('pregunta').hidden = esHistoria; $('fb').textContent = ''; $('fb').className = 'fb';
    $('pista').hidden = true; $('pistaBtn').hidden = esHistoria; $('saltar').hidden = p.tipo !== 'historia'; $('seguir').hidden = !esHistoria;
    $('seguir').textContent = p.tipo === 'perdido' ? 'Reintentar' : p.tipo === 'fin' ? 'Volver al inicio' : 'Continuar';
    if (p.tipo === 'pregunta') {
      clearInterval(reloj); completo = true; $('zona').textContent = NOMBRE[p.q.parte]; $('q').textContent = enunciado(p.q); $('formula').innerHTML = formula(p.q); $('pregunta').dataset.n = p.n; $('lectura').textContent = 'Pasa el dedo o el mouse por la gráfica para leer sus puntos.';
      $('opts').innerHTML = p.q.opts.map((o, i) => `<button class="opt" data-i="${i}"><kbd>${i + 1}</kbd><span>${Mate.mat(opcion(p.q, o.v))}</span></button>`).join('');
      Dibujo.mostrar({ q: p.q, golpes: p.golpes }, 'Gráfica de la pregunta. ' + enunciado(p.q));
      $('opts').firstElementChild.focus({ preventScroll: true });
      return;
    }
    const txt = p.tipo === 'fin' ? `Continuará. Conseguiste ${s.estrellas} de 10 estrellas, una por cada respuesta correcta al primer intento.`
      : p.tipo === 'perdido' ? 'Ingrid se quedó sin fuerzas. Vuelve a intentarlo desde el inicio de esta parte.' : p.txt;
    $('zona').textContent = p.tipo === 'perdido' ? 'Sin vidas' : p.tipo === 'fin' ? 'Fin del capítulo' : 'Historia';
    Dibujo.mostrar({ img: p.img || (p.tipo === 'fin' ? 'camino' : 'escombros') }, txt); escribir(txt);
    $('seguir').focus({ preventScroll: true });
  }
  function elegir(i) {
    const p = R.actual(s), r = R.responder(s, i);
    if (!r) return;
    const b = $('opts').children[i]; hud();
    b.classList.add(r.ok ? 'right' : 'wrong'); b.disabled = true;
    $('fb').className = 'fb ' + (r.ok ? 'good' : 'bad'); $('fb').innerHTML = (r.ok ? '¡Bien! ' : 'Todavía no. ') + Mate.conMate(r.texto);
    Dibujo.mostrar({ q: p.q, valor: p.q.opts[i].v, ok: r.ok, golpes: p.golpes + (r.ok && p.q.parte === 'criatura' ? 1 : 0) }, 'Gráfica con tu respuesta. ' + r.texto.replace(/[${}]/g, ''));
    if (r.ok || s.vidas <= 0) {
      [...$('opts').children].forEach(o => { o.disabled = true; });
      $('seguir').hidden = false; $('seguir').textContent = 'Continuar'; $('seguir').focus({ preventScroll: true });
    } else [...$('opts').children].find(o => !o.disabled).focus({ preventScroll: true });
  }
  let caido = false; // deja leer la última explicación antes de mostrar la derrota
  $('opts').onclick = e => { const b = e.target.closest('.opt'); if (b && !b.disabled) elegir(+b.dataset.i); };
  $('seguir').onclick = () => {
    if (!completo) return terminarTexto();
    const p = R.actual(s);
    if (p.tipo === 'perdido') { if (!caido) { caido = true; return pintar(); } caido = false; R.reintentar(s); }
    else if (p.tipo === 'fin') { location.href = 'index.html#ingrid'; return; }
    else R.avanzar(s);
    pintar();
  };
  $('pistaBtn').onclick = () => { $('pista').innerHTML = 'Pista: ' + Mate.conMate(R.actual(s).q.pista); $('pista').hidden = false; };
  Dibujo.alLeer(t => { $('lectura').textContent = t; });
  $('saltar').onclick = () => { R.saltarHistoria(s); pintar(); };
  $('lienzo').onclick = () => { if (!$('seguir').hidden && R.actual(s).tipo === 'historia') $('seguir').click(); };
  addEventListener('keydown', e => { if (/^[1-4]$/.test(e.key) && !$('pregunta').hidden) { const b = $('opts').children[+e.key - 1]; if (b && !b.disabled) b.click(); } });
  pintar();
})();
