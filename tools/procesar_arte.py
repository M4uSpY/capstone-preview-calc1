"""Convierte las imágenes generadas (assets/originales/*.png) en pixel art real para el juego.

- Recorta al contenido, reduce al tamaño en pixeles del arte (cada pixel = 2 px en pantalla)
  y limita la paleta, para que se vea nítido con Phaser (pixelArt: true).
- Si un sprite viene con fondo opaco, quita el color de fondo desde las esquinas.
- Guarda assets/<nombre>.png y escribe js/arte.js con las imágenes embebidas (funciona con doble clic, file://).

Uso:  python tools/procesar_arte.py          (todo)
      python tools/procesar_arte.py historia (solo los dibujos de la historia de Wilhelm)
      python tools/procesar_arte.py ingrid   (solo el capítulo de Ingrid)
"""
import base64, io, json, pathlib
from PIL import Image

RAIZ = pathlib.Path(__file__).resolve().parent.parent
ORIG, SALIDA = RAIZ / "assets" / "originales", RAIZ / "assets"

# nombre: (tipo, tamaño)  sprite → alto en pixeles de arte; tile → lado; fondo → (ancho, alto)
ARTE = {
    "heroe_idle": ("sprite", 36), "heroe_salto": ("sprite", 36), "heroe_ataque": ("sprite", 36),
    "jefe": ("sprite", 68), "princesa": ("sprite", 42), "bola_pinchos": ("sprite", 40),
    "estrella": ("sprite", 16), "cristal": ("sprite", 44),
    "tile_suelo": ("tile", 24), "tile_roca": ("tile", 24),
    "fondo_cueva": ("fondo", (576, 324)), "portada": ("fondo", (384, 256)),
}

# Capítulo de Ingrid → js/arte2.js. El tercer dato es el borde superior del recorte 16:9.
ARTE2 = {
    "ingrid": ("sprite", 72), "criatura": ("sprite", 110),
    "c2_taberna": ("fondo", (480, 270)), "c2_explosion": ("fondo", (480, 270)), "c2_escombros": ("fondo", (480, 270)),
    "c2_ruinas": ("fondo", (480, 270)), "c2_camino": ("fondo", (480, 270), 30), "c2_criatura": ("fondo", (480, 270)),
    "c2_entidad": ("fondo", (480, 270), 40), "c2_wilhelm": ("fondo", (480, 270), 140),
}

# Historia de Wilhelm: solo PNG en assets/ (las carga wilhelm.html con <img>, no van embebidas)
HISTORIA_W = {n: ("fondo", (480, 270)) for n in ["w_hombre", "w_celebracion", "w_esposa", "w_grito", "w_explosion", "w_escombros",
              "w_silueta", "w_capital", "w_ritual", "w_entidad", "w_libre", "w_partida"]}

# Archivo de origen cuando no se llama igual que la imagen del juego
FUENTE = {"heroe_idle": "wilhelm_idle", "heroe_salto": "wilhelm_salto", "heroe_ataque": "wilhelm_ataque_v2",
          "jefe": "jefe_guerrero", "portada": "portada_wilhelm"}

def quitar_fondo(im, tol=40):
    im = im.convert("RGBA"); px = im.load(); w, h = im.size
    if min(px[0, 0][3], px[w - 1, 0][3], px[0, h - 1][3], px[w - 1, h - 1][3]) < 250:
        return im  # ya trae transparencia
    fondo = px[0, 0][:3]; pila = [(0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)]; visto = set()
    while pila:
        x, y = pila.pop()
        if (x, y) in visto or not (0 <= x < w and 0 <= y < h): continue
        visto.add((x, y)); r, g, b, a = px[x, y]
        if abs(r - fondo[0]) + abs(g - fondo[1]) + abs(b - fondo[2]) > tol: continue
        px[x, y] = (0, 0, 0, 0); pila += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    return im

def paleta(im, colores):
    alfa = im.getchannel("A").point(lambda a: 255 if a > 110 else 0)
    rgb = im.convert("RGB").quantize(colors=colores, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert("RGBA")
    rgb.putalpha(alfa); return rgb

def procesar(nombre, tipo, tam, arriba=None):
    im = Image.open(ORIG / f"{FUENTE.get(nombre, nombre)}.png")
    if tipo == "sprite":
        im = quitar_fondo(im); im = im.crop(im.getchannel("A").point(lambda a: 255 if a > 40 else 0).getbbox())
        w = max(1, round(im.width * tam / im.height))
        return paleta(im.resize((w, tam), Image.Resampling.BOX), 24)
    im = im.convert("RGBA")
    if tipo == "tile":
        return paleta(im.resize((tam, tam), Image.Resampling.BOX), 16)
    W, H = tam; r = W / H  # recorta al centro a la proporción pedida
    if im.width / im.height > r: nw = round(im.height * r); im = im.crop(((im.width - nw) // 2, 0, (im.width + nw) // 2, im.height))
    else: nh = round(im.width / r); y = (im.height - nh) // 2 if arriba is None else min(arriba, im.height - nh); im = im.crop((0, y, im.width, y + nh))
    return paleta(im.resize((W, H), Image.Resampling.BOX), 48 if arriba is None and not nombre.startswith(("c2_", "w_")) else 96)

def exportar(lista, archivo, variable):
    datos = {}
    for nombre, (tipo, tam, *extra) in lista.items():
        if not (ORIG / f"{FUENTE.get(nombre, nombre)}.png").exists(): print(f"  falta  {nombre}.png (se usará el respaldo)"); continue
        im = procesar(nombre, tipo, tam, *extra)
        if variable == "ARTE2" and tipo == "fondo": im = im.convert("RGB").quantize(64, dither=Image.Dither.NONE)  # más liviano
        im.save(SALIDA / f"{nombre}.png")
        buf = io.BytesIO(); im.save(buf, "PNG", optimize=True)
        datos[nombre] = "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode()
        print(f"  ok     {nombre}.png → {im.width}×{im.height}")
    js = "// Generado por tools/procesar_arte.py: no editar a mano.\n// Imágenes del juego en pixel art (dataURI). Si está vacío, js/escena.js usa sprites de respaldo.\nwindow." + variable + " = " + json.dumps(datos, indent=1) + ";\n"
    (RAIZ / "js" / archivo).write_text(js, encoding="utf-8", newline=chr(10)); print(f"js/{archivo}: {len(datos)} imágenes")

def solo_png(lista):
    for nombre, (tipo, tam) in lista.items():
        if not (ORIG / f"{nombre}.png").exists(): print(f"  falta  {nombre}.png"); continue
        im = procesar(nombre, tipo, tam).convert("RGB").quantize(64, dither=Image.Dither.NONE)
        im.save(SALIDA / f"{nombre}.png", optimize=True); print(f"  ok     {nombre}.png → {im.width}×{im.height}")

def main():
    import sys
    if "historia" in sys.argv: return solo_png(HISTORIA_W)
    solo_png(HISTORIA_W)
    if "ingrid" not in sys.argv: exportar(ARTE, "arte.js", "ARTE")
    exportar(ARTE2, "arte2.js", "ARTE2")

if __name__ == "__main__":
    main()
