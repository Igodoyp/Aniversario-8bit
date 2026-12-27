# Estilo — Edición Aniversario (Intro Deltarune + Spotify 8-bit)

## Idea
Experiencia en dos actos para regalar una canción íntima de aniversario:
1. **Acto 1 (Intro Deltarune):** Lancer recibe a la persona con su voz propia, cuenta que le encargaron presentar este regalo y hace la broma del botón **Splat / Plurg** antes de abrir la canción real.
2. **Acto 2 (Spotify 8-bit):** reproductor inspirado en Spotify pero 100% pixel-art 8-bit, con portada **Black Hole**, controles verdes `#1DB954`, tarjeta de letra morada `#241740`, dedicatoria con los 5 sprites propios y Lancer en la esquina inferior derecha haciendo el *plurg* al presionarlo.

## Restricción física
- Grilla pixel-art nítida (`image-rendering: pixelated`, `shape-rendering="crispEdges"` en todos los SVG).
- Cero esquinas redondeadas: `border-radius: 0` en todo el documento.
- Cero sombras difusas, cero degradados suaves, cero efecto vidrio.

## Color
Paleta fija de alto contraste:
- Fondo vacío: `#000000`
- Tarjeta reproductor Spotify 8-bit: `#121212` con borde `4px solid #FFFFFF` y separadores `#2C2C2C`
- Verde Spotify 8-bit (Play, progreso, volumen, Like activo, pestaña activa): `#1DB954` (hover `#1ED760`)
- Tarjeta de letra / grilla Dark World: `#241740`
- Texto principal: `#FFFFFF`
- Texto secundario y metadatos: `#B0B0C0`
- Botones RPG / cues (`[Instrumental épica]`): `#FF7F27` y `#FFFF00`
- Corazón SOUL / alertas de error: `#FF0000`
- Acento romántico puntual: `#FF5CA8`

## Tipografía
Máximo dos familias pixel con soporte completo de español (`áéíóúñ¡¿`):
- `Press Start 2P`: etiquetas HUD, tiempos, botones clave y cues `[...]`.
- `Pixelify Sans` (pesos `400`, `500`, `700`): diálogos de Lancer, título largo de la canción, letra, dedicatoria y guía de Spotify.
- Respaldo: `monospace`.

## Sprites, decoración y sonidos propios
- `assets/deco/black-hole.jpg`: portada principal cuadrada del reproductor Spotify 8-bit.
- `assets/deco/guitar-8bit.jpg` y `assets/deco/cd-8bit.jpg`: decoración lateral de la portada con `mix-blend-mode: lighten`.
- `assets/deco/spoti-8bit.jpg`: ícono pixel-art en la barra superior y en `GUARDAR EN SPOTIFY`.
- `assets/deco/lancer-spin.gif`: anfitrión del Acto 1 y easter egg en la esquina inferior derecha del Acto 2 (dispara `lancer-splat.mp3` al tocarlo).
- `assets/sprites/sprite_{feliz,enamorado,shy,neutro,cantando}.jpeg`: avatar mini junto a `Kenshia` (se sincroniza al reproducir) y sprite interactivo grande en `DEDICATORIA`.
- Sonidos en `assets/sfx/`: `lancer-talk.mp3` (voz de Lancer), `lancer-splat.mp3` (plurg/splat) y `voz_blip.mp3` (voz propia para dedicatoria y sprites). Control `VOZ: ON/OFF` en el HUD.

## Prohibido
- `border-radius` distinto de `0`.
- Degradados morados o azules, `radial-gradient`, halos o brillos.
- `box-shadow` difuminado y `backdrop-filter`.
- Emojis Unicode en la interfaz (usar únicamente SVG pixel-art con `shape-rendering="crispEdges"`).
- Fuentes `Inter`, `Roboto` o `Poppins`.
- Fallbacks silenciosos en JavaScript.
