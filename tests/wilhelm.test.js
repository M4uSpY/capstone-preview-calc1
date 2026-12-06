const { test } = require("node:test");
const assert = require("node:assert/strict");
const { mezclar } = require("../js/niveles.js");
const { HISTORIA1 } = require("../js/historia1.js");
const fs = require("node:fs");
test("la historia de Wilhelm sigue el texto: 13 pantallas antes, 1 antes del jefe y 3 al final", () => {
  assert.deepEqual(
    Object.entries(HISTORIA1).map(([k, v]) => [k, v.length]),
    [
      ["inicio", 13],
      ["antesJefe", 1],
      ["final", 3],
    ],
  );
  for (const p of Object.values(HISTORIA1).flat()) {
    assert.ok(fs.existsSync(`assets/${p.img}.png`), p.img);
    assert.ok(p.txt.length > 0 && p.txt.length <= 170, p.txt);
    if (p.fx)
      assert.ok(
        ["brasas", "humo", "destello", "aura", "silencio"].includes(p.fx),
        p.fx,
      );
  }
  // Los dibujos son propios de Wilhelm (no los del capítulo de Ingrid), salvo la cueva del jefe
  for (const p of Object.values(HISTORIA1).flat())
    assert.match(p.img, /^(w_|portada$)/, p.img);
  const todo = Object.values(HISTORIA1)
    .flat()
    .map((p) => p.txt)
    .join(" ");
  for (const clave of [
    "Wilhelm Olfrid",
    "Haafingar",
    "grito",
    "explosión",
    "ritual",
    "humanidad",
    "sangre de la bestia",
    "fue humano",
  ])
    assert.ok(todo.includes(clave), clave);
});
test("mezclar devuelve todas las opciones, sin repetir", () => {
  for (let k = 0; k < 50; k++)
    assert.deepEqual([...mezclar(4)].sort(), [0, 1, 2, 3]);
});
test("la opción correcta no queda siempre de primera", () => {
  const lugares = new Set();
  for (let k = 0; k < 200; k++) lugares.add(mezclar(4).indexOf(0));
  assert.equal(lugares.size, 4);
});
