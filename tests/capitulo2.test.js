// Pruebas del capítulo de Ingrid (integrales). Ejecutar:  node --test tests/*.test.js
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { CAP2, aFuncion, esCorrecta } = require('../js/capitulo2.js');

// Comprobación numérica independiente de esCorrecta(): otra fórmula y otros puntos
function trapecios(f, a, b, n = 20000) { let s = (f(a) + f(b)) / 2; const d = (b - a) / n; for (let i = 1; i < n; i++) s += f(a + i * d); return s * d; }
function cumple(q, v) {
  const f = aFuncion(q.f);
  if (q.tipo === 'area') return Math.abs(trapecios(f, q.a, q.b) - v) < 1e-3;
  const F = aFuncion(v), h = 1e-5;
  return [-1.3, -0.4, 0.25, 0.9, 1.4].every(x => { const d = (F(x + h) - F(x - h)) / (2 * h); return Math.abs(d - f(x)) <= 1e-3 * Math.max(1, Math.abs(f(x))); });
}

test('aFuncion interpreta la misma expresión que ve el jugador', () => {
  assert.equal(aFuncion('2x³ − 5x')(2), 6);
  assert.equal(aFuncion('−x²')(3), -9);
  assert.equal(aFuncion('x⁴/4')(2), 4);
  assert.equal(aFuncion('2x(x² + 1)³')(1), 16);
  assert.equal(aFuncion('(x² + 1)⁴/4')(1), 4);
  assert.equal(aFuncion('x²(x² + 1)³')(1), 8);
});
test('aFuncion rechaza texto que no es una expresión', () => {
  assert.throws(() => aFuncion('alert(1)'));
  assert.throws(() => aFuncion(''));
});
test('hay 10 preguntas de integrales: antiderivadas, áreas, áreas con signo y sustitución', () => {
  const tipos = z => CAP2.filter(q => q.parte === z).map(q => q.tipo);
  assert.equal(CAP2.length, 10);
  assert.deepEqual(tipos('escombros'), ['antiderivada', 'antiderivada']);
  assert.deepEqual(tipos('ruinas'), ['area', 'area', 'area']);
  assert.deepEqual(tipos('camino'), ['area', 'area']);
  assert.deepEqual(tipos('criatura'), ['sustitucion', 'sustitucion', 'sustitucion']);
});
test('en el camino la curva pasa bajo el eje: el área con signo importa', () => {
  for (const q of CAP2.filter(q => q.parte === 'camino')) {
    const f = aFuncion(q.f); let neg = false;
    for (let x = q.a; x <= q.b; x += .01) if (f(x) < -0.1) neg = true;
    assert.ok(neg, q.f);
  }
});
for (const [n, q] of (CAP2 || []).entries()) {
  test(`pregunta ${n + 1} (${q.tipo}): 4 opciones distintas y solo una correcta`, () => {
    assert.equal(new Set(q.opts.map(o => o.v)).size, 4);
    assert.equal(q.opts.filter(o => cumple(q, o.v)).length, 1);
  });
  test(`pregunta ${n + 1}: esCorrecta coincide y cada error se explica`, () => {
    q.opts.forEach((o, i) => {
      assert.equal(esCorrecta(q, i), cumple(q, o.v));
      if (!cumple(q, o.v)) assert.ok(o.por && o.por.length > 10);
    });
    assert.ok(q.ok.length > 10);
  });
}
test('esCorrecta es falsa para un índice que no existe', () => {
  assert.equal(esCorrecta(CAP2[0], 9), false);
  assert.equal(esCorrecta(CAP2[0], -1), false);
});
test('la correcta no está siempre en el mismo lugar', () => {
  assert.equal(new Set(CAP2.map(q => q.opts.findIndex((_, i) => esCorrecta(q, i)))).size, 4);
});
