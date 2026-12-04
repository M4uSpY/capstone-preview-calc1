const { test } = require('node:test');
const assert = require('node:assert/strict');
const { HISTORIA2 } = require('../js/historia2.js');
test('15 pantallas repartidas en 5 momentos', () => {
  assert.deepEqual(Object.entries(HISTORIA2).map(([k, v]) => [k, v.length]),
    [['inicio', 6], ['trasEscombros', 2], ['trasRuinas', 2], ['antesCriatura', 2], ['final', 3]]);
});
test('cada pantalla tiene dibujo y un texto que cabe en celular (máximo 170 letras)', () => {
  for (const p of Object.values(HISTORIA2).flat()) {
    assert.match(p.img, /^[a-z_]+$/);
    assert.ok(p.txt.length > 0 && p.txt.length <= 170, `${p.txt.length}: ${p.txt}`);
  }
});
