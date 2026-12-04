// Capítulo de Ingrid: LÓGICA del recorrido (orden, vidas, estrellas). No toca la pantalla.
(function (raiz) {
  const nodo = typeof module !== 'undefined';
  const { CAP2: Q, esCorrecta: bien } = nodo ? require('./capitulo2.js') : { CAP2, esCorrecta };
  const H = nodo ? require('./historia2.js').HISTORIA2 : HISTORIA2;
  const PASOS = [];
  const historia = k => H[k].forEach(p => PASOS.push({ tipo: 'historia', img: p.img, txt: p.txt }));
  const preguntas = parte => {
    let golpes = 0;
    Q.forEach((q, n) => { if (q.parte === parte) PASOS.push({ tipo: 'pregunta', n, q, golpes: parte === 'criatura' ? golpes++ : 0 }); });
  };
  historia('inicio'); preguntas('escombros'); historia('trasEscombros'); preguntas('ruinas'); historia('trasRuinas');
  preguntas('camino'); historia('antesCriatura'); preguntas('criatura'); historia('final');
  PASOS.push({ tipo: 'fin' });

  const limpiar = s => { s.usadas = []; s.resuelta = false; return s; };
  const nuevo = () => limpiar({ i: 0, vidas: 3, estrellas: 0, ganadas: {} });
  const contar = s => { s.estrellas = Object.keys(s.ganadas).length; };
  const actual = s => s.vidas <= 0 ? { tipo: 'perdido' } : PASOS[s.i];
  function avanzar(s) {
    const p = actual(s);
    if (p.tipo === 'historia' || (p.tipo === 'pregunta' && s.resuelta)) { s.i++; limpiar(s); }
  }
  function responder(s, i) {
    const p = actual(s);
    if (p.tipo !== 'pregunta' || s.resuelta || s.usadas.includes(i) || !p.q.opts[i]) return null;
    if (bien(p.q, i)) {
      s.resuelta = true;
      if (!s.usadas.length) { s.ganadas[p.n] = true; contar(s); }
      return { ok: true, texto: p.q.ok };
    }
    s.usadas.push(i); s.vidas--;
    return { ok: false, texto: p.q.opts[i].por };
  }
  function saltarHistoria(s) { while (actual(s).tipo === 'historia') avanzar(s); }
  function reintentar(s) {
    if (s.vidas > 0) return;
    while (s.i > 0 && PASOS[s.i - 1].tipo === 'pregunta') s.i--;
    for (let j = s.i; PASOS[j].tipo === 'pregunta'; j++) delete s.ganadas[PASOS[j].n];
    s.vidas = 3; contar(s); limpiar(s);
  }
  const api = { nuevo, actual, avanzar, responder, saltarHistoria, reintentar };
  if (nodo) module.exports = api; else raiz.Recorrido = api;
})(typeof window !== 'undefined' ? window : globalThis);
