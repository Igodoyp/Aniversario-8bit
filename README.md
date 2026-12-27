# Edición Aniversario // SAVE FILE 8-bit

Página web estilo **Deltarune / Undertale** para escuchar, leer la dedicatoria, seguir la letra y descargar la canción de aniversario.

Ya integra los **5 sprites propios** (`assets/sprites/*.jpeg`) y el **sonido tipo Undertale** (`assets/sfx/voz_blip.mp3`) traídos desde `for_her`. La carpeta `aniversario-emo-cd` se mantuvo intacta como respaldo y `for her` no fue modificado.

## 1. Personalizar la página (`config.js`, `audio/`, `assets/`)

1. Copia tu canción final en:
   - `audio/cancion.mp3` (recomendado: **320 kbps CBR** con tags ID3).
   - *(Opcional)* Si también quieres ofrecer descarga WAV, copia `audio/cancion.wav` y pon `"./audio/cancion.wav"` en `audioWavPath` dentro de `config.js`.
2. *(Opcional)* Si quieres mostrar portada cuadrada en la esquina superior izquierda del escenario, guárdala en `assets/portada.jpg` y cambia `coverImagePath` en `config.js`. Si queda en `""`, el escenario destaca solo tus sprites.
3. *(Opcional)* Para mostrar una foto de ustedes en el retrato del panel **DEDICATORIA**, guárdala en `assets/foto-nosotros.jpg` y actualiza `couplePhotoPath` en `config.js`. Si queda en `""`, aparece tu sprite enamorado; con foto incluye un botón **8-BIT / REAL**.
4. Abre [`config.js`](./config.js) y edita:
   - `spriteLines` (frases cortas que dice tu personaje al tocarlo en `ESCUCHAR`)
   - `dedicationHeading` y `dedicationText`
   - `lyrics` (mantén una copia sincronizada en `letra.txt`)
   - `credits` y `saveFlavorText`
5. Control de voz Undertale: el botón **VOZ** del HUD activa o silencia `voz_blip.mp3` independientemente de la música (si silencias la música con el parlante, también se silencia la voz).

## 2. Etiquetar el MP3 con Mp3tag (clave para Spotify Local Files)

Antes de subir `audio/cancion.mp3`:
1. Abre **Mp3tag** (gratis en Windows).
2. Arrastra `cancion.mp3` y llena: **Título**, **Artista** (`Kenshia`), **Álbum** (ej. *Edición Aniversario*), **Año** (`2026`), **Pista** (`1`).
3. Arrastra tu portada al cuadro de carátula y guarda (**Ctrl + S**).
4. Así, cuando ella cargue el archivo en **Archivos locales** de Spotify, aparecerá con nombre y portada real.

## 3. Probar en local (PowerShell)

Desde `C:\Users\godoy\Antigravity\aniversario-8bit`:

```powershell
npx serve .
```

O con Python:

```powershell
python -m http.server 8080
```

## 4. Detector anti-IA (`Impeccable`)

Después de cualquier cambio visual, ejecuta:

```powershell
npx --yes impeccable detect .
```

## 5. Publicar en GitHub (privado) + Vercel

1. Crea un repositorio **privado** nuevo en GitHub (ej. `aniversario-8bit`).
2. Sube el proyecto (el `.gitignore` excluye basura local, `ESTADO-PROYECTO.md` y capturas de `salidas/`).
   - *Nota de peso:* un MP3 320 kbps pesa ~8-12 MB, ideal para GitHub y Vercel. Si no necesitas WAV en la web, deja `audioWavPath: ""`.
3. En Vercel, importa el repo privado y haz **Deploy** (sitio estático, sin build command).
   - `vercel.json` agrega `X-Robots-Tag: noindex, nofollow`.
   - `.vercelignore` evita publicar archivos internos (`AGENTS.md`, `DESIGN.md`, `salidas`, etc.).
   - El MP3 se sirve sin `Content-Disposition: attachment` para que funcione el streaming en iPhone (Safari) y Android (Chrome).
4. Prueba la URL final desde un celular antes del **30 · 12 · 2026**.
