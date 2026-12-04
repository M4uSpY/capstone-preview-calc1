// Pruebas del capítulo de Ingrid. Ejecutar:  node --test tests/*.test.js
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { CAP2, aFuncion, esCorrecta } = require('../js/capitulo2.js');

// Comprobación numérica independiente de esCorrecta()
const cerca = (a, b) => Math.abs(a - b) < 1e-3;
function cumple(q, v) {
  const h = 1e-5;
  if (q.tipo === 'limite') { const f = aFuncion(q.f); return cerca(f(q.a - h), v) && cerca(f(q.a + h), v); }
  if (q.tipo === 'continuidad') return cerca(aFuncion(q.izq)(q.a - 1e-7, v), aFuncion(q.der)(q.a, v));
  const f = aFuncion(q.f); return cerca((f(q.a + h) - f(q.a - h)) / (2 * h), v);
}

test('aFuncion interpreta la misma expresión que ve el jugador', () => {
  assert.equal(aFuncion('(x² − 4)/(x − 1)')(3), 2.5);
  assert.equal(aFuncion('2x³ − 5x')(2), 6);
  assert.equal(aFuncion('kx + 1')(3, 2), 7);
  assert.equal(aFuncion('−x²')(3), -9);
});
test('aFuncion rechaza texto que no es una expresión', () => {
  assert.throws(() => aFuncion('alert(1)'));
  assert.throws(() => aFuncion(''));
});
test('hay 10 preguntas: 2 límites, 3 continuidad, 2 derivadas y 3 del jefe, una por tema', () => {
  const tipos = z => CAP2.filter(q => q.parte === z).map(q => q.tipo);
  assert.equal(CAP2.length, 10);
  assert.deepEqual(tipos('escombros'), ['limite', 'limite']);
  assert.deepEqual(tipos('ruinas'), ['continuidad', 'continuidad', 'continuidad']);
  assert.deepEqual(tipos('camino'), ['derivada', 'derivada']);
  assert.deepEqual(tipos('criatura'), ['limite', 'continuidad', 'derivada']);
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
