/**
 * CONFIGURACIÓN ÚNICA DEL REGALO — Edita solo este archivo para personalizar
 * la experiencia en 2 actos: Intro Deltarune con Lancer -> Spotify 8-bit.
 */
window.SONG_CONFIG = {
  // Datos principales del single
  songTitle: "No hay combinación de palabras que le hagan justicia a mi obsesión por ti y por eso te hice una canción",
  artistName: "Kenshia",
  editionLabel: "ANIVERSARIO 2026",
  anniversaryDate: "30 · 12 · 2026",
  catalogNumber: "ANIV-001",

  // Rutas de audio (relativas a index.html)
  audioMp3Path: "./audio/cancion.mp3",
  // Deja "" para ocultar el botón de descarga WAV.
  audioWavPath: "",
  // Sonidos de diálogo y efectos
  voiceBlipPath: "./assets/sfx/voz_blip.mp3",
  voiceBlipVolume: 0.85,
  lancerTalkPath: "./assets/sfx/lancer-talk.mp3",
  // Volumen de la voz de Lancer al hablar (0.05 a 1.5; default 0.42)
  lancerTalkVolume: 0.42,
  lancerSplatPath: "./assets/sfx/lancer-splat.mp3",
  // Volumen inicial de la canción (0 a 1; default 0.8 = 80%)
  defaultMusicVolume: 0.8,
  // Nombre base del archivo que se descargará (sin extensión)
  downloadFilenameBase: "kenshia-aniversario",

  // Portada principal del reproductor Spotify 8-bit (Black Hole)
  coverImagePath: "./assets/deco/black-hole.jpg",
  coverAltText: "Portada agujero negro pixel-art",

  // Acto 1: Guion interactivo estilo Deltarune con Lancer (basado en lancer dialogues.txt)
  introScript: {
    openingLine: "¡Alto ahí, payasita lujosa! ¡Ho ho ho! ¡Feliz Navidad! ...espera, no. ¡Aniversario!",
    openingNarrator: "La moto de Lancer en realidad es solo una bicicleta en llamas.",
    startBtnLabel: "HABLAR CON LANCER",
    steps: [
      {
        text: "¡Bueno, que me volteen los panqueques! Me dieron la MUY MALVADA y profesionalísima labor de presentarte un regalo increíble justo entre rebanadas de pizza.",
        narrator: "Lancer mira fijamente la pizza del local mientras cambia de marcha al azar.",
        nextLabel: "SIGUIENTE"
      },
      {
        text: "Tu pololo me pidió que lo presente por él. Dijo que esta canción te iba a hacer sentir toda redondita y suavecita... ¡como una buena masa a la piedra! ¡Qué horror! ¡Digo, qué lindo!",
        narrator: "¡Oh! ¡Haces que sus sentimientos hagan caballitos!",
        nextLabel: "SIGUIENTE"
      },
      {
        text: "¡Prepárate para el poder de los VERDADEROS chicos malos! ¡Traje hasta un balde por si lloras de emoción en el local, porque aquí tampoco me dejan ensuciar!",
        narrator: "Lancer está pensando en papas fritas... y en ese último trozo de pizza.",
        nextLabel: "¿Y LA CANCIÓN...?"
      },
      {
        text: "¡Oh! ¡Cierto! ¡Estaba tan emocionado que casi olvido el regalo! ¡Rápido, aprieta aquí para escuchar la canción antes de que se enfríe la pizza... o de que me la coma yo!",
        narrator: "¡Cuidado! Está potenciado por el poder de la amistad y del queso derretido."
      }
    ],
    fakeBtnLabel: "APRIETA AQUÍ PARA ESCUCHAR LA CANCIÓN",
    // Pausa cómica en ms tras apretar el botón chistoso (0.61s del splat + ~0.8s de silencio)
    prankPauseMs: 1400,
    prankLine: "¡UPS! ¡Ji ji! ¡Soy dichosamente ignorante! Ese era mi botón de sonido chistoso... ¡Ya, ya, rápido antes de que se enfríe la pizza! ¡Este SÍ es el verdadero, lo prometo!",
    prankNarrator: "¡Basta! ¡Su personalidad se está volviendo demasiado profunda!",
    realBtnLabel: "ESTE SÍ: ESCUCHAR LA CANCIÓN",
    extraSplatBtnLabel: "OTRO PLURG",
    extraSplatReactions: [
      "¡JAJA! ¡OTRA VEZ! ¡Oye, se va a enfriar la pizza!",
      "¡CAVA, CAVA, CAVA! ¡Encontré oro chistoso... y orégano!",
      "¡Oh, qué melodía tan hermosa! ...bueno, la canción de verdad es mejor.",
      "¡Rápido, escucha el regalo real antes de que me quede sin bencina o sin pizza!"
    ]
  },

  // Tus 5 sprites propios (fondo negro #000000, pixel-art nítido)
  sprites: {
    feliz: "./assets/sprites/sprite_feliz.jpeg",
    enamorado: "./assets/sprites/sprite_enamorado.jpeg",
    shy: "./assets/sprites/sprite_shy.jpeg",
    neutro: "./assets/sprites/sprite_neutro.jpeg",
    cantando: "./assets/sprites/sprite_cantando.jpeg"
  },

  // Frases cortas al tocar tu sprite en DEDICATORIA
  spriteLines: {
    feliz: "Gracias por abrir este regalo. ¡Dale play cuando quieras!",
    cantando: "Cantando esta canción solo para ti...",
    enamorado: "No hay combinación de palabras que alcance, pero al menos tengo esta canción.",
    shy: "La grabé pensando en ti todo el rato... no me mires tanto.",
    neutro: "Cuando quieras volver a escucharla, solo dale play."
  },

  // Easter egg de Lancer en la esquina inferior derecha (al presionarlo suena el plurg/splat)
  lancerEasterEgg: {
    gifPath: "./assets/deco/lancer-spin.gif",
    lines: [
      "¡Ho ho ho! ¡Soné como un Viejito Pascuero bebé, pero en versión ruda!",
      "¡Oh, qué canción tan hermosa! ¡Hace que mis sentimientos hagan caballitos!",
      "¡CAVA, CAVA, CAVA! ¡Creo que encontré oro de aniversario!",
      "Lancer está pensando en pizza... y en lo linda que es esta canción.",
      "¡Basta! ¡Mi personalidad se está volviendo demasiado profunda!",
      "Ya no soy un chico malo... ¡soy del Club de Fans de Este Aniversario!",
      "¡Dulces caballitos! Mi moto se está quedando sin bencina...",
      "¿Que si me gusta la canción? ¡Ji ji! ¡Soy dichosamente ignorante... pero SÍ!",
      "¡Me siento todo redondito y suavecito escuchando esto! ¡Qué horror! (Qué lindo.)",
      "¡Adiós, perdedores! ¡Tengo que volver a casa antes de la cena! ...mentira, aquí me quedo."
    ]
  },

  // Foto de ustedes opcional para el retrato de la caja de diálogo:
  // si queda "", se usa tu sprite enamorado.
  couplePhotoPath: "",
  couplePhotoAlt: "Foto nuestra",

  // Dedicatoria estilo caja de diálogo RPG
  dedicationHeading: "Para ti,",
  dedicationText:
    "Hace un tiempo me dieron ganas de hacerte una canción. Una de las cosas que más me atrae de ti es tu gusto por el arte y lo mucho que sabes de música, y pensé que algún día debía de hacerte una canción si o si, y ese día llegó! Durante el proceso intenté plasmar lo que siento por ti de forma mas detallada a través de la música, y lograr una canción que suene a ti. Para mí, tu suenas así :3",

  // Frase de guardado al pie de la página
  saveFlavorText: "El sonido de esta canción te llena de determinación.",

  // Nota al pie sobre el lanzamiento en Spotify
  spotifyNote: "Pronto disponible en Spotify. Mientras tanto, es toda tuya aquí.",

  // Letra real por estrofas (sincronizada con letra.txt; usa \n para saltos de línea)
  lyrics: [
    "Verte se siente tan bien\nTu calor quema mi piel",
    "Envidio el sol que puede ver\nTus ojos abrirse al despertar\nQuisiera ser tu sombra y\nAcompañarte al caminar",
    "Un año es mucho más de lo que pensé\nPara ser solo un sueño\nUn año es poco y nunca bastará\nPara curar mi sed",
    "Verte se siente tan bien que duele, que duele\nTu calor quema mi piel (uwooo uwooo)\nNo sé que debo hacer conmigo, contigo\nNo paro de caer (uwooo uwooo)",
    "Que envidia da tu espejo que\nPuede apreciar tu figura\nQuiero ser como tú reloj\nDejar pasar el tiempo viéndonos",
    "Un año es mucho más de lo que pensé\nPara ser solo un sueño\nUn año es poco y nunca bastará\nPara curar mi sed",
    "Verte se siente tan bien que duele, que duele\nTu calor quema mi piel (uwooo uwooo)\nNo sé que debo hacer conmigo, contigo\nNo paro de caer (uwooo uwooo)",
    "[Instrumental épica]",
    "Un año es mucho más de lo que pensé\nPara ser solo un sueño",
    "Un año es mucho más de lo que pensé\nPara ser solo un sueño\nUn año es poco y nunca bastará\nPara saciar mi sed",
    "Verte se siente tan bien\nTu calor quema mi piel\nNo sé que debo hacer\nNo paro de caer"
  ]
};
