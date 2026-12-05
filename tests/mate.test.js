const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mat, conMate, tramos } = require('../js/mate.js');
const { CAP2 } = require('../js/capitulo2.js');
const { JUMPS, BOSS, PISTAS_SALTO, PISTAS_JEFE } = require('../js/niveles.js');
const pareja = h => { for (const e of ['math', 'mfrac', 'msup', 'mrow', 'msqrt', 'munder', 'msubsup']) assert.equal(h.split('<' + e).length, h.split('</' + e + '>').length, e + ' en ' + h); };
test('fracción, potencia y raíz', () => {
  assert.match(mat('(x² − 4)/(x − 2)'), /<mfrac><mrow><msup><mi>x<.mi><mn>2<.mn><.msup><mo>−<.mo><mn>4<.mn><.mrow><mrow>/);
  assert.match(mat('1.5√x'), /<mn>1,5<.mn><msqrt><mi>x<.mi><.msqrt>/);
  assert.match(mat('{(x − 2)(x + 2)}/{x − 2}'), /<mfrac>/);
  assert.match(mat('lim[x→2] f(x)'), /<munder><mi>lim<.mi>/);
});
test('integrales con y sin límites', () => {
  assert.match(mat('∫[−2;2] x³ dx'), /<msubsup><mo>∫<.mo><mrow><mo>−<.mo><mn>2<.mn><.mrow><mrow><mn>2<.mn><.mrow><.msubsup>/);
  assert.match(mat('∫ 3x² dx'), /^<math><mrow><mo>∫<.mo>/);
  pareja(mat('∫[0;2] 3x² dx'));
});
test('el menor que no rompe la página y lo desconocido se rechaza', () => {
  assert.match(mat('x < 2'), /&lt;/);
  assert.throws(() => mat('x @ 2')); assert.throws(() => mat('(x'));
});
test('conMate convierte solo lo que está entre $ y escapa el resto', () => {
  const h = conMate('a <b> $x²$ fin'); assert.match(h, /a &lt;b&gt; <math/); assert.match(h, /fin$/);
});
test('todas las fórmulas, pistas y explicaciones se pueden dibujar', () => {
  for (const q of CAP2) {
    pareja(mat('f(x) = ' + q.f)); if (q.tipo !== 'area') q.opts.forEach(o => pareja(mat('F(x) = ' + o.v + ' + C')));
    for (const t of [q.ok, q.pista, ...q.opts.map(o => o.por || '')]) pareja(conMate(t));
    assert.ok(q.pista.length > 20);
  }
  for (const t of [...JUMPS, ...BOSS].flatMap(j => j.opts.map(o => o[0]))) pareja(mat(t));
  BOSS.forEach(b => pareja(mat(b.p)));
  JUMPS.forEach(j => pareja(conMate(j.q)));
});
test('cada salto y cada golpe tiene pista', () => {
  assert.equal(PISTAS_SALTO.length, JUMPS.length); assert.equal(PISTAS_JEFE.length, BOSS.length);
  [...PISTAS_SALTO, ...PISTAS_JEFE].forEach(p => pareja(conMate(p)));
});
