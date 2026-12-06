# La Cueva de los Cálculos

Juego del **trabajo colaborativo de Cálculo 1 (MATH-113)** · Jala University.

Dos capítulos de una misma historia. **Wilhelm: sangre por venganza**: cada salto sigue la gráfica de una función y al final derrota al **Jefe Polinomio** con derivadas. **Ingrid: sangre por reencuentro**: el puente es la gráfica de cada pregunta de integrales.

## Temas del curso

| Zona   | Tema      | Qué se aplica                                        |
| ------ | --------- | ---------------------------------------------------- |
| Zona 1 | Funciones | Recta (pendiente), raíz, parábola (raíces y vértice) |
| Zona 2 | Derivadas | Recta tangente, `f'(0)` como ángulo de despegue      |
| Jefe   | Derivadas | Regla de la potencia hasta llegar a 0                |

## Cómo abrirlo

No necesita instalar nada: abre `index.html` con doble clic en el navegador.
En VS Code también sirve la extensión **Live Server** (clic derecho → _Open with Live Server_).

## Estructura

```
index.html            → inicio: elegir capítulo
wilhelm.html          → capítulo de Wilhelm
ingrid.html           → capítulo de Ingrid
css/estilos.css       → colores y diseño
js/niveles.js         → DATOS: plataformas, saltos, opciones, explicaciones y el jefe
js/juego.js           → LÓGICA: preguntas, simulación de saltos, vidas y combate
js/escena.js          → ARTE Y ANIMACIÓN con Phaser 3 (sprites, partículas, efectos)
js/arte.js            → imágenes en pixel art (generado, no editar a mano)
js/lib/phaser.min.js  → Phaser 3, incluido para que funcione sin internet
assets/originales/    → imágenes originales generadas con OpenAI
assets/*.png          → las mismas, ya convertidas a pixel art
tools/procesar_arte.py→ convierte assets/originales → assets/*.png y js/arte.js
docs/                 → informe, boceto y capturas
```

### Cambiar el arte

1. Reemplaza o agrega la imagen en `assets/originales/` con el mismo nombre (por ejemplo `jefe.png`).
2. Ejecuta `python tools/procesar_arte.py` (necesita `pip install pillow`).
3. Recarga `index.html`. Si falta una imagen, el juego dibuja un sprite de respaldo.

> Para cambiar una pregunta o una función casi siempre basta con editar `js/niveles.js`.

## Cómo trabajamos con ramas

`main` siempre debe funcionar: **nadie sube cambios directo a `main`**. Cada quien trabaja en su rama y pide un _Pull Request_.

| Rama                      | Parte                                                              | Responsable |
| ------------------------- | ------------------------------------------------------------------ | ----------- |
| `main`                    | Revisa y aprueba los Pull Requests                                 | Juan        |
| `feature/zona1-saltos`    | Saltos de funciones: recta, raíz, parábola (`js/niveles.js`)       |             |
| `feature/zona2-derivadas` | Saltos de derivadas: tangente, f′(0) (`js/niveles.js`)             |             |
| `feature/jefe`            | Jefe Polinomio y combate (`js/niveles.js` → `BOSS`, `js/juego.js`) |             |
| `feature/arte`            | Personajes, fondos y sonido (`js/juego.js`, `css/`)                |             |
| `docs/informe`            | Informe escrito y presentación (`docs/`)                           |             |

### Primera vez (cada integrante)

1. Acepta la invitación que llega a tu correo de GitHub.
2. Clona el repositorio y entra a **tu** rama:
   ```bash
   git clone https://github.com/juseval/cueva-de-las-funciones.git
   cd cueva-de-las-funciones
   git checkout feature/zona1-saltos   # cambia por tu rama
   ```
3. Abre la carpeta en VS Code y abre `index.html` con **Live Server** para ver el juego.

### Cada vez que trabajes

```bash
git pull origin main          # trae lo último que ya se aprobó
# … editar y probar …
git add .
git commit -m "Describe en una frase lo que cambiaste"
git push
```

Cuando tu parte esté lista: en GitHub → **Compare & pull request** → hacia `main` → pide revisión. Otro integrante prueba el juego y aprueba; luego **Merge**.

> En VS Code también puedes hacerlo con botones: panel **Source Control** (Ctrl+Shift+G) → escribir el mensaje → **Commit** → **Sync Changes**. La rama actual se cambia abajo a la izquierda.

### Reglas para no pisarnos

- Cada uno edita **solo su parte** del archivo. Si necesitas tocar algo de otro, avísale primero.
- Commits pequeños y con mensajes claros.
- Antes del Pull Request, juega el nivel completo para comprobar que no se rompió nada.
