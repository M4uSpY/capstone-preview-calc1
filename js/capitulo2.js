// Capítulo de Ingrid: DATOS de las preguntas (límites, continuidad y derivadas).
// La expresión que ve el jugador es la misma que se calcula: no se marca a mano cuál opción es la correcta.
// opts: v = valor de la opción, por = explicación si está mal. Pruebas: node --test tests/*.test.js
const CAP2 = [
  { parte: 'escombros', tipo: 'limite', f: '(x² − 4)/(x − 2)', a: 2,
    opts: [{ v: 0, por: 'Da 0/0 al sustituir: eso no es el límite, hay que factorizar.' }, { v: 4 }, { v: 2, por: '2 es el punto al que se acerca x, no el valor al que se acerca f(x).' }, { v: -4, por: 'Al factorizar queda x + 2, que es positivo en x = 2.' }],
    ok: '(x − 2)(x + 2)/(x − 2) = x + 2, y en x = 2 se acerca a 4.' },
  { parte: 'escombros', tipo: 'limite', f: '(x² + x − 6)/(x − 2)', a: 2,
    opts: [{ v: 3, por: 'Factorizaste bien (x + 3), pero falta sustituir x = 2.' }, { v: 0, por: 'Da 0/0 al sustituir: eso no es el límite, hay que factorizar.' }, { v: 5 }, { v: -1, por: 'El factor que queda es x + 3, no x − 3.' }],
    ok: '(x − 2)(x + 3)/(x − 2) = x + 3, y en x = 2 se acerca a 5.' },
  { parte: 'ruinas', tipo: 'continuidad', izq: 'x + k', der: '3x', a: 2,
    opts: [{ v: 4 }, { v: 6, por: '6 es la altura del tramo derecho: falta restar x = 2.' }, { v: 2, por: '2 es el punto de unión, no el valor de k.' }, { v: 8, por: 'Sumaste 6 + 2; para despejar k hay que restar.' }],
    ok: 'Los tramos se unen si 2 + k = 3·2 = 6, entonces k = 4.' },
  { parte: 'ruinas', tipo: 'continuidad', izq: 'kx', der: 'x² − 3', a: 3,
    opts: [{ v: 6, por: '6 es la altura del tramo derecho: falta dividir entre 3.' }, { v: 3, por: '3 es el punto de unión, no el valor de k.' }, { v: 18, por: 'Multiplicaste por 3; para despejar k hay que dividir.' }, { v: 2 }],
    ok: 'Los tramos se unen si 3k = 9 − 3 = 6, entonces k = 2.' },
  { parte: 'ruinas', tipo: 'continuidad', izq: 'x² + k', der: '5x + 2', a: 1,
    opts: [{ v: 7, por: '7 es la altura del tramo derecho: falta restar x² = 1.' }, { v: 6 }, { v: 8, por: 'Sumaste 7 + 1; para despejar k hay que restar.' }, { v: 5, por: '5 es la pendiente del tramo derecho, no el valor de k.' }],
    ok: 'Los tramos se unen si 1 + k = 5 + 2 = 7, entonces k = 6.' },
  { parte: 'camino', tipo: 'derivada', f: 'x² − 3x', a: 4,
    opts: [{ v: 4, por: '4 es f(4), la altura; se pide la pendiente f′(4).' }, { v: 8, por: 'Falta derivar el término −3x, que aporta −3.' }, { v: 5 }, { v: 11, por: 'La derivada de −3x es −3, no +3.' }],
    ok: 'f′(x) = 2x − 3, entonces f′(4) = 8 − 3 = 5.' },
  { parte: 'camino', tipo: 'derivada', f: 'x³ − 2x²', a: 2,
    opts: [{ v: 0, por: '0 es f(2), la altura; se pide la pendiente f′(2).' }, { v: 12, por: 'Falta derivar el término −2x², que aporta −4x.' }, { v: 20, por: 'La derivada de −2x² es −4x, no +4x.' }, { v: 4 }],
    ok: 'f′(x) = 3x² − 4x, entonces f′(2) = 12 − 8 = 4.' },
  { parte: 'criatura', tipo: 'limite', f: '(x² − 9)/(x − 3)', a: 3,
    opts: [{ v: 6 }, { v: 0, por: 'Da 0/0 al sustituir: eso no es el límite, hay que factorizar.' }, { v: 3, por: '3 es el punto al que se acerca x, no el valor al que se acerca f(x).' }, { v: 9, por: 'Al factorizar queda x + 3; no es x².' }],
    ok: '(x − 3)(x + 3)/(x − 3) = x + 3, y en x = 3 se acerca a 6.' },
  { parte: 'criatura', tipo: 'continuidad', izq: '2x + k', der: 'x² + 1', a: 3,
    opts: [{ v: 10, por: '10 es la altura del tramo derecho: falta restar 2·3 = 6.' }, { v: 16, por: 'Sumaste 10 + 6; para despejar k hay que restar.' }, { v: 4 }, { v: 3, por: '3 es el punto de unión, no el valor de k.' }],
    ok: 'Los tramos se unen si 6 + k = 9 + 1 = 10, entonces k = 4.' },
  { parte: 'criatura', tipo: 'derivada', f: '2x³ − 5x', a: 1,
    opts: [{ v: -3, por: '−3 es f(1), la altura; se pide la pendiente f′(1).' }, { v: 1 }, { v: 6, por: 'Falta derivar el término −5x, que aporta −5.' }, { v: 11, por: 'La derivada de −5x es −5, no +5.' }],
    ok: 'f′(x) = 6x² − 5, entonces f′(1) = 6 − 5 = 1.' }
];

// Convierte la expresión escrita (x², 3x, kx, −) en una función de x y k.
function aFuncion(expr) {
  if (!/^[0-9xk²³+−*/(). ]+$/.test(expr)) throw new Error('Expresión no válida: ' + expr);
  const js = expr.replace(/x²/g, '(x*x)').replace(/x³/g, '(x*x*x)').replace(/−/g, '-')
    .replace(/(\d|k)(?=[xk(])/g, '$1*');
  return new Function('x', 'k', 'return ' + js);
}

// Altura, límite o pendiente: se calcula con la definición, acercándose al punto.
function esCorrecta(q, i) {
  const o = q.opts[i];
  if (!o) return false;
  const h = 1e-4, igual = (a, b) => Math.abs(a - b) < 1e-2;
  if (q.tipo === 'continuidad') return igual(aFuncion(q.izq)(q.a, o.v), aFuncion(q.der)(q.a, o.v));
  const f = aFuncion(q.f);
  if (q.tipo === 'limite') return igual((f(q.a - h) + f(q.a + h)) / 2, o.v);
  return igual((f(q.a + h) - f(q.a - h)) / (2 * h), o.v);
}

if (typeof module !== 'undefined') module.exports = { CAP2, aFuncion, esCorrecta };
