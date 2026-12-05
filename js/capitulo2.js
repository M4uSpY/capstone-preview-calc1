// Capítulo de Ingrid: DATOS de las preguntas (integrales).
// La expresión que ve el jugador es la misma que se calcula: no se marca a mano cuál opción es la correcta.
// tipo 'antiderivada' y 'sustitucion': v = F(x) propuesta (es correcta si su derivada da f).
// tipo 'area': v = valor de la integral de a a b. por = explicación si está mal. Pruebas: node --test tests/*.test.js
const CAP2 = [
  { parte: 'escombros', tipo: 'antiderivada', f: '3x²',
    opts: [{ v: '6x', por: 'Eso es la derivada de 3x². Integrar es el camino contrario.' }, { v: 'x³' }, { v: '3x³', por: 'Subiste el exponente a 3, pero faltó dividir entre 3.' }, { v: 'x³/3', por: 'Dividiste entre 3, pero el 3 de adelante ya lo cancelaba: queda x³.' }],
    ok: 'Sube el exponente y divide: $3·{x³}/3 = x³$. Comprueba: $(x³)′ = 3x²$.',
    pista: 'Regla de la potencia al revés: sube el exponente en 1 y divide entre el nuevo exponente. Así, $x²$ pasa a ${x³}/3$. Después multiplica por el 3.' },
  { parte: 'escombros', tipo: 'antiderivada', f: '4x³ + 2x',
    opts: [{ v: '12x² + 2', por: 'Eso es la derivada. Para integrar se sube el exponente.' }, { v: 'x⁴ + 2x²', por: 'El término 2x pasa a x²: faltó dividir entre 2.' }, { v: '4x⁴ + 2x²', por: 'Subiste los exponentes, pero faltó dividir entre 4 y entre 2.' }, { v: 'x⁴ + x²' }],
    ok: 'Término a término: $4·{x⁴}/4 = x⁴$ y $2·{x²}/2 = x²$.',
    pista: 'Integra cada término por separado: $4x³$ y $2x$. Sube el exponente en 1 y divide entre el nuevo exponente.' },
  { parte: 'ruinas', tipo: 'area', f: '3x²', a: 0, b: 2,
    opts: [{ v: 12, por: '12 es la altura f(2). El área necesita la antiderivada F(2) − F(0).' }, { v: 8 }, { v: 24, por: 'Usaste 3x³ como antiderivada: faltó dividir entre 3.' }, { v: 6, por: '6 es un rectángulo de ancho 2 y altura f(1): la curva no es recta.' }],
    ok: '$F(x) = x³$, entonces $F(2) − F(0) = 8 − 0 = 8$.',
    pista: 'Busca $F$ con $F′ = 3x²$. Después calcula $F(2) − F(0)$.' },
  { parte: 'ruinas', tipo: 'area', f: '2x + 1', a: 1, b: 3,
    opts: [{ v: 12, por: '12 es solo F(3). Falta restar F(1) = 2.' }, { v: 7, por: '7 es la altura f(3), no el área.' }, { v: 10 }, { v: 14, por: 'Sumaste F(3) + F(1). La regla de Barrow resta.' }],
    ok: '$F(x) = x² + x$, entonces $F(3) − F(1) = 12 − 2 = 10$.',
    pista: 'La antiderivada de $2x + 1$ es $x² + x$. Evalúa en 3, evalúa en 1 y resta.' },
  { parte: 'ruinas', tipo: 'area', f: 'x²', a: 0, b: 3,
    opts: [{ v: 27, por: 'Usaste x³ como antiderivada: faltó dividir entre 3.' }, { v: 6, por: '6 es la derivada 2x en x = 3. Aquí se integra.' }, { v: 4.5, por: 'x²/2 es la antiderivada de x, no de x².' }, { v: 9 }],
    ok: '$F(x) = {x³}/3$, entonces $F(3) − F(0) = {27}/3 = 9$.',
    pista: 'La antiderivada de $x²$ es ${x³}/3$. Calcula $F(3) − F(0)$.' },
  { parte: 'camino', tipo: 'area', f: 'x − 2', a: 0, b: 2,
    opts: [{ v: -2 }, { v: 2, por: 'La curva está bajo el eje: esa parte cuenta negativa.' }, { v: 0, por: '0 es la altura f(2), no el área.' }, { v: -4, por: 'Te faltó el término x²/2 de la antiderivada.' }],
    ok: '$F(x) = {x²}/2 − 2x$, entonces $F(2) − F(0) = 2 − 4 = −2$. Bajo el eje, el área cuenta negativa.',
    pista: 'La antiderivada de $x − 2$ es ${x²}/2 − 2x$. Ojo con el signo: la recta está bajo el eje entre 0 y 2.' },
  { parte: 'camino', tipo: 'area', f: 'x³', a: -2, b: 2,
    opts: [{ v: 4, por: '4 es solo la mitad derecha. La izquierda está bajo el eje y resta 4.' }, { v: 8, por: 'Sumaste las dos mitades como áreas sin signo; la izquierda está bajo el eje y resta.' }, { v: 0 }, { v: -4, por: '−4 es solo la mitad izquierda, de −2 a 0. Falta sumar la derecha, que vale 4.' }],
    ok: '$F(x) = {x⁴}/4$, entonces $F(2) − F(−2) = 4 − 4 = 0$. Las dos mitades se cancelan.',
    pista: 'Parte la integral en dos: de −2 a 0 y de 0 a 2. Mira en la gráfica qué mitad está bajo el eje.' },
  { parte: 'criatura', tipo: 'sustitucion', f: '2x(x² + 1)³',
    opts: [{ v: '(x² + 1)⁴', por: 'Al subir el exponente a 4 hay que dividir entre 4.' }, { v: 'x²(x² + 1)³', por: 'Integraste solo el 2x y dejaste el otro factor igual: así no funciona un producto.' }, { v: '(x² + 1)⁴/4' }, { v: '(x² + 1)⁴/8', por: 'El 2x ya es du: no se divide otra vez entre 2.' }],
    ok: 'Con $u = x² + 1$, $du = 2x dx$: queda $∫ u³ du = {u⁴}/4$.',
    pista: 'Llama $u = x² + 1$. Su derivada, $2x$, ya está en la integral. Integra $u³$.' },
  { parte: 'criatura', tipo: 'sustitucion', f: '3x²(x³ + 2)²',
    opts: [{ v: '(x³ + 2)³/3' }, { v: '(x³ + 2)³', por: 'Al subir el exponente a 3 hay que dividir entre 3.' }, { v: '(x³ + 2)³/9', por: 'El 3x² ya es du: no se divide otra vez entre 3.' }, { v: 'x³(x³ + 2)²', por: 'Integraste solo el 3x² y dejaste el otro factor igual: así no funciona un producto.' }],
    ok: 'Con $u = x³ + 2$, $du = 3x² dx$: queda $∫ u² du = {u³}/3$.',
    pista: 'Llama $u = x³ + 2$. Su derivada, $3x²$, ya está en la integral. Integra $u²$.' },
  { parte: 'criatura', tipo: 'sustitucion', f: '4x(2x² − 1)³',
    opts: [{ v: '(2x² − 1)⁴/16', por: 'El 4x ya es du: no se divide otra vez entre 4.' }, { v: '(2x² − 1)⁴/4' }, { v: '(2x² − 1)⁴', por: 'Al subir el exponente a 4 hay que dividir entre 4.' }, { v: '2x²(2x² − 1)³', por: 'Integraste solo el 4x y dejaste el otro factor igual: así no funciona un producto.' }],
    ok: 'Con $u = 2x² − 1$, $du = 4x dx$: queda $∫ u³ du = {u⁴}/4$.',
    pista: 'Llama $u = 2x² − 1$. Su derivada es $4x$, que ya está en la integral. Integra $u³$.' }
];

// Convierte la expresión escrita (x², 3x, 2x(x² + 1)³, −) en una función de x.
function aFuncion(expr) {
  if (!/^[0-9xk²³⁴+−*/(). ]+$/.test(expr)) throw new Error('Expresión no válida: ' + expr);
  const P = { '²': 2, '³': 3, '⁴': 4 };
  const js = expr.replace(/x([²³⁴])/g, (_, s) => `(x**${P[s]})`).replace(/\)([²³⁴])/g, (_, s) => `)**${P[s]}`)
    .replace(/−/g, '-').replace(/(\d|k)(?=[xk(])/g, '$1*').replace(/x(?=\()/g, 'x*').replace(/\)(?=[(x\d])/g, ')*');
  return new Function('x', 'k', 'return ' + js);
}
const derivada = F => x => (F(x + 1e-4) - F(x - 1e-4)) / 2e-4;
// Regla de Simpson: suficiente para polinomios
function integral(f, a, b, n = 200) { const d = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * d) * (i % 2 ? 4 : 2); return s * d / 3; }

// Área: se integra la función. Antiderivada: su derivada debe dar f en varios puntos.
function esCorrecta(q, i) {
  const o = q.opts[i];
  if (!o) return false;
  const f = aFuncion(q.f);
  if (q.tipo === 'area') return Math.abs(integral(f, q.a, q.b) - o.v) < 1e-2;
  const d = derivada(aFuncion(o.v));
  return [-1.1, -0.5, 0.3, 0.8, 1.2].every(x => Math.abs(d(x) - f(x)) <= 1e-2 * Math.max(1, Math.abs(f(x))));
}

if (typeof module !== 'undefined') module.exports = { CAP2, aFuncion, esCorrecta, derivada, integral };
