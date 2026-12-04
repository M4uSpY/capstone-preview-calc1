// Datos de los niveles: plataformas, obstáculos, saltos (preguntas) y el Jefe Polinomio.
// Para cambiar un salto, edita su objeto dentro de JUMPS. Para cambiar al jefe, edita BOSS.
/* ===== Mundo (unidades: 24 de ancho × 13.5 de alto, y hacia arriba) ===== */
const W=24,H=13.5,WATER=1.2;
const PLAT=[
 {id:0,x1:.4,x2:3.2,top:3},
 {id:1,x1:5.6,x2:7.0,top:5},
 {id:2,x1:9.4,x2:10.8,top:8},
 {id:3,x1:13.4,x2:14.6,top:8},
 {id:4,x1:14.8,x2:15.25,top:11,column:true},
 {id:5,x1:18.6,x2:19.6,top:7},
 {id:6,x1:20.2,x2:23.4,top:7,boss:true}
];
const BALL={x:12,y:8.9,r:.75};
const STAL={x1:10.8,x2:13.4,bottom:11.6};
const sq=Math.sqrt;
const JUMPS=[
 {zone:"Zona 1 · Funciones",from:{x:2,y:3},plat:1,meta:[4,2],
  q:"La siguiente plataforma está 4 a la derecha y 2 arriba. ¿Qué recta lleva a Wilhelm hasta ahí?",
  opts:[["f(x) = 0.5x",x=>.5*x,true],["f(x) = 2x",x=>2*x],["f(x) = 0.5x + 2",x=>.5*x+2],["f(x) = −0.5x",x=>-.5*x]],
  ok:"Pendiente = subida ÷ avance = 2 ÷ 4 = <b>0,5</b> → f(4) = 0,5·4 = 2 ✔",
  bad:{1:"Con pendiente 2 sube 2 por cada 1 que avanza: demasiado empinado.",2:"El +2 sube toda la recta 2 unidades: pasa por encima de la plataforma.",3:"Pendiente negativa: la recta baja y Wilhelm cae al agua."}},
 {zone:"Zona 1 · Funciones",from:{x:6,y:5},plat:2,meta:[4,3],
  q:"Sube rápido al principio y después casi plano: la meta está en (4, 3). ¿Qué función de raíz usas?",
  opts:[["f(x) = 1.5√x",x=>1.5*sq(x),true],["f(x) = √x",x=>sq(x)],["f(x) = 3√x",x=>3*sq(x)],["f(x) = x²",x=>x*x]],
  ok:"f(4) = 1,5·√4 = 1,5·2 = <b>3</b> ✔ (la raíz crece rápido al inicio y luego cada vez más lento)",
  bad:{1:"√4 = 2: se queda 1 unidad corto y choca con la plataforma.",2:"3·√4 = 6: sube el doble de lo necesario.",3:"x² crece cada vez más rápido: sale disparado hacia arriba."}},
 {zone:"Zona 1 · Funciones",from:{x:10,y:8},plat:3,meta:[4,0],
  q:"Salta en arco sobre la bola de pinchos (centro ≈ (2; 0,9)) sin tocar las estalactitas (techo a 3,6 de altura). La meta está en (4, 0).",
  opts:[["f(x) = −0.75x(x − 4)",x=>-.75*x*(x-4),true],["f(x) = −0.25x(x − 4)",x=>-.25*x*(x-4)],["f(x) = −1.5x(x − 4)",x=>-1.5*x*(x-4)],["f(x) = −0.75x(x − 6)",x=>-.75*x*(x-6)]],
  ok:"Raíces en x = 0 y x = 4 → aterriza en (4, 0). Vértice: f(2) = −0,75·2·(−2) = <b>3</b>, entre la bola (≈1,65) y el techo (3,6) ✔",
  bad:{1:"Vértice f(2) = 1: el arco pasa justo por la bola de pinchos.",2:"Vértice f(2) = 6: choca con las estalactitas.",3:"Raíces en 0 y 6: el arco es demasiado ancho y alto."}},
 {zone:"Zona 2 · Derivadas",from:{x:14,y:8},plat:4,meta:[1,3],
  q:"Para subir a la columna, Wilhelm salta por la recta tangente a $g(x) = x²$ en $x = 1,5$. La meta está en (1, 3). ¿Qué recta usa?",
  opts:[["f(x) = 3x",x=>3*x,true],["f(x) = 2.25x",x=>2.25*x],["f(x) = 1.5x",x=>1.5*x],["f(x) = 6x",x=>6*x]],
  ok:"g′(x) = 2x → pendiente g′(1,5) = 2·1,5 = <b>3</b> → f(1) = 3 ✔",
  bad:{1:"2,25 = g(1,5) es la altura de la curva, no la pendiente.",2:"1,5 es el punto x, no la pendiente: falta derivar g′(x) = 2x.",3:"6 sería g′(3): evaluaste la derivada en otro punto."}},
 {zone:"Zona 2 · Derivadas",from:{x:15,y:11},plat:5,meta:[4,-4],
  q:"Para caer en la saliente frente al jefe, Wilhelm debe despegar a 45°, es decir con $f′(0) = 1$. La meta está en (4, −4). ¿Cuál trayectoria?",
  opts:[["f(x) = −0.5x² + x",x=>-.5*x*x+x,true],["f(x) = −0.5x² + 2x",x=>-.5*x*x+2*x],["f(x) = −0.5x²",x=>-.5*x*x],["f(x) = −0.5x² + 0.5x",x=>-.5*x*x+.5*x]],
  ok:"f′(x) = −x + 1 → f′(0) = <b>1</b> (45°) y f(4) = −8 + 4 = −4 ✔",
  bad:{1:"f′(0) = 2: despega muy empinado y vuela por encima de la saliente.",2:"f′(0) = 0: sale horizontal y cae antes de llegar.",3:"f′(0) = 0,5: le falta impulso y no alcanza la saliente."}}
];
const BOSS=[
 {p:"x³ − 2x² + 5x + 7",opts:[["3x² − 4x + 5",true],["3x² − 2x + 5"],["x² − 4x + 5"],["3x² − 4x + 12"]],ok:"Potencia término a término: 3x² − 4x + 5 (la constante 7 se vuelve 0)"},
 {p:"3x² − 4x + 5",opts:[["6x − 4",true],["6x + 5"],["3x − 4"],["6x² − 4"]],ok:"(3x²)′ = 6x · (−4x)′ = −4 · (5)′ = 0"},
 {p:"6x − 4",opts:[["6",true],["6x"],["−4"],["2"]],ok:"(6x)′ = 6 y (−4)′ = 0"},
 {p:"6",opts:[["0",true],["6"],["1"],["x"]],ok:"La derivada de una constante es 0: ¡el jefe desaparece!"}
];


// Pistas (no dan la respuesta ni quitan vidas)
const PISTAS_SALTO=[
 "Pendiente = lo que sube ÷ lo que avanza. Sube 2 y avanza 4. La recta debe pasar por (0, 0).",
 "Sustituye $x = 4$ en cada opción: $√4$ vale 2. Busca la que dé altura 3.",
 "La meta está a la misma altura: la función debe valer 0 en $x = 0$ y en $x = 4$. Luego mira la altura en $x = 2$: entre 1,65 y 3,6.",
 "La pendiente de la tangente es la derivada: $g′(x) = 2x$. Sustituye $x = 1,5$.",
 "Deriva cada opción y sustituye $x = 0$: el resultado debe ser 1. La derivada de $−0,5x²$ es $−x$."
];
const PISTAS_JEFE=[
 "Deriva término a término: $x³$ pasa a $3x²$, $−2x²$ pasa a $−4x$, y la constante pasa a 0.",
 "El exponente baja multiplicando: $3x²$ pasa a $6x$. La constante 5 pasa a 0.",
 "La derivada de $6x$ es solo su coeficiente. La constante pasa a 0.",
 "Una constante no cambia. ¿Cuál es la pendiente de una recta horizontal?"
];
// Orden al azar de n opciones (la correcta no queda siempre de primera)
function mezclar(n){const o=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[o[i],o[j]]=[o[j],o[i]]}return o}
if(typeof module!=='undefined')module.exports={JUMPS,BOSS,PISTAS_SALTO,PISTAS_JEFE,mezclar};
