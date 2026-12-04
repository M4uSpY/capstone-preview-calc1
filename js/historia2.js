// Capítulo de Ingrid: TEXTOS de la historia (resumen de docs/historia). img = dibujo de fondo.
const HISTORIA2 = {
  inicio: [
    { img: 'taberna', txt: 'En una taberna de la capital, la guardia real celebra el final de la guerra.' },
    { img: 'taberna', txt: 'Ingrid trabaja allí. Su esposo, el general Wilhelm, ríe con sus compañeros. Por fin imaginan un futuro juntos.' },
    { img: 'taberna', txt: 'Entonces, un grito ahogado interrumpe la celebración. Todos quedan inmóviles.' },
    { img: 'explosion', txt: 'Una explosión devasta la capital y reduce la taberna a escombros.' },
    { img: 'escombros', txt: 'Ingrid despierta bajo las ruinas. Llama a Wilhelm, pero nadie responde. Cree haberlo perdido.' },
    { img: 'hilos', txt: 'Unos hilos de luz azul y violeta recorren su cuerpo. Ahora puede unir lo que está roto.' }
  ],
  trasEscombros: [
    { img: 'ruinas', txt: 'Ingrid logra salir. No sabe de dónde viene su poder ni qué fue de su esposo.' },
    { img: 'ruinas', txt: 'Pero tiene que encontrarlo. Pregunta por él entre las calles destruidas.' }
  ],
  trasRuinas: [
    { img: 'ruinas', txt: 'Unos dicen que murió. Otros hablan de un general que hizo un antiguo ritual y persigue a una criatura.' },
    { img: 'camino', txt: 'Ingrid no necesita oír más: Wilhelm sigue vivo. ¿La recordará siquiera?' }
  ],
  antesCriatura: [
    { img: 'criatura', txt: 'La criatura es un experimento del rey de Haafingar. Destruyó la capital y secuestró a la princesa.' },
    { img: 'entidad', txt: 'Para destruirla, Wilhelm entregó su humanidad a una entidad prohibida.' }
  ],
  final: [
    { img: 'criatura', txt: 'Los hilos de Ingrid se cierran. Herida, la criatura huye entre el humo.' },
    { img: 'wilhelm', txt: 'A lo lejos, una figura con armadura corre tras ella. Ingrid la reconocería en cualquier parte.' },
    { img: 'wilhelm', txt: 'Wilhelm derrama sangre por venganza. Ingrid derramará la suya por un reencuentro.' }
  ]
};
if (typeof module !== 'undefined') module.exports = { HISTORIA2 };
