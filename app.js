(function () {
  "use strict";

  const configErrorEl = document.getElementById("config-error");
  const cfg = window.SONG_CONFIG;

  function showBox(el, message, isError) {
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
    if (isError === true) {
      el.classList.add("is-error");
    } else if (isError === false) {
      el.classList.remove("is-error");
    }
  }

  function hideBox(el) {
    if (!el) return;
    el.hidden = true;
    el.textContent = "";
    el.classList.remove("is-error");
  }

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el && typeof value === "string") {
      el.textContent = value;
    }
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) {
      return "0:00";
    }
    const total = Math.floor(seconds);
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return mins + ":" + String(secs).padStart(2, "0");
  }

  function requireNonEmptyString(value, fieldName) {
    if (typeof value !== "string" || value.trim() === "") {
      throw new Error("Falta completar `" + fieldName + "` en config.js.");
    }
    return value.trim();
  }

  if (!cfg || typeof cfg !== "object") {
    showBox(
      configErrorEl,
      "No se encontró window.SONG_CONFIG en config.js. Verifica que config.js esté junto a index.html y no tenga errores de sintaxis.",
      true
    );
    return;
  }

  const REQUIRED_MOODS = ["feliz", "enamorado", "shy", "neutro", "cantando"];
  const MOOD_CYCLE = ["feliz", "enamorado", "shy", "cantando", "neutro"];
  const MOOD_LABELS = {
    feliz: "Personaje feliz",
    enamorado: "Personaje enamorado",
    shy: "Personaje tímido",
    cantando: "Personaje cantando",
    neutro: "Personaje neutro"
  };

  let songTitle;
  let artistName;
  let audioMp3Path;
  let downloadBase;
  let coverImagePath;
  let dedicationText;
  const spriteMap = {};

  try {
    songTitle = requireNonEmptyString(cfg.songTitle, "songTitle");
    artistName = requireNonEmptyString(cfg.artistName, "artistName");
    audioMp3Path = requireNonEmptyString(cfg.audioMp3Path, "audioMp3Path");
    downloadBase = requireNonEmptyString(cfg.downloadFilenameBase, "downloadFilenameBase");
    coverImagePath = requireNonEmptyString(cfg.coverImagePath, "coverImagePath");
    dedicationText = requireNonEmptyString(cfg.dedicationText, "dedicationText");

    if (!cfg.sprites || typeof cfg.sprites !== "object") {
      throw new Error("Falta el objeto `sprites` en config.js.");
    }
    REQUIRED_MOODS.forEach(function (mood) {
      spriteMap[mood] = requireNonEmptyString(cfg.sprites[mood], "sprites." + mood);
    });
  } catch (err) {
    showBox(configErrorEl, err.message, true);
    return;
  }

  document.title = songTitle + " | " + artistName;
  setText("edition-label", cfg.editionLabel || "ANIVERSARIO 2026");
  setText("catalog-number", cfg.catalogNumber || "");
  setText("anniversary-date", cfg.anniversaryDate || "");
  setText("artist-name", artistName);
  setText("song-title", songTitle);
  setText("dedication-heading", cfg.dedicationHeading || "Para ti,");
  setText("spotify-note", cfg.spotifyNote || "");

  const flavorText =
    typeof cfg.saveFlavorText === "string" && cfg.saveFlavorText.trim() !== ""
      ? cfg.saveFlavorText.trim()
      : "El sonido de esta canción te llena de determinación.";
  setText("save-flavor", "* (" + flavorText + ")");

  // Portada principal (Black Hole)
  const coverImg = document.getElementById("cover-image");
  if (coverImg) {
    coverImg.src = coverImagePath;
    coverImg.alt =
      typeof cfg.coverAltText === "string" && cfg.coverAltText.trim() !== ""
        ? cfg.coverAltText.trim()
        : "Portada de " + songTitle;
    coverImg.addEventListener("error", function () {
      showBox(
        configErrorEl,
        "No se pudo cargar la portada en \"" + coverImagePath + "\".",
        true
      );
    });
  }

  const audio = document.getElementById("audio-player");
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Motor multi-sonido (voz_blip, lancer-talk, lancer-splat) ----------
  const sfxBtn = document.getElementById("sfx-btn");
  const sfxLabel = document.getElementById("sfx-label");
  const sfxOnSvg = document.getElementById("sfx-on-svg");
  const sfxOffSvg = document.getElementById("sfx-off-svg");

  const isHttp =
    window.location.protocol === "http:" || window.location.protocol === "https:";
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  let sharedCtx = null;
  let silentUnlocked = false;

  function getAudioContext() {
    if (!isHttp || !AudioCtx) return null;
    if (!sharedCtx) {
      try {
        sharedCtx = new AudioCtx();
      } catch (err) {
        sharedCtx = null;
      }
    }
    return sharedCtx;
  }

  function unlockAudioContext() {
    const ctx = getAudioContext();
    if (ctx) {
      if (ctx.state === "suspended") {
        ctx.resume().catch(function () {});
      }
      if (!silentUnlocked) {
        silentUnlocked = true;
        try {
          const buf = ctx.createBuffer(1, 1, 22050);
          const src = ctx.createBufferSource();
          src.buffer = buf;
          src.connect(ctx.destination);
          src.start(0);
        } catch (err) {
          // Algunos navegadores ignoran el buffer silencioso si aún no hay gesto válido.
        }
      }
    }
    ignacioVoice.decodeIfReady();
    lancerVoice.decodeIfReady();
    lancerSplat.decodeIfReady();
  }

  let sfxEnabled = true;

  function createSoundPlayer(path, baseGain, minIntervalMs, ignoreSongMute) {
    const cleanPath = typeof path === "string" ? path.trim() : "";
    let available = cleanPath !== "";
    let rawArrayBuffer = null;
    let decodedBuffer = null;
    let fetchStarted = false;
    let decodeStarted = false;
    let lastPlayedAt = 0;
    const htmlPool = [];
    let poolIndex = 0;

    function initHtmlPool() {
      if (htmlPool.length > 0 || !available) return;
      for (let i = 0; i < 4; i += 1) {
        const el = new Audio(cleanPath);
        el.preload = "auto";
        el.addEventListener("error", function () {
          showBox(
            configErrorEl,
            "No se pudo cargar el sonido \"" + cleanPath + "\".",
            true
          );
        });
        htmlPool.push(el);
      }
    }

    function decodeIfReady() {
      if (!available || decodedBuffer || decodeStarted || !rawArrayBuffer) return;
      const ctx = getAudioContext();
      if (!ctx) return;
      decodeStarted = true;
      ctx
        .decodeAudioData(rawArrayBuffer.slice(0))
        .then(function (audioBuffer) {
          decodedBuffer = audioBuffer;
        })
        .catch(function (err) {
          available = false;
          showBox(
            configErrorEl,
            "No se pudo decodificar el sonido \"" + cleanPath + "\" (" + err.message + ").",
            true
          );
        });
    }

    function preload() {
      if (!available || fetchStarted) return;
      fetchStarted = true;
      if (isHttp && AudioCtx) {
        fetch(cleanPath)
          .then(function (res) {
            if (!res.ok) throw new Error("HTTP " + res.status);
            return res.arrayBuffer();
          })
          .then(function (buf) {
            rawArrayBuffer = buf;
            decodeIfReady();
          })
          .catch(function (err) {
            available = false;
            showBox(
              configErrorEl,
              "No se pudo cargar el sonido \"" + cleanPath + "\" (" + err.message + ").",
              true
            );
          });
      } else {
        initHtmlPool();
      }
    }

    function play() {
      if (!available || !sfxEnabled) return;
      if (!ignoreSongMute && audio && audio.muted) return;

      const now = performance.now();
      if (minIntervalMs > 0 && now - lastPlayedAt < minIntervalMs) {
        return;
      }
      lastPlayedAt = now;

      preload();
      decodeIfReady();
      const volume =
        audio && !audio.paused && !ignoreSongMute
          ? Math.min(1, baseGain * 0.78)
          : Math.min(1, baseGain);

      const ctx = getAudioContext();
      if (ctx && decodedBuffer) {
        if (ctx.state === "suspended") {
          ctx.resume().catch(function () {});
        }
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        source.buffer = decodedBuffer;
        gain.gain.value = volume;
        source.connect(gain);
        gain.connect(ctx.destination);
        source.start(0);
        return;
      }

      if (htmlPool.length === 0) initHtmlPool();
      if (htmlPool.length > 0) {
        const player = htmlPool[poolIndex];
        poolIndex = (poolIndex + 1) % htmlPool.length;
        try {
          player.currentTime = 0;
          player.volume = volume;
          const p = player.play();
          if (p && typeof p.catch === "function") p.catch(function () {});
        } catch (err) {
          // Navegador bloqueó reproducción previa a un gesto del usuario.
        }
      }
    }

    return { preload: preload, decodeIfReady: decodeIfReady, play: play };
  }

  const rawVoiceVol = Number(cfg.voiceBlipVolume);
  const voiceBaseVol =
    Number.isFinite(rawVoiceVol) && rawVoiceVol >= 0.1 && rawVoiceVol <= 1.5
      ? rawVoiceVol
      : 0.85;
  const rawLancerTalkVol = Number(cfg.lancerTalkVolume);
  const lancerTalkVol =
    Number.isFinite(rawLancerTalkVol) && rawLancerTalkVol >= 0.05 && rawLancerTalkVol <= 1.5
      ? rawLancerTalkVol
      : 0.42;

  const ignacioVoice = createSoundPlayer(cfg.voiceBlipPath, voiceBaseVol, 42, false);
  const lancerVoice = createSoundPlayer(cfg.lancerTalkPath, lancerTalkVol, 45, true);
  const lancerSplat = createSoundPlayer(cfg.lancerSplatPath, 0.95, 0, true);

  // Pre-descarga inmediata para cero lag en el primer toque en iPhone
  ignacioVoice.preload();
  lancerVoice.preload();
  lancerSplat.preload();

  document.addEventListener("touchend", unlockAudioContext, { once: true });
  document.addEventListener("pointerdown", unlockAudioContext, { once: true });
  document.addEventListener("keydown", unlockAudioContext, { once: true });

  function updateSfxButton() {
    if (!sfxBtn || !sfxOnSvg || !sfxOffSvg) return;
    sfxBtn.classList.toggle("is-on", sfxEnabled);
    sfxBtn.setAttribute("aria-pressed", String(sfxEnabled));
    sfxBtn.setAttribute(
      "aria-label",
      sfxEnabled ? "Silenciar sonido de diálogo" : "Activar sonido de diálogo"
    );
    sfxOnSvg.hidden = !sfxEnabled;
    sfxOffSvg.hidden = sfxEnabled;
    if (sfxLabel) {
      sfxLabel.textContent = sfxEnabled ? "VOZ: ON" : "VOZ: OFF";
    }
  }

  updateSfxButton();
  if (sfxBtn) {
    sfxBtn.addEventListener("click", function () {
      sfxEnabled = !sfxEnabled;
      updateSfxButton();
      if (sfxEnabled) {
        unlockAudioContext();
        ignacioVoice.play();
      }
    });
  }

  // ---------- Typewriter reutilizable (50ms estilo Deltarune / Undertale) ----------
  function createTypewriter(targetEl, soundPlayer, options) {
    const opts = options || {};
    let timerId = null;
    let currentText = "";
    let isComplete = false;

    function shouldBlip(ch) {
      if (ch === " " || ch === "\n" || ch === "\t") return false;
      if (/[.,!?…·;:()[\]¡¿]/.test(ch)) return false;
      return true;
    }

    function stop(showFull) {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
      if (showFull && targetEl) {
        targetEl.textContent = currentText;
        isComplete = true;
        if (typeof opts.onComplete === "function") opts.onComplete();
      }
      if (typeof opts.onStateChange === "function") {
        opts.onStateChange(timerId !== null, isComplete);
      }
    }

    function start(text, withAudio) {
      if (!targetEl) return;
      currentText = String(text || "");
      stop(false);
      isComplete = false;

      if (prefersReducedMotion) {
        targetEl.textContent = currentText;
        isComplete = true;
        if (typeof opts.onComplete === "function") opts.onComplete();
        if (typeof opts.onStateChange === "function") opts.onStateChange(false, true);
        return;
      }

      const chars = Array.from(currentText);
      let idx = 0;
      targetEl.textContent = "";
      if (typeof opts.onStateChange === "function") opts.onStateChange(true, false);

      timerId = window.setInterval(function () {
        if (idx < chars.length) {
          const ch = chars[idx];
          idx += 1;
          targetEl.textContent += ch;
          if (withAudio && soundPlayer && shouldBlip(ch)) {
            soundPlayer.play();
          }
        } else {
          stop(true);
        }
      }, 50);
    }

    return {
      start: start,
      stop: stop,
      isRunning: function () {
        return timerId !== null;
      },
      resetDone: function () {
        isComplete = false;
      }
    };
  }

  // ---------- Referencias de los 2 actos ----------
  const introStage = document.getElementById("intro-stage");
  const appStage = document.getElementById("app-stage");
  const lancerCorner = document.getElementById("lancer-corner");
  const skipIntroBtn = document.getElementById("skip-intro-btn");
  const replayIntroBtn = document.getElementById("replay-intro-btn");

  function enterSongView(autoPlay) {
    introTypewriter.stop(false);
    clearPrankRevealTimer();
    if (splatTimer !== null) {
      window.clearTimeout(splatTimer);
      splatTimer = null;
    }
    introStage.hidden = true;
    appStage.hidden = false;
    if (lancerCorner) lancerCorner.hidden = false;
    window.scrollTo({ top: 0, behavior: "auto" });

    if (autoPlay && !audioFailed) {
      audio.play().catch(function () {
        // Si el navegador bloquea autoplay, el botón Play queda listo.
      });
    }
  }

  function showIntroView() {
    clearPrankRevealTimer();
    if (audio && !audio.paused) {
      audio.pause();
    }
    appStage.hidden = true;
    if (lancerCorner) lancerCorner.hidden = true;
    introStage.hidden = false;
    setIntroStep(0, false);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  // ---------- ACTO 1: INTRO DELTARUNE CON LANCER ----------
  const introScript =
    cfg.introScript && typeof cfg.introScript === "object" ? cfg.introScript : {};
  const introOpeningLine =
    typeof introScript.openingLine === "string"
      ? introScript.openingLine
      : "¡Alto ahí, payasita lujosa! ¡Ho ho ho!";
  const introOpeningNarrator =
    typeof introScript.openingNarrator === "string"
      ? introScript.openingNarrator
      : "";
  const introSteps =
    Array.isArray(introScript.steps) && introScript.steps.length > 0
      ? introScript.steps.map(function (item) {
          if (typeof item === "string") {
            return { text: item, narrator: "", nextLabel: "SIGUIENTE" };
          }
          return {
            text: String(item.text || ""),
            narrator: String(item.narrator || ""),
            nextLabel: String(item.nextLabel || "SIGUIENTE")
          };
        })
      : [
          {
            text: "¡Bueno, que me volteen los panqueques! Me dieron la labor de presentarte un regalo increíble.",
            narrator: "Lancer cambia de marcha al azar para parecer competente.",
            nextLabel: "SIGUIENTE"
          }
        ];
  const introPrankLine =
    typeof introScript.prankLine === "string"
      ? introScript.prankLine
      : "¡UPS! ¡Ji ji! ¡Ese era mi botón de sonido chistoso! ¡Este SÍ es el verdadero!";
  const introPrankNarrator =
    typeof introScript.prankNarrator === "string"
      ? introScript.prankNarrator
      : "";
  const extraSplatReactions =
    Array.isArray(introScript.extraSplatReactions) &&
    introScript.extraSplatReactions.length > 0
      ? introScript.extraSplatReactions.map(String)
      : ["¡JAJA! ¡OTRA VEZ!"];

  setText("intro-start-label", introScript.startBtnLabel || "HABLAR CON LANCER");
  setText(
    "intro-fake-label",
    introScript.fakeBtnLabel || "APRIETA AQUÍ PARA ESCUCHAR LA CANCIÓN"
  );
  setText(
    "intro-real-label",
    introScript.realBtnLabel || "ESTE SÍ: ESCUCHAR LA CANCIÓN"
  );
  setText(
    "intro-extra-splat-label",
    introScript.extraSplatBtnLabel || "OTRO PLURG"
  );

  const introTextEl = document.getElementById("intro-text");
  const introNarratorEl = document.getElementById("intro-narrator");
  const introTapHint = document.getElementById("intro-tap-hint");
  const introDialogueBox = document.getElementById("intro-dialogue-box");
  const introLancerFrame = document.getElementById("intro-lancer-frame");
  const introSplatBadge = document.getElementById("intro-splat-badge");
  const introStartBtn = document.getElementById("intro-start-btn");
  const introNextBtn = document.getElementById("intro-next-btn");
  const introNextLabel = document.getElementById("intro-next-label");
  const introFakeBtn = document.getElementById("intro-fake-btn");
  const introRealBtn = document.getElementById("intro-real-btn");
  const introExtraSplatBtn = document.getElementById("intro-extra-splat-btn");

  const introTypewriter = createTypewriter(introTextEl, lancerVoice, {
    onStateChange: function (running) {
      if (introTapHint) introTapHint.hidden = !running;
    }
  });

  let introStep = 0;
  let splatTimer = null;
  let prankRevealTimer = null;
  let extraSplatIdx = 0;

  const rawPrankPause = Number(introScript.prankPauseMs);
  const prankPauseMs =
    Number.isFinite(rawPrankPause) && rawPrankPause >= 0 && rawPrankPause <= 4000
      ? rawPrankPause
      : 1400;

  function clearPrankRevealTimer() {
    if (prankRevealTimer !== null) {
      window.clearTimeout(prankRevealTimer);
      prankRevealTimer = null;
    }
  }

  function setNarrator(line) {
    if (!introNarratorEl) return;
    const clean = String(line || "").trim();
    if (clean === "") {
      introNarratorEl.hidden = true;
      introNarratorEl.textContent = "";
    } else {
      introNarratorEl.hidden = false;
      introNarratorEl.textContent = "* (" + clean + ")";
    }
  }

  function triggerIntroSplatVisual() {
    if (introLancerFrame) {
      introLancerFrame.classList.remove("is-splatted");
      void introLancerFrame.offsetWidth;
      introLancerFrame.classList.add("is-splatted");
    }
    if (introSplatBadge) introSplatBadge.hidden = false;

    if (splatTimer !== null) window.clearTimeout(splatTimer);
    splatTimer = window.setTimeout(function () {
      if (introSplatBadge) introSplatBadge.hidden = true;
      if (introLancerFrame) introLancerFrame.classList.remove("is-splatted");
      splatTimer = null;
    }, 1100);
  }

  function setIntroStep(step, withAudio) {
    clearPrankRevealTimer();
    introStep = step;
    const totalSteps = introSteps.length;
    introStartBtn.hidden = step !== 0;
    introNextBtn.hidden = !(step >= 1 && step < totalSteps);
    introFakeBtn.hidden = step !== totalSteps;
    introRealBtn.hidden = step !== totalSteps + 1;
    if (introExtraSplatBtn) {
      introExtraSplatBtn.hidden = step !== totalSteps + 1;
    }
    if (introSplatBadge && step < totalSteps + 1) {
      introSplatBadge.hidden = true;
    }
    if (introLancerFrame) {
      introLancerFrame.classList.remove("is-splatted");
    }

    if (step === 0) {
      introTypewriter.stop(false);
      introTextEl.textContent = introOpeningLine;
      setNarrator(introOpeningNarrator);
      if (introTapHint) introTapHint.hidden = true;
    } else if (step >= 1 && step <= totalSteps) {
      const current = introSteps[step - 1];
      setNarrator(current.narrator);
      if (introNextLabel) {
        introNextLabel.textContent = current.nextLabel || "SIGUIENTE";
      }
      introTypewriter.start(current.text, withAudio);
    } else {
      setNarrator(introPrankNarrator);
      introTypewriter.start(introPrankLine, withAudio);
    }
  }

  setIntroStep(0, false);

  introDialogueBox.addEventListener("click", function () {
    if (introTypewriter.isRunning()) {
      introTypewriter.stop(true);
    }
  });

  introStartBtn.addEventListener("click", function () {
    unlockAudioContext();
    lancerVoice.play();
    setIntroStep(1, true);
  });

  introNextBtn.addEventListener("click", function () {
    unlockAudioContext();
    if (introTypewriter.isRunning()) {
      introTypewriter.stop(true);
      return;
    }
    lancerVoice.play();
    setIntroStep(introStep + 1, true);
  });

  introFakeBtn.addEventListener("click", function () {
    unlockAudioContext();
    clearPrankRevealTimer();
    if (introTypewriter.isRunning()) {
      introTypewriter.stop(true);
    }
    introFakeBtn.hidden = true;
    introRealBtn.hidden = true;
    if (introExtraSplatBtn) introExtraSplatBtn.hidden = true;
    if (introTapHint) introTapHint.hidden = true;

    lancerSplat.play();
    triggerIntroSplatVisual();
    introTextEl.textContent = "...";
    setNarrator("...");

    const delay = prefersReducedMotion ? 0 : prankPauseMs;
    if (delay === 0) {
      setIntroStep(introSteps.length + 1, true);
      return;
    }
    prankRevealTimer = window.setTimeout(function () {
      prankRevealTimer = null;
      setIntroStep(introSteps.length + 1, true);
    }, delay);
  });

  if (introExtraSplatBtn) {
    introExtraSplatBtn.addEventListener("click", function () {
      unlockAudioContext();
      clearPrankRevealTimer();
      introTypewriter.stop(false);
      lancerSplat.play();
      triggerIntroSplatVisual();

      const reaction =
        extraSplatReactions[extraSplatIdx % extraSplatReactions.length];
      extraSplatIdx += 1;

      if (prefersReducedMotion) {
        introTextEl.textContent = reaction;
        return;
      }
      introTextEl.textContent = "...";
      if (introTapHint) introTapHint.hidden = true;
      prankRevealTimer = window.setTimeout(function () {
        prankRevealTimer = null;
        introTypewriter.start(reaction, true);
      }, 700);
    });
  }

  introRealBtn.addEventListener("click", function () {
    unlockAudioContext();
    enterSongView(true);
  });

  if (skipIntroBtn) {
    skipIntroBtn.addEventListener("click", function () {
      unlockAudioContext();
      enterSongView(false);
    });
  }

  if (replayIntroBtn) {
    replayIntroBtn.addEventListener("click", function () {
      unlockAudioContext();
      lancerVoice.play();
      showIntroView();
    });
  }

  // ---------- Gestión de los 5 sprites propios ----------
  const miniSpriteBtn = document.getElementById("mini-sprite-btn");
  const miniSpriteImg = document.getElementById("mini-sprite-img");
  const spriteStageBtn = document.getElementById("sprite-stage-btn");
  const characterSpriteImg = document.getElementById("character-sprite");
  const spriteReactionTextEl = document.getElementById("sprite-reaction-text");
  const dedicationSpriteImg = document.getElementById("dedication-sprite-img");

  const spriteLines =
    cfg.spriteLines && typeof cfg.spriteLines === "object" ? cfg.spriteLines : {};
  const defaultSpriteLine =
    typeof spriteLines.feliz === "string" && spriteLines.feliz.trim() !== ""
      ? spriteLines.feliz.trim()
      : "Gracias por abrir este regalo. ¡Dale play cuando quieras!";

  if (spriteReactionTextEl) {
    spriteReactionTextEl.textContent = defaultSpriteLine;
  }
  const reactionTypewriter = createTypewriter(spriteReactionTextEl, ignacioVoice);

  if (dedicationSpriteImg) {
    dedicationSpriteImg.src = spriteMap.enamorado;
  }

  let currentMood = "feliz";
  let hasEverPlayed = false;
  let activeTabName = "letra";

  [miniSpriteImg, characterSpriteImg, dedicationSpriteImg].forEach(function (imgEl) {
    if (!imgEl) return;
    imgEl.addEventListener("error", function () {
      showBox(
        configErrorEl,
        "No se pudo cargar el sprite en \"" + imgEl.src + "\".",
        true
      );
    });
  });

  function setSprite(mood) {
    const safeMood = Object.prototype.hasOwnProperty.call(spriteMap, mood) ? mood : "feliz";
    currentMood = safeMood;
    const src = spriteMap[safeMood];
    const label = MOOD_LABELS[safeMood] || "Personaje pixelado";

    if (miniSpriteImg) {
      miniSpriteImg.src = src;
      miniSpriteImg.alt = label;
    }
    if (characterSpriteImg) {
      characterSpriteImg.src = src;
      characterSpriteImg.alt = label;
    }
    if (spriteStageBtn) {
      spriteStageBtn.classList.toggle(
        "is-singing",
        safeMood === "cantando" && audio && !audio.paused
      );
    }
  }

  function syncSpriteToContext() {
    if (audio && !audio.paused && activeTabName === "letra") {
      setSprite("cantando");
      return;
    }
    if (activeTabName === "dedicatoria") {
      setSprite("enamorado");
      return;
    }
    if (activeTabName === "spotify") {
      setSprite("shy");
      return;
    }
    setSprite(hasEverPlayed ? "neutro" : "feliz");
  }

  function cycleSprite(writeLine) {
    unlockAudioContext();
    const idx = MOOD_CYCLE.indexOf(currentMood);
    const nextMood = MOOD_CYCLE[(idx + 1) % MOOD_CYCLE.length];
    setSprite(nextMood);

    if (writeLine && spriteReactionTextEl) {
      const line =
        typeof spriteLines[nextMood] === "string" && spriteLines[nextMood].trim() !== ""
          ? spriteLines[nextMood].trim()
          : defaultSpriteLine;
      reactionTypewriter.start(line, true);
    } else {
      ignacioVoice.play();
    }
  }

  if (miniSpriteBtn) {
    miniSpriteBtn.addEventListener("click", function () {
      cycleSprite(activeTabName === "dedicatoria");
    });
  }
  if (spriteStageBtn) {
    spriteStageBtn.addEventListener("click", function () {
      cycleSprite(true);
    });
  }

  setSprite("feliz");

  // ---------- Dedicatoria con typewriter ----------
  const dedicationTextEl = document.getElementById("dedication-text");
  const dedicationClickArea = document.getElementById("dedication-click-area");
  const typewriterHint = document.getElementById("typewriter-hint");
  const replayDedicationBtn = document.getElementById("replay-dedication-btn");

  const dedicationTypewriter = createTypewriter(dedicationTextEl, ignacioVoice, {
    onStateChange: function (running, done) {
      if (typewriterHint) typewriterHint.hidden = !running;
      if (replayDedicationBtn) replayDedicationBtn.hidden = !done;
    }
  });

  let dedicationPlayedOnce = false;
  if (dedicationTextEl) {
    dedicationTextEl.textContent = dedicationText;
  }

  if (dedicationClickArea) {
    dedicationClickArea.addEventListener("click", function (event) {
      if (event.target === replayDedicationBtn) return;
      if (dedicationTypewriter.isRunning()) {
        dedicationTypewriter.stop(true);
      }
    });
  }

  if (replayDedicationBtn) {
    replayDedicationBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      unlockAudioContext();
      dedicationTypewriter.resetDone();
      dedicationTypewriter.start(dedicationText, true);
    });
  }

  // ---------- Foto de pareja opcional (8-BIT / REAL) ----------
  const portraitFrame = document.getElementById("portrait-frame");
  const couplePhotoCanvas = document.getElementById("couple-photo-canvas");
  const couplePhotoEmpty = document.getElementById("couple-photo-empty");
  const photoModeBtn = document.getElementById("photo-mode-btn");
  const couplePhotoPath =
    typeof cfg.couplePhotoPath === "string" ? cfg.couplePhotoPath.trim() : "";

  let couplePhotoImg = null;
  let isPixelMode = true;

  function renderPixelatedPortrait(imgEl, canvasEl) {
    const ctx = canvasEl.getContext("2d");
    if (!ctx) return false;
    const natW = imgEl.naturalWidth;
    const natH = imgEl.naturalHeight;
    if (!natW || !natH) return false;

    const side = Math.min(natW, natH);
    const sx = (natW - side) / 2;
    const sy = (natH - side) / 2;
    const grid = 48;

    canvasEl.width = grid;
    canvasEl.height = grid;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, grid, grid);
    ctx.drawImage(imgEl, sx, sy, side, side, 0, 0, grid, grid);
    return true;
  }

  function applyPhotoMode() {
    if (!couplePhotoImg || !couplePhotoCanvas || !photoModeBtn) return;
    if (isPixelMode && renderPixelatedPortrait(couplePhotoImg, couplePhotoCanvas)) {
      couplePhotoCanvas.hidden = false;
      couplePhotoImg.hidden = true;
      photoModeBtn.textContent = "8-BIT";
      photoModeBtn.setAttribute("aria-pressed", "true");
    } else {
      couplePhotoCanvas.hidden = true;
      couplePhotoImg.hidden = false;
      photoModeBtn.textContent = "REAL";
      photoModeBtn.setAttribute("aria-pressed", "false");
    }
  }

  if (portraitFrame && couplePhotoCanvas && couplePhotoEmpty && photoModeBtn) {
    if (couplePhotoPath !== "") {
      couplePhotoImg = document.createElement("img");
      couplePhotoImg.id = "couple-photo-img";
      couplePhotoImg.className = "portrait-media";
      couplePhotoImg.hidden = true;
      couplePhotoImg.alt = cfg.couplePhotoAlt || "Foto nuestra";

      couplePhotoImg.addEventListener("load", function () {
        couplePhotoEmpty.hidden = true;
        photoModeBtn.hidden = false;
        applyPhotoMode();
      });

      couplePhotoImg.addEventListener("error", function () {
        couplePhotoImg.hidden = true;
        couplePhotoCanvas.hidden = true;
        photoModeBtn.hidden = true;
        couplePhotoEmpty.hidden = false;
        showBox(
          configErrorEl,
          "No se pudo cargar la foto en \"" + couplePhotoPath + "\".",
          true
        );
      });

      portraitFrame.insertBefore(couplePhotoImg, couplePhotoCanvas);
      couplePhotoImg.src = couplePhotoPath;

      photoModeBtn.addEventListener("click", function () {
        ignacioVoice.play();
        isPixelMode = !isPixelMode;
        applyPhotoMode();
      });
    }
  }

  // ---------- Letra real (resalta [Instrumental épica]) ----------
  const lyricsContainer = document.getElementById("lyrics-container");
  if (lyricsContainer) {
    lyricsContainer.replaceChildren();
    const stanzas = Array.isArray(cfg.lyrics) ? cfg.lyrics : [];
    stanzas.forEach(function (stanza) {
      const text = String(stanza).trim();
      const p = document.createElement("p");
      if (/^\[.+\]$/.test(text)) {
        p.className = "lyric-cue";
      } else {
        p.className = "lyric-stanza";
      }
      p.textContent = text;
      lyricsContainer.appendChild(p);
    });
  }

  // ---------- Reproductor Spotify 8-bit ----------
  const playerCard = document.getElementById("player-card");
  const playBtn = document.getElementById("play-btn");
  const playSvg = document.getElementById("play-svg");
  const pauseSvg = document.getElementById("pause-svg");
  const restartBtn = document.getElementById("restart-btn");
  const loopBtn = document.getElementById("loop-btn");
  const likeBtn = document.getElementById("like-btn");
  const seekBar = document.getElementById("seek-bar");
  const muteBtn = document.getElementById("mute-btn");
  const volumeBar = document.getElementById("volume-bar");
  const volumeValueEl = document.getElementById("volume-value");
  const volOnSvg = document.getElementById("vol-on-svg");
  const volOffSvg = document.getElementById("vol-off-svg");
  const currentTimeEl = document.getElementById("current-time");
  const totalTimeEl = document.getElementById("total-time");
  const playerStateText = document.getElementById("player-state-text");
  const eqBars = document.getElementById("eq-bars");
  const audioStatusEl = document.getElementById("audio-status");

  let audioFailed = false;
  let isSeeking = false;
  audio.src = audioMp3Path;

  function setStateLabel(text, isError) {
    if (!playerStateText) return;
    playerStateText.textContent = text;
    playerStateText.classList.toggle("is-error", Boolean(isError));
  }

  function setPlayingUI(isPlaying) {
    if (playerCard) playerCard.classList.toggle("is-playing", isPlaying);
    eqBars.classList.toggle("is-playing", isPlaying);
    playBtn.setAttribute("aria-pressed", String(isPlaying));
    playBtn.setAttribute("aria-label", isPlaying ? "Pausar canción" : "Reproducir canción");
    playSvg.hidden = isPlaying;
    pauseSvg.hidden = !isPlaying;
    if (!audioFailed) {
      setStateLabel(isPlaying ? "SONANDO" : "EN PAUSA", false);
    }
    if (isPlaying) hasEverPlayed = true;
    syncSpriteToContext();
  }

  function updateSeekVisual(percent) {
    const clamped = Math.max(0, Math.min(100, percent));
    seekBar.style.setProperty("--progress", clamped + "%");
  }

  function togglePlayback() {
    unlockAudioContext();
    if (audioFailed) {
      ignacioVoice.play();
      showBox(
        audioStatusEl,
        "* No se encontró audio válido en \"" + audioMp3Path + "\".",
        true
      );
      return;
    }
    if (audio.paused) {
      audio.play().catch(function (err) {
        showBox(
          audioStatusEl,
          "* No se pudo reproducir \"" + audioMp3Path + "\" (" + err.message + ").",
          true
        );
      });
    } else {
      audio.pause();
    }
  }

  function syncDurationUI() {
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
    audioFailed = false;
    hideBox(audioStatusEl);
    seekBar.disabled = false;
    totalTimeEl.textContent = formatTime(audio.duration);
    setStateLabel(audio.paused ? "LISTA" : "SONANDO", false);
  }

  audio.addEventListener("loadedmetadata", syncDurationUI);
  audio.addEventListener("durationchange", syncDurationUI);

  audio.addEventListener("timeupdate", function () {
    if (isSeeking || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
    const percent = (audio.currentTime / audio.duration) * 100;
    seekBar.value = String(percent);
    updateSeekVisual(percent);
    currentTimeEl.textContent = formatTime(audio.currentTime);
  });

  audio.addEventListener("play", function () {
    setPlayingUI(true);
  });

  audio.addEventListener("pause", function () {
    setPlayingUI(false);
  });

  audio.addEventListener("ended", function () {
    setPlayingUI(false);
    seekBar.value = "0";
    updateSeekVisual(0);
    currentTimeEl.textContent = "0:00";
    setStateLabel("FIN", false);
  });

  audio.addEventListener("error", function () {
    audioFailed = true;
    seekBar.disabled = true;
    setPlayingUI(false);
    setStateLabel("SIN AUDIO", true);
    showBox(
      audioStatusEl,
      "* No se encontró el archivo de audio (" + audioMp3Path + ").",
      true
    );
  });

  playBtn.addEventListener("click", togglePlayback);

  if (restartBtn) {
    restartBtn.addEventListener("click", function () {
      unlockAudioContext();
      ignacioVoice.play();
      if (!audioFailed) {
        audio.currentTime = 0;
        seekBar.value = "0";
        updateSeekVisual(0);
        currentTimeEl.textContent = "0:00";
      }
    });
  }

  if (loopBtn) {
    loopBtn.addEventListener("click", function () {
      unlockAudioContext();
      ignacioVoice.play();
      audio.loop = !audio.loop;
      loopBtn.classList.toggle("is-active", audio.loop);
      loopBtn.setAttribute("aria-pressed", String(audio.loop));
    });
  }

  if (likeBtn) {
    likeBtn.addEventListener("click", function () {
      unlockAudioContext();
      ignacioVoice.play();
      const liked = likeBtn.classList.toggle("is-active");
      likeBtn.setAttribute("aria-pressed", String(liked));
    });
  }

  seekBar.addEventListener("input", function () {
    isSeeking = true;
    const pct = Number(seekBar.value);
    updateSeekVisual(pct);
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      currentTimeEl.textContent = formatTime((pct / 100) * audio.duration);
    }
  });

  seekBar.addEventListener("change", function () {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = (Number(seekBar.value) / 100) * audio.duration;
    }
    isSeeking = false;
  });

  // Volumen independiente de VOZ
  const rawDefaultMusicVol = Number(cfg.defaultMusicVolume);
  const initialMusicVolume =
    Number.isFinite(rawDefaultMusicVol) &&
    rawDefaultMusicVol >= 0 &&
    rawDefaultMusicVol <= 1
      ? rawDefaultMusicVol
      : 0.8;
  let lastNonZeroVolume = initialMusicVolume > 0 ? initialMusicVolume : 0.8;

  function syncMuteUI() {
    const isEffectivelyMuted = audio.muted || audio.volume === 0;
    muteBtn.classList.toggle("is-muted", isEffectivelyMuted);
    muteBtn.setAttribute("aria-pressed", String(isEffectivelyMuted));
    muteBtn.setAttribute(
      "aria-label",
      isEffectivelyMuted ? "Activar audio" : "Silenciar audio"
    );
    volOnSvg.hidden = isEffectivelyMuted;
    volOffSvg.hidden = !isEffectivelyMuted;
  }

  function updateVolumeVisual(vol) {
    const pct = Math.round(Math.max(0, Math.min(1, vol)) * 100);
    if (volumeBar) {
      volumeBar.value = String(pct);
      volumeBar.style.setProperty("--vol", pct + "%");
    }
    if (volumeValueEl) {
      volumeValueEl.textContent = pct + "%";
    }
  }

  audio.volume = initialMusicVolume;
  audio.muted = initialMusicVolume === 0;
  updateVolumeVisual(initialMusicVolume);
  syncMuteUI();

  if (volumeBar) {
    volumeBar.addEventListener("input", function () {
      const pct = Math.max(0, Math.min(100, Number(volumeBar.value)));
      const vol = pct / 100;
      audio.volume = vol;
      if (pct === 0) {
        audio.muted = true;
      } else {
        lastNonZeroVolume = vol;
        audio.muted = false;
      }
      updateVolumeVisual(vol);
      syncMuteUI();
    });
  }

  muteBtn.addEventListener("click", function () {
    if (audio.muted || audio.volume === 0) {
      const restoreVol = lastNonZeroVolume > 0 ? lastNonZeroVolume : 0.2;
      audio.muted = false;
      audio.volume = restoreVol;
      updateVolumeVisual(restoreVol);
    } else {
      lastNonZeroVolume = audio.volume > 0 ? audio.volume : lastNonZeroVolume;
      audio.muted = true;
      updateVolumeVisual(0);
    }
    syncMuteUI();
  });

  // Descargas nativas <a> (compatibles al 100% con iOS Safari)
  const downloadMp3Btn = document.getElementById("download-mp3-btn");
  const downloadWavBtn = document.getElementById("download-wav-btn");
  const downloadStatusEl = document.getElementById("download-status");

  if (downloadMp3Btn) {
    const mp3Filename = downloadBase + ".mp3";
    downloadMp3Btn.href = audioMp3Path;
    downloadMp3Btn.setAttribute("download", mp3Filename);
    downloadMp3Btn.addEventListener("click", function (event) {
      unlockAudioContext();
      ignacioVoice.play();
      hideBox(downloadStatusEl);
      if (audioFailed) {
        event.preventDefault();
        showBox(
          downloadStatusEl,
          "* No se encontró el archivo MP3 en \"" + audioMp3Path + "\".",
          true
        );
        return;
      }
      showBox(downloadStatusEl, "* Descargando " + mp3Filename + "...", false);
    });
  }

  const wavPath = typeof cfg.audioWavPath === "string" ? cfg.audioWavPath.trim() : "";
  if (downloadWavBtn && wavPath !== "") {
    const wavFilename = downloadBase + ".wav";
    downloadWavBtn.href = wavPath;
    downloadWavBtn.setAttribute("download", wavFilename);
    downloadWavBtn.hidden = false;
    downloadWavBtn.addEventListener("click", function () {
      unlockAudioContext();
      ignacioVoice.play();
      showBox(downloadStatusEl, "* Descargando " + wavFilename + "...", false);
    });
  } else if (downloadWavBtn) {
    downloadWavBtn.hidden = true;
  }

  // ---------- Pestañas Spotify 8-bit ----------
  const tabButtons = Array.from(document.querySelectorAll(".sp-tab-btn"));
  const tabPanels = [
    document.getElementById("panel-letra"),
    document.getElementById("panel-dedicatoria"),
    document.getElementById("panel-spotify")
  ];

  function activateTab(targetBtn, moveFocus) {
    const targetId = targetBtn.getAttribute("aria-controls");
    const cmdName = targetBtn.getAttribute("data-cmd");
    const changed = cmdName !== activeTabName;
    activeTabName = cmdName;

    unlockAudioContext();
    if (changed) ignacioVoice.play();

    tabButtons.forEach(function (btn) {
      const selected = btn === targetBtn;
      btn.classList.toggle("active", selected);
      btn.setAttribute("aria-selected", String(selected));
    });

    tabPanels.forEach(function (panel) {
      if (panel) panel.hidden = panel.id !== targetId;
    });

    syncSpriteToContext();

    if (cmdName === "dedicatoria") {
      if (!dedicationPlayedOnce) {
        dedicationPlayedOnce = true;
        dedicationTypewriter.start(dedicationText, true);
      } else if (!dedicationTypewriter.isRunning() && replayDedicationBtn) {
        replayDedicationBtn.hidden = false;
      }
    } else if (dedicationTypewriter.isRunning()) {
      dedicationTypewriter.stop(true);
    }

    if (cmdName !== "dedicatoria" && reactionTypewriter.isRunning()) {
      reactionTypewriter.stop(true);
    }

    if (moveFocus) targetBtn.focus();
  }

  tabButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activateTab(btn, false);
    });
  });

  // Atajos de teclado en Acto 2: Espacio (play/pausa) y 1-3 (pestañas)
  document.addEventListener("keydown", function (event) {
    if (appStage.hidden) return;
    const tag = document.activeElement ? document.activeElement.tagName : "";
    const isInteractive =
      tag === "BUTTON" || tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || tag === "A";

    if (event.key === "1" || event.key === "2" || event.key === "3") {
      const idx = Number(event.key) - 1;
      if (tabButtons[idx]) {
        event.preventDefault();
        activateTab(tabButtons[idx], true);
      }
      return;
    }

    if (event.code === "Space" && !isInteractive) {
      event.preventDefault();
      togglePlayback();
    }
  });

  // Tabs internos iOS / Android
  const osTabButtons = document.querySelectorAll(".os-tab-btn");
  const osPanels = document.querySelectorAll(".os-panel");

  osTabButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const targetId = btn.getAttribute("aria-controls");
      unlockAudioContext();
      ignacioVoice.play();
      osTabButtons.forEach(function (other) {
        const isSelected = other === btn;
        other.classList.toggle("active", isSelected);
        other.setAttribute("aria-selected", String(isSelected));
      });
      osPanels.forEach(function (panel) {
        panel.hidden = panel.id !== targetId;
      });
    });
  });

  // ---------- Easter egg de Lancer (suena el plurg al presionarlo) ----------
  const lancerBtn = document.getElementById("lancer-btn");
  const lancerGif = document.getElementById("lancer-gif");
  const lancerBubble = document.getElementById("lancer-bubble");
  const lancerCfg =
    cfg.lancerEasterEgg && typeof cfg.lancerEasterEgg === "object"
      ? cfg.lancerEasterEgg
      : null;

  if (lancerCorner && lancerBtn && lancerGif && lancerBubble) {
    if (!lancerCfg) {
      lancerCorner.hidden = true;
    } else {
      const gifPath = typeof lancerCfg.gifPath === "string" ? lancerCfg.gifPath.trim() : "";
      if (gifPath !== "") {
        lancerGif.src = gifPath;
        lancerGif.addEventListener("error", function () {
          lancerCorner.hidden = true;
          showBox(
            configErrorEl,
            "No se pudo cargar el easter egg en \"" + gifPath + "\".",
            true
          );
        });
      }

      const lines =
        Array.isArray(lancerCfg.lines) && lancerCfg.lines.length > 0
          ? lancerCfg.lines.map(String)
          : ["¡Ho ho ho! Feliz aniversario!"];
      let lineIdx = 0;
      let hideTimer = null;

      lancerBtn.addEventListener("click", function () {
        unlockAudioContext();
        lancerSplat.play();

        lancerBtn.classList.remove("is-splatted");
        void lancerBtn.offsetWidth;
        lancerBtn.classList.add("is-splatted", "is-active");

        lancerBubble.textContent = "* " + lines[lineIdx % lines.length];
        lineIdx += 1;
        lancerBubble.hidden = false;

        if (hideTimer !== null) window.clearTimeout(hideTimer);
        hideTimer = window.setTimeout(function () {
          lancerBubble.hidden = true;
          lancerBtn.classList.remove("is-active", "is-splatted");
          hideTimer = null;
        }, 4200);
      });
    }
  }
})();
