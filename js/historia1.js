// Capítulo de Wilhelm: TEXTOS de la historia (resumen de docs/historia/sangre-por-venganza.md).
// img = archivo en assets/ (sin .png); bestia = muestra a la criatura sobre el dibujo.
const HISTORIA1 = {
  inicio: [
    { img: 'c2_taberna', txt: 'La guardia real celebra el fin de la guerra. El general Wilhelm brinda con sus compañeros.' },
    { img: 'c2_taberna', txt: 'En esa taberna trabaja Ingrid, su esposa. Es el lugar al que él siempre regresa.' },
    { img: 'c2_taberna', txt: 'Se oye un grito. Todos quedan inmóviles.' },
    { img: 'c2_explosion', txt: 'Una explosión destruye la taberna y parte de la capital.' },
    { img: 'c2_escombros', txt: 'Wilhelm ve a Ingrid bajo los escombros. No responde. Cree que ha muerto.' },
    { img: 'c2_ruinas', bestia: true, txt: 'Entre el humo aparece una criatura, un experimento del rey de Haafingar.' },
    { img: 'c2_ruinas', bestia: true, txt: 'El rey ha muerto y la princesa fue secuestrada.' },
    { img: 'c2_entidad', txt: 'Wilhelm invoca a una entidad prohibida. A cambio de poder, entrega su humanidad.' }
  ],
  antesJefe: [
    { img: 'portada', txt: 'Un guerrero oscuro, siervo de la criatura, guarda a la princesa.' }
  ],
  final: [
    { img: 'portada', txt: 'El guerrero cae y la princesa queda libre.' },
    { img: 'c2_wilhelm', txt: 'Pero la criatura sigue viva, y Wilhelm parte tras ella.' }
  ]
};
if (typeof module !== 'undefined') module.exports = { HISTORIA1 };
