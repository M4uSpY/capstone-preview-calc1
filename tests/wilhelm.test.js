const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mezclar } = require('../js/niveles.js');
const { HISTORIA1 } = require('../js/historia1.js');
test('la historia de Wilhelm son 11 pantallas: 8 antes, 1 antes del jefe y 2 al final', () => {
  assert.deepEqual(Object.entries(HISTORIA1).map(([k, v]) => [k, v.length]), [['inicio', 8], ['antesJefe', 1], ['final', 2]]);
  for (const p of Object.values(HISTORIA1).flat()) { assert.match(p.img, /^[a-z0-9_]+$/); assert.ok(p.txt.length > 0 && p.txt.length <= 170); }
});
test('mezclar devuelve todas las opciones, sin repetir', () => {
  for (let k = 0; k < 50; k++) assert.deepEqual([...mezclar(4)].sort(), [0, 1, 2, 3]);
});
test('la opción correcta no queda siempre de primera', () => {
  const lugares = new Set(); for (let k = 0; k < 200; k++) lugares.add(mezclar(4).indexOf(0));
  assert.equal(lugares.size, 4);
});
