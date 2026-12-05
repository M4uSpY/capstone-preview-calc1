// Fórmulas bien escritas: convierte "(x² − 4)/(x − 2)" en MathML, que el navegador dibuja sin librerías.
// { } agrupa sin mostrar paréntesis. conMate() convierte lo que esté entre $ $.
(function (raiz) {
  const SUP = { '²': '2', '³': '3', '⁴': '4', 'ⁿ': 'n' };
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  function cuerpo(t) {
    let i = 0;
    const blanco = () => { while (t[i] === ' ' || t[i] === String.fromCharCode(160)) i++; };
    function lista(cierre) {
      let h = '';
      for (blanco(); i < t.length && t[i] !== cierre; blanco()) h += termino();
      if (cierre) { if (t[i] !== cierre) throw new Error('Falta ' + cierre + ' en ' + t); i++; }
      return h;
    }
    function atomo() {
      const ch = t[i];
      if (ch === '(') { i++; const d = lista(')'); return { d, h: '<mrow><mo>(</mo>' + d + '<mo>)</mo></mrow>' }; }
      if (ch === '{') { i++; const d = lista('}'); return { d, h: '<mrow>' + d + '</mrow>' }; }
      if (ch === '√') { i++; blanco(); const a = atomo(); return { h: '<msqrt>' + (a.d || a.h) + '</msqrt>' }; }
      if (t.startsWith('∫[', i)) { i += 2; const de = lista(';'), a = lista(']'); return { op: true, h: '<msubsup><mo>∫</mo><mrow>' + de + '</mrow><mrow>' + a + '</mrow></msubsup>' }; }
      if (ch === '∫') { i++; return { op: true, h: '<mo>∫</mo>' }; }
      if (t.startsWith('lim[', i)) { i += 4; const d = lista(']'); return { h: '<munder><mi>lim</mi><mrow>' + d + '</mrow></munder>' }; }
      const n = /^[0-9]+([.,][0-9]+)?/.exec(t.slice(i));
      if (n) { i += n[0].length; return { h: '<mn>' + n[0].replace('.', ',') + '</mn>' }; }
      if (/[a-zA-Z]/.test(ch)) { i++; return { h: '<mi>' + ch + '</mi>' }; }
      if ('+−=<≥·→,;′≈÷✔'.includes(ch)) { i++; return { op: true, h: '<mo>' + esc(ch) + '</mo>' }; }
      throw new Error('No sé dibujar "' + ch + '" en ' + t);
    }
    function termino() {
      let a = atomo();
      if (a.op) return a.h;
      if (SUP[t[i]]) a = { h: '<msup>' + a.h + (SUP[t[i]] === 'n' ? '<mi>n</mi>' : '<mn>' + SUP[t[i]] + '</mn>') + '</msup>' }, i++;
      if (t[i] === '/') { i++; const b = atomo(), f = p => '<mrow>' + (p.d || p.h) + '</mrow>'; return '<mfrac>' + f(a) + f(b) + '</mfrac>'; }
      return a.h;
    }
    return lista();
  }
  const mat = t => '<math><mrow>' + cuerpo(t) + '</mrow></math>';
  const conMate = t => t.split('$').map((p, n) => n % 2 ? mat(p) : esc(p)).join('');
  const fila = (e, c) => '<mtr><mtd><mrow>' + cuerpo(e) + '</mrow></mtd><mtd><mtext>si&#160;</mtext><mrow>' + cuerpo(c) + '</mrow></mtd></mtr>';
  const tramos = (izq, der, a) => '<math><mrow>' + cuerpo('f(x) =') + '<mo stretchy="true">{</mo><mtable columnalign="left">' + fila(izq, 'x < ' + a) + fila(der, 'x ≥ ' + a) + '</mtable></mrow></math>';
  const api = { mat, conMate, tramos };
  if (typeof module !== 'undefined') module.exports = api; else raiz.Mate = api;
})(typeof window !== 'undefined' ? window : globalThis);
