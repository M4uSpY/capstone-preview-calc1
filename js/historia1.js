// Capítulo de Wilhelm: TEXTOS de la historia (resumen fiel de docs/historia/sangre-por-venganza.md).
// img = archivo en assets/ (sin .png); bestia = muestra a la criatura; fx = efecto animado de la escena.
const HISTORIA1 = {
  inicio: [
    { img: 'c2_taberna', fx: 'silencio', txt: 'Esta es la historia de un hombre que lo perdió casi todo, y que juró destruir aquello que le arrebató su mundo.' },
    { img: 'c2_taberna', txt: 'Hace muchos años, en una taberna de la capital, la guardia real celebraba el fin de la guerra contra el Imperio Haafingar.' },
    { img: 'c2_taberna', txt: 'Entre ellos estaba el general Wilhelm Olfrid. Aquella noche no había generales ni soldados: solo hombres que volvían a casa.' },
    { img: 'c2_taberna', txt: 'En esa taberna trabajaba su esposa. Era su refugio, el rincón al que siempre regresaba después de cada campaña.' },
    { img: 'c2_taberna', fx: 'silencio', txt: 'Todo parecía perfecto. Hasta que se escuchó un grito.' },
    { img: 'c2_explosion', fx: 'destello', txt: 'Entonces, el mundo desapareció. Una explosión redujo la taberna a escombros y el fuego devoró la capital.' },
    { img: 'c2_escombros', fx: 'brasas', txt: 'Sus compañeros yacían sin vida. Su esposa, atrapada bajo los escombros, no respondió cuando él la llamó.' },
    { img: 'c2_ruinas', fx: 'humo', bestia: true, txt: 'Entre el humo apareció una silueta antinatural: un experimento secreto del antiguo rey de Haafingar.' },
    { img: 'c2_criatura', fx: 'brasas', txt: 'La criatura arrasó la capital. El rey murió y la princesa, última esperanza del reino, fue secuestrada.' },
    { img: 'c2_ruinas', fx: 'humo', txt: 'Ningún ejército. Ninguna guardia. Ningún héroe. Solamente él.' },
    { img: 'c2_entidad', fx: 'aura', txt: 'Wilhelm recordó un ritual prohibido e invocó a una entidad borrada de todos los registros.' },
    { img: 'c2_entidad', fx: 'aura', txt: 'Le ofreció fuerza sobrehumana y un arma definitiva. El precio: su humanidad y, al final, la sangre de la bestia.' },
    { img: 'c2_entidad', fx: 'aura', txt: 'No hubo dudas. Wilhelm aceptó. Solo le quedaba una promesa: destruir a la criatura.' }
  ],
  antesJefe: [
    { img: 'portada', fx: 'humo', txt: 'En lo profundo de la cueva, un guerrero oscuro, siervo de la criatura, guarda a la princesa.' }
  ],
  final: [
    { img: 'portada', fx: 'destello', txt: 'El guerrero cae y la princesa queda libre.' },
    { img: 'c2_wilhelm', txt: 'Pero la criatura sigue viva, y Wilhelm parte tras ella, aunque para lograrlo deba dejar de ser Wilhelm Olfrid.' },
    { img: 'c2_wilhelm', fx: 'silencio', txt: 'Cuento esta historia para que alguien recuerde que, antes de convertirse en lo que tanto temía, alguna vez fue humano.' }
  ]
};
if (typeof module !== 'undefined') module.exports = { HISTORIA1 };
