// Capítulo de Ingrid: une el recorrido, los textos y el dibujo con los botones.
(() => {
  const $ = id => document.getElementById(id), R = Recorrido;
  const QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NOMBRE = { escombros: 'Escombros · Antiderivadas', ruinas: 'Ruinas · Área bajo la curva', camino: 'Camino · Área con signo', criatura: 'La criatura · Sustitución' };
  const num = v => String(v).replace('-', '−').replace('.', ',');
  let s = R.nuevo(), reloj = null, completo = true;

  const enunciado = q => q.tipo !== 'area' ? '¿Qué función, al derivarla, da la curva del puente?'
    : q.parte === 'camino' ? `¿Cuánto vale la integral de ${num(q.a)} a ${num(q.b)}? Bajo el eje, el área cuenta negativa.`
    : `¿Cuánto vale el área bajo el puente, de x = ${q.a} a x = ${q.b}?`;
  const dentro = f => /[+−]/.test(f) && !/^[0-9x²³⁴]*\(.*\)[²³⁴]$/.test(f) ? `(${f})` : f;
  const formula = q => Mate.mat(q.tipo === 'area' ? `∫[${num(q.a)};${num(q.b)}] ${dentro(q.f)} dx =` : `∫ ${dentro(q.f)} dx =`) + ' ?';
  const opcion = (q, v) => q.tipo === 'area' ? num(v) : `F(x) = ${v} + C`;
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
      $('pista').hidden = true; // ya respondió bien: deja espacio a la explicación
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
