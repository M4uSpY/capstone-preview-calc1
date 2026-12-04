const { test } = require('node:test');
const assert = require('node:assert/strict');
const { CAP2, esCorrecta } = require('../js/capitulo2.js');
const { nuevo, actual, avanzar, responder, saltarHistoria, reintentar } = require('../js/recorrido2.js');
const buena = q => q.opts.findIndex((_, i) => esCorrecta(q, i));
const mala = (q, s) => q.opts.findIndex((_, i) => !esCorrecta(q, i) && !s.usadas.includes(i));
const hasta = n => { const s = nuevo(); while (!(actual(s).tipo === 'pregunta' && actual(s).n === n)) { const p = actual(s); if (p.tipo === 'pregunta') responder(s, buena(p.q)); avanzar(s); } return s; };

test('el recorrido son 15 pantallas y 10 preguntas en orden, y termina en fin', () => {
  const s = nuevo(), v = [];
  while (actual(s).tipo !== 'fin') { const p = actual(s); v.push(p.tipo === 'historia' ? 'h' : 'p'); if (p.tipo === 'pregunta') responder(s, buena(p.q)); avanzar(s); }
  assert.equal(v.join(''), 'hhhhhhpphhppphhpphhppphhh');
  assert.equal(s.vidas, 3); assert.equal(s.estrellas, 10);
});
test('sin acertar no se avanza', () => {
  const s = hasta(0); avanzar(s); assert.equal(actual(s).n, 0);
  responder(s, mala(CAP2[0], s)); avanzar(s); assert.equal(actual(s).n, 0);
});
test('fallar quita una vida, explica y no da estrella al acertar después', () => {
  const s = hasta(0), m = mala(CAP2[0], s), r = responder(s, m);
  assert.equal(r.ok, false); assert.equal(r.texto, CAP2[0].opts[m].por); assert.equal(s.vidas, 2);
  assert.equal(responder(s, buena(CAP2[0])).ok, true); assert.equal(s.estrellas, 0);
});
test('repetir una opción, o responder tras acertar, no cambia nada', () => {
  const s = hasta(0), m = mala(CAP2[0], s); responder(s, m);
  assert.equal(responder(s, m), null); assert.equal(s.vidas, 2);
  responder(s, buena(CAP2[0])); assert.equal(responder(s, mala(CAP2[0], s)), null); assert.equal(s.vidas, 2);
});
test('con 0 vidas se pierde y reintentar vuelve al inicio de esa parte, con 3 vidas', () => {
  const s = hasta(3), antes = s.estrellas; for (let i = 0; i < 3; i++) responder(s, mala(CAP2[3], s));
  assert.equal(actual(s).tipo, 'perdido'); assert.equal(responder(s, 0), null);
  reintentar(s); assert.equal(actual(s).n, 2); assert.equal(s.vidas, 3); assert.equal(s.estrellas, antes - 1);
});
test('saltar historia lleva a la siguiente pregunta o al fin', () => {
  const s = nuevo(); saltarHistoria(s); assert.equal(actual(s).n, 0);
  const f = hasta(9); responder(f, buena(CAP2[9])); avanzar(f); saltarHistoria(f); assert.equal(actual(f).tipo, 'fin');
});
test('los golpes a la criatura solo cuentan en la parte final', () => {
  const s = hasta(9); assert.equal(actual(s).golpes, 2); assert.equal(actual(hasta(6)).golpes, 0);
});
