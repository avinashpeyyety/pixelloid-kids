(function () {
  "use strict";

  const el = {
    epSelect: document.getElementById("epSelect"),
    epBadge: document.getElementById("epBadge"),
    epTitle: document.getElementById("epTitle"),
    panelCounter: document.getElementById("panelCounter"),
    panelImg: document.getElementById("panelImg"),
    sfxBurst: document.getElementById("sfxBurst"),
    bubblesLayer: document.getElementById("bubblesLayer"),
    tapOverlay: document.getElementById("tapOverlay"),
    captionText: document.getElementById("captionText"),
    progressFill: document.getElementById("progressFill"),
    panelDots: document.getElementById("panelDots"),
    btnPrev: document.getElementById("btnPrev"),
    btnPlay: document.getElementById("btnPlay"),
    btnNext: document.getElementById("btnNext"),
    btnReplay: document.getElementById("btnReplay"),
    btnSfx: document.getElementById("btnSfx"),
    btnVoice: document.getElementById("btnVoice")
  };

  let manifest = [];
  let episode = null;
  let panelIndex = 0;
  let isPlaying = false;
  let sfxEnabled = true;
  let voiceEnabled = true;
  let panelTimer = null;
  let bubbleTimers = [];
  let audioCtx = null;
  const voiceAudio = new Audio();
  voiceAudio.preload = "auto";

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
  }

  function playTone(freq, duration, type = "triangle", gainVal = 0.11, slideTo = null) {
    if (!sfxEnabled) return;
    ensureAudio();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playComicSfx(kind) {
    if (!sfxEnabled || !kind) return;
    if (kind === "gasp") {
      playTone(460, 0.16, "sawtooth", 0.08, 690);
      setTimeout(() => playTone(320, 0.22, "triangle", 0.09, 240), 140);
    } else if (kind === "clue") {
      [523, 659, 784].forEach((f, i) => setTimeout(() => playTone(f, 0.14, "triangle", 0.09), i * 90));
    } else if (kind === "poof") {
      playTone(180, 0.3, "sawtooth", 0.1, 70);
      setTimeout(() => playTone(520, 0.18, "sine", 0.08, 300), 120);
    } else if (kind === "zing") {
      [587, 880, 1175, 1568].forEach((f, i) => setTimeout(() => playTone(f, 0.12, "square", 0.07), i * 65));
    } else if (kind === "boing") {
      playTone(190, 0.38, "sine", 0.14, 620);
      setTimeout(() => playTone(620, 0.25, "triangle", 0.1, 310), 160);
    } else if (kind === "yay") {
      [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => playTone(f, 0.22, "triangle", 0.11), i * 105));
    }
  }

  function stopSpeech() {
    voiceAudio.pause();
    voiceAudio.onended = null;
    try { voiceAudio.currentTime = 0; } catch (_) {}
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  function speakPanel(panel, onDone) {
    stopSpeech();
    if (!voiceEnabled) {
      if (onDone) onDone(false);
      return;
    }
    if (panel.audio) {
      voiceAudio.src = panel.audio;
      voiceAudio.onended = () => {
        if (onDone) onDone(true);
      };
      voiceAudio.play().catch(() => {
        if (onDone) onDone(false);
      });
      return;
    }
    if (!("speechSynthesis" in window)) {
      if (onDone) onDone(false);
      return;
    }
    const lines = [];
    if (panel.caption) lines.push(panel.caption);
    (panel.bubbles || []).forEach((b) => {
      lines.push(`${b.speaker} says: ${b.text}`);
    });
    const utter = new SpeechSynthesisUtterance(lines.join(" "));
    utter.rate = 1.02;
    utter.pitch = 1.05;
    window.speechSynthesis.speak(utter);
    if (onDone) onDone(false);
  }

  function clearTimers() {
    if (panelTimer) {
      clearTimeout(panelTimer);
      panelTimer = null;
    }
    bubbleTimers.forEach((t) => clearTimeout(t));
    bubbleTimers = [];
  }

  function renderDots() {
    el.panelDots.innerHTML = "";
    if (!episode) return;
    episode.panels.forEach((_, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "panel-dot" + (idx === panelIndex ? " active" : "");
      btn.textContent = String(idx + 1);
      btn.setAttribute("aria-label", `Jump to panel ${idx + 1}`);
      btn.addEventListener("click", () => {
        el.tapOverlay.classList.add("hidden");
        showPanel(idx, isPlaying);
      });
      el.panelDots.appendChild(btn);
    });
  }

  function updatePlayButton() {
    el.btnPlay.textContent = isPlaying ? "⏸ Pause" : "▶ Play";
  }

  function showPanel(idx, autoAdvance) {
    if (!episode || !episode.panels.length) return;
    clearTimers();
    panelIndex = Math.max(0, Math.min(idx, episode.panels.length - 1));
    const panel = episode.panels[panelIndex];

    el.panelCounter.textContent = `Panel ${panelIndex + 1} / ${episode.panels.length}`;
    el.captionText.textContent = panel.caption || "";
    el.progressFill.style.width = `${((panelIndex + 1) / episode.panels.length) * 100}%`;

    // Reset and trigger Ken Burns motion
    el.panelImg.className = "panel-img";
    void el.panelImg.offsetWidth;
    el.panelImg.src = panel.image;
    el.panelImg.alt = panel.alt || panel.caption || `Panel ${panelIndex + 1}`;
    el.panelImg.classList.add(`motion-${panel.motion || "zoom-in"}`);

    // SFX starburst
    if (panel.sfxLabel) {
      el.sfxBurst.textContent = panel.sfxLabel;
      el.sfxBurst.classList.remove("hidden");
    } else {
      el.sfxBurst.classList.add("hidden");
    }

    // Speech bubbles staggered pop-in (synced to audio length when playing voice)
    el.bubblesLayer.innerHTML = "";
    const bubbles = panel.bubbles || [];
    const bubbleEls = bubbles.map((b, i) => {
      const div = document.createElement("div");
      div.className = `speech-bubble pos-${b.position || (i % 2 === 0 ? "left" : "right")}`;
      const tag = document.createElement("div");
      tag.className = `speaker-tag ${b.role || "chacha"}`;
      tag.textContent = b.speaker;
      const p = document.createElement("p");
      p.textContent = b.text;
      div.appendChild(tag);
      div.appendChild(p);
      el.bubblesLayer.appendChild(div);
      return div;
    });

    const scheduleBubbles = (totalMs) => {
      bubbleTimers.forEach((t) => clearTimeout(t));
      bubbleTimers = [];
      const captionWords = (panel.caption || "").split(/\s+/).filter(Boolean).length;
      const bubbleWords = bubbles.map((b) => (b.text || "").split(/\s+/).filter(Boolean).length + 2);
      const allWords = Math.max(1, captionWords + bubbleWords.reduce((a, c) => a + c, 0));
      let acc = captionWords;
      bubbleEls.forEach((div, i) => {
        const delay = autoAdvance
          ? Math.max(400, Math.round((acc / allWords) * totalMs))
          : 250 + i * 500;
        acc += bubbleWords[i];
        const t = setTimeout(() => {
          div.classList.add("visible");
          playTone(620 + i * 90, 0.08, "sine", 0.05);
        }, delay);
        bubbleTimers.push(t);
      });
    };

    scheduleBubbles((panel.durationSec || 7.5) * 1000);
    if (autoAdvance && voiceEnabled && panel.audio) {
      voiceAudio.onloadedmetadata = () => {
        if (voiceAudio.duration && isFinite(voiceAudio.duration)) {
          scheduleBubbles(voiceAudio.duration * 1000);
        }
      };
    }

    playComicSfx(panel.sfxType);
    renderDots();

    const advanceNext = () => {
      if (!isPlaying) return;
      if (panelIndex < episode.panels.length - 1) {
        showPanel(panelIndex + 1, true);
      } else {
        isPlaying = false;
        updatePlayButton();
      }
    };

    if (autoAdvance) {
      if (voiceEnabled && panel.audio) {
        speakPanel(panel, (usedAudio) => {
          if (!isPlaying) return;
          if (usedAudio) {
            panelTimer = setTimeout(advanceNext, 900);
          } else {
            panelTimer = setTimeout(advanceNext, (panel.durationSec || 7.5) * 1000);
          }
        });
      } else {
        speakPanel(panel);
        panelTimer = setTimeout(advanceNext, (panel.durationSec || 7.5) * 1000);
      }
    }
  }

  function startPlaying() {
    el.tapOverlay.classList.add("hidden");
    isPlaying = true;
    updatePlayButton();
    showPanel(panelIndex, true);
  }

  function pausePlaying() {
    isPlaying = false;
    clearTimers();
    stopSpeech();
    updatePlayButton();
  }

  async function loadEpisode(epMeta) {
    pausePlaying();
    const res = await fetch(epMeta.file);
    episode = await res.json();
    el.epBadge.textContent = episode.badge || `EP ${episode.id}`;
    el.epTitle.textContent = episode.title;
    panelIndex = 0;
    el.tapOverlay.classList.remove("hidden");
    showPanel(0, false);
  }

  async function init() {
    const res = await fetch("segments/episodes.json");
    manifest = await res.json();
    el.epSelect.innerHTML = "";
    manifest.forEach((ep, i) => {
      const opt = document.createElement("option");
      opt.value = String(i);
      opt.textContent = `${ep.badge}: ${ep.title}`;
      el.epSelect.appendChild(opt);
    });
    if (manifest.length) {
      await loadEpisode(manifest[0]);
    }
  }

  el.epSelect.addEventListener("change", () => {
    const ep = manifest[Number(el.epSelect.value)];
    if (ep) loadEpisode(ep);
  });

  el.tapOverlay.addEventListener("click", startPlaying);
  el.btnPlay.addEventListener("click", () => (isPlaying ? pausePlaying() : startPlaying()));
  el.btnPrev.addEventListener("click", () => {
    el.tapOverlay.classList.add("hidden");
    showPanel(panelIndex - 1, isPlaying);
  });
  el.btnNext.addEventListener("click", () => {
    el.tapOverlay.classList.add("hidden");
    showPanel(panelIndex + 1, isPlaying);
  });
  el.btnReplay.addEventListener("click", () => {
    panelIndex = 0;
    startPlaying();
  });

  el.btnSfx.addEventListener("click", () => {
    sfxEnabled = !sfxEnabled;
    el.btnSfx.classList.toggle("active", sfxEnabled);
    el.btnSfx.setAttribute("aria-pressed", String(sfxEnabled));
    el.btnSfx.textContent = sfxEnabled ? "🔊 SFX & Music" : "🔇 SFX Muted";
  });

  el.btnVoice.addEventListener("click", () => {
    voiceEnabled = !voiceEnabled;
    if (!voiceEnabled) stopSpeech();
    el.btnVoice.classList.toggle("active", voiceEnabled);
    el.btnVoice.setAttribute("aria-pressed", String(voiceEnabled));
    el.btnVoice.textContent = voiceEnabled ? "🗣️ Read Aloud" : "🤫 Silent Bubbles";
  });

  window.addEventListener("keydown", (e) => {
    if (e.target && ["INPUT", "SELECT", "TEXTAREA"].includes(e.target.tagName)) return;
    if (e.code === "Space") {
      e.preventDefault();
      isPlaying ? pausePlaying() : startPlaying();
    } else if (e.key === "ArrowRight") {
      el.tapOverlay.classList.add("hidden");
      showPanel(panelIndex + 1, isPlaying);
    } else if (e.key === "ArrowLeft") {
      el.tapOverlay.classList.add("hidden");
      showPanel(panelIndex - 1, isPlaying);
    } else if (e.key.toLowerCase() === "r") {
      panelIndex = 0;
      startPlaying();
    }
  });

  init().catch((err) => {
    el.epTitle.textContent = "Could not load comic segment";
    el.captionText.textContent = String(err);
  });
})();
