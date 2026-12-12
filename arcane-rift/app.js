(() => {
  "use strict";

  // Hide "All Demos" link when embedded inside an itch.io iframe
  if (window.self !== window.top) {
    const back = document.getElementById("hub-back-link");
    if (back) back.style.display = "none";
  }

  const CUES = [
    { id: "AR_01", file: "AR_01_cast_arc_a.mp3", name: "Cast Arc A", cat: "cast", filter: "cast", dur: 0.95, onset: "0ms instant", loop: false, desc: "Airy crystalline spell fling with sparkling magic dust." },
    { id: "AR_02", file: "AR_02_cast_arc_b.mp3", name: "Cast Arc B", cat: "cast", filter: "cast", dur: 1.05, onset: "0ms instant", loop: false, desc: "Darker crackling plasma-whip variation for rapid casting." },
    { id: "AR_03", file: "AR_03_cast_heavy.mp3", name: "Cast Heavy", cat: "cast", filter: "cast", dur: 1.85, onset: "140ms draw-in", loop: false, desc: "Arcane draw-in erupting into a weighty obsidian rune cast." },
    { id: "AR_04", file: "AR_04_charge_rise_a.mp3", name: "Charge Rise A", cat: "charge", filter: "charge", dur: 1.90, onset: "Peak 1.58s", loop: false, desc: "Swirling air vortex & ascending choral glass tension." },
    { id: "AR_05", file: "AR_05_charge_rise_b.mp3", name: "Charge Rise B", cat: "charge", filter: "charge", dur: 2.60, onset: "Peak 2.28s", loop: false, desc: "Long deep-gravity pull & overtone bloom for ultimates." },
    { id: "AR_06", file: "AR_06_charge_sustain_LOOP.mp3", name: "Charge Sustain", cat: "charge", filter: "charge", dur: 3.20, onset: "Seamless loop", loop: true, desc: "Alive pulsing arcane core, orbiting crystals & gentle crackle." },
    { id: "AR_07", file: "AR_07_bolt_launch.mp3", name: "Bolt Launch", cat: "travel", filter: "travel", dur: 0.90, onset: "0ms instant", loop: false, desc: "Explosive air-crack & directional plasma projectile release." },
    { id: "AR_08", file: "AR_08_bolt_travel_LOOP.mp3", name: "Bolt Travel", cat: "travel", filter: "travel", dur: 2.40, onset: "Seamless loop", loop: true, desc: "Turbulent rushing wind-wake & plasma crackle in flight." },
    { id: "AR_09", file: "AR_09_impact_arc_a.mp3", name: "Impact Arc A", cat: "impact", filter: "impact", dur: 1.45, onset: "0ms instant", loop: false, desc: "Punchy arcane blast wave with shattering quartz fragments." },
    { id: "AR_10", file: "AR_10_impact_arc_b.mp3", name: "Impact Arc B", cat: "impact", filter: "impact", dur: 1.60, onset: "0ms instant", loop: false, desc: "Obsidian fracture crunch with electric plasma arc shower." },
    { id: "AR_11", file: "AR_11_rift_impact_heavy.mp3", name: "Rift Impact Heavy", cat: "impact", filter: "impact", dur: 2.80, onset: "0ms instant", loop: false, hero: true, desc: "Signature dimensional collapse: tectonic sub-drop, obsidian shatter & void shimmer." },
    { id: "AR_12", file: "AR_12_dispel_soft.mp3", name: "Dispel Soft", cat: "dispel", filter: "dispel", dur: 1.65, onset: "40ms soft", loop: false, desc: "Delicate airy exhale & dissolving frost chimes for buff expiry." },
    { id: "AR_13", file: "AR_13_dispel_hard.mp3", name: "Dispel Hard", cat: "dispel", filter: "dispel", dur: 1.35, onset: "0ms instant", loop: false, desc: "Forceful counterspell crystal fracture & tight vacuum break." },
    { id: "AR_14", file: "AR_14_ward_resolve.mp3", name: "Ward Resolve", cat: "resolve", filter: "dispel", dur: 2.40, onset: "80ms bloom", loop: false, hero: true, desc: "Radiant D-Lydian bowed crystal & glass-harp protective cadence." },
    { id: "AR_15", file: "AR_15_portal_open.mp3", name: "Portal Open", cat: "portal", filter: "portal", dur: 2.90, onset: "Rip 700ms", loop: false, hero: true, desc: "Inward gravity suction tearing into a cavernous dimensional rift." },
    { id: "AR_16", file: "AR_16_portal_close.mp3", name: "Portal Close", cat: "portal", filter: "portal", dur: 2.20, onset: "Snap 1.35s", loop: false, desc: "Accelerating ethereal vortex collapsing into a vacuum thwump." },
    { id: "AR_17", file: "AR_17_transition_enter.mp3", name: "Transition Enter", cat: "transition", filter: "portal", dur: 1.15, onset: "0ms whip", loop: false, desc: "Kinetic stereo air-whip & warm sub blink arrival." },
    { id: "AR_18", file: "AR_18_transition_exit.mp3", name: "Transition Exit", cat: "transition", filter: "portal", dur: 1.10, onset: "Pop 360ms", loop: false, desc: "Reverse-envelope air pull dissolving into sparkling crystal dust." }
  ];

  const SHOWCASE_EVENTS = [
    { t: 0.00, end: 0.95, label: "Cast A (AR_01)", section: "cinematic" },
    { t: 0.55, end: 2.45, label: "Charge Rise A (AR_04)", section: "cinematic" },
    { t: 2.15, end: 3.90, label: "Sustain Loop (AR_06)", section: "cinematic" },
    { t: 3.85, end: 5.50, label: "Bolt Launch + Travel (AR_07/08)", section: "cinematic" },
    { t: 5.50, end: 6.95, label: "Impact A (AR_09)", section: "cinematic" },
    { t: 6.75, end: 9.15, label: "Cast B -> Impact B (AR_02/10)", section: "cinematic" },
    { t: 9.30, end: 12.55, label: "Heavy Cast + Charge B (AR_03/05)", section: "cinematic" },
    { t: 12.69, end: 15.49, label: "Rift Impact Heavy (AR_11)", section: "cinematic" },
    { t: 15.24, end: 18.14, label: "Portal Open (AR_15)", section: "cinematic" },
    { t: 17.44, end: 19.64, label: "Enter / Exit (AR_17/18)", section: "cinematic" },
    { t: 19.24, end: 21.44, label: "Portal Close (AR_16)", section: "cinematic" },
    { t: 21.24, end: 23.64, label: "Ward Resolve (AR_14)", section: "cinematic" },
    { t: 25.00, end: 26.85, label: "Isolated: Cast Heavy (AR_03)", section: "full" },
    { t: 28.66, end: 31.26, label: "Isolated: Charge Rise B (AR_05)", section: "full" },
    { t: 33.07, end: 39.47, label: "Isolated: Sustain Loop x2 (AR_06)", section: "full" },
    { t: 41.28, end: 42.18, label: "Isolated: Bolt Launch (AR_07)", section: "full" },
    { t: 43.99, end: 48.79, label: "Isolated: Bolt Travel x2 (AR_08)", section: "full" },
    { t: 50.61, end: 53.41, label: "Isolated: Rift Impact Heavy (AR_11)", section: "full" },
    { t: 55.22, end: 56.57, label: "Isolated: Dispel Hard (AR_13)", section: "full" },
    { t: 58.38, end: 61.28, label: "Isolated: Portal Open (AR_15)", section: "full" },
    { t: 63.09, end: 65.29, label: "Isolated: Portal Close (AR_16)", section: "full" },
    { t: 67.10, end: 69.50, label: "Isolated: Ward Resolve (AR_14)", section: "full" }
  ];

  const COMBOS = [
    {
      id: "volley",
      name: "Quick Arcane Volley",
      chain: "AR_01 -> AR_07 -> AR_08 -> AR_09 -> AR_02 -> AR_10",
      desc: "Rapid-fire mage skirmish chaining both light cast & impact variations.",
      steps: [
        { delay: 0, cue: "AR_01" },
        { delay: 420, cue: "AR_07" },
        { delay: 480, cue: "AR_08", stopAfter: 920 },
        { delay: 1380, cue: "AR_09" },
        { delay: 2050, cue: "AR_02" },
        { delay: 2650, cue: "AR_10" }
      ]
    },
    {
      id: "cataclysm",
      name: "Cataclysm Rift Collapse",
      chain: "AR_03 -> AR_05 -> [breath] -> AR_11",
      desc: "Ultimate ability sequence: heavy cast, gravity charge, breathless beat, heavy rift impact.",
      steps: [
        { delay: 0, cue: "AR_03" },
        { delay: 620, cue: "AR_05" },
        { delay: 3020, cue: "AR_11" }
      ]
    },
    {
      id: "portal",
      name: "Dimensional Portal Ambush",
      chain: "AR_15 -> AR_17 -> AR_18 -> AR_16",
      desc: "Tear open a rift, blink through, vanish back out, and snap the portal shut.",
      steps: [
        { delay: 0, cue: "AR_15" },
        { delay: 1950, cue: "AR_17" },
        { delay: 2950, cue: "AR_18" },
        { delay: 3650, cue: "AR_16" }
      ]
    },
    {
      id: "counterspell",
      name: "Counterspell & Sanctuary Ward",
      chain: "AR_04 -> AR_13 -> AR_14",
      desc: "Interrupt an enemy charge with Dispel Hard, then lock down the field with Ward Resolve.",
      steps: [
        { delay: 0, cue: "AR_04" },
        { delay: 1220, cue: "AR_13" },
        { delay: 2150, cue: "AR_14" }
      ]
    }
  ];

  let audioCtx = null;
  let masterGain = null;
  let analyser = null;
  const bufferCache = new Map();
  const activeOneShots = new Set();
  const activeLoops = new Map();
  let comboTimers = [];

  // Showcase stream element routed through WebAudio Analyser
  let showcaseAudio = null;
  let showcaseSource = null;
  let showcaseMode = null; // "cinematic" | "full" | null

  const scope = document.getElementById("scope");
  const sctx = scope.getContext("2d");
  const nowPlayingEl = document.getElementById("now-playing");
  const timeReadoutEl = document.getElementById("time-readout");
  const scrubEl = document.getElementById("scrub");
  const timelineEl = document.getElementById("timeline-chips");
  const volInput = document.getElementById("master-vol");
  const volReadout = document.getElementById("vol-readout");
  const btnCin = document.getElementById("btn-play-cinematic");
  const btnFull = document.getElementById("btn-play-full");
  const btnStop = document.getElementById("btn-stop-all");

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = Number(volInput.value) / 100;
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.82;
      masterGain.connect(analyser);
      analyser.connect(audioCtx.destination);
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
  }

  async function loadBuffer(file) {
    ensureAudio();
    if (bufferCache.has(file)) return bufferCache.get(file);
    const resp = await fetch("audio/" + file);
    if (!resp.ok) throw new Error("Failed to load " + file);
    const arr = await resp.arrayBuffer();
    const buf = await audioCtx.decodeAudioData(arr);
    bufferCache.set(file, buf);
    return buf;
  }

  function fmtTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) sec = 0;
    const m = Math.floor(sec / 60);
    const s = (sec % 60).toFixed(1).padStart(4, "0");
    return `${m}:${s}`;
  }

  function stopShowcase() {
    if (showcaseAudio) {
      showcaseAudio.pause();
      showcaseAudio.currentTime = 0;
    }
    showcaseMode = null;
    btnCin.classList.remove("is-playing");
    btnFull.classList.remove("is-playing");
    scrubEl.disabled = true;
    scrubEl.value = 0;
    timeReadoutEl.textContent = "0:00.0 / 0:00.0";
    renderTimelineChips("cinematic");
  }

  function stopCombos() {
    comboTimers.forEach((id) => clearTimeout(id));
    comboTimers = [];
    document.querySelectorAll(".combo-card.active").forEach((el) => el.classList.remove("active"));
  }

  function stopAll() {
    stopShowcase();
    stopCombos();
    for (const src of activeOneShots) {
      try { src.stop(); } catch (_) {}
    }
    activeOneShots.clear();
    for (const [cueId, entry] of activeLoops.entries()) {
      try { entry.src.stop(); } catch (_) {}
      const pad = document.querySelector(`.pad[data-id="${cueId}"]`);
      if (pad) pad.classList.remove("looping");
    }
    activeLoops.clear();
    document.querySelectorAll(".pad.firing").forEach((p) => p.classList.remove("firing"));
    nowPlayingEl.textContent = "Stopped — ready to audition";
  }

  function renderTimelineChips(mode) {
    const events = mode === "full"
      ? SHOWCASE_EVENTS
      : SHOWCASE_EVENTS.filter((e) => e.section === "cinematic");
    timelineEl.innerHTML = "";
    events.forEach((ev, idx) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tchip";
      b.dataset.idx = String(idx);
      b.dataset.start = String(ev.t);
      b.dataset.end = String(ev.end);
      b.textContent = ev.label;
      b.addEventListener("click", () => {
        if (!showcaseAudio || showcaseMode !== mode) {
          startShowcase(mode, ev.t);
        } else {
          showcaseAudio.currentTime = ev.t;
          if (showcaseAudio.paused) showcaseAudio.play();
        }
      });
      timelineEl.appendChild(b);
    });
  }

  function startShowcase(mode, seekTo = 0) {
    ensureAudio();
    stopCombos();
    const targetSrc = mode === "full"
      ? "audio/Arcane_Rift_Showcase_v2.0.mp3"
      : "audio/Arcane_Rift_Cinematic_Sequence_24s.mp3";

    if (!showcaseAudio) {
      showcaseAudio = new Audio();
      showcaseAudio.crossOrigin = "anonymous";
      showcaseSource = audioCtx.createMediaElementSource(showcaseAudio);
      showcaseSource.connect(masterGain);
      showcaseAudio.addEventListener("ended", () => {
        btnCin.classList.remove("is-playing");
        btnFull.classList.remove("is-playing");
        nowPlayingEl.textContent = "Showcase complete — click any pad below to audition cues individually";
      });
    }

    const same = showcaseMode === mode && showcaseAudio.src.endsWith(targetSrc);
    if (same && !showcaseAudio.paused && seekTo === 0) {
      showcaseAudio.pause();
      btnCin.classList.remove("is-playing");
      btnFull.classList.remove("is-playing");
      nowPlayingEl.textContent = "Paused";
      return;
    }

    showcaseMode = mode;
    renderTimelineChips(mode);
    if (!same) {
      showcaseAudio.src = targetSrc;
    }
    const playAfterMeta = () => {
      showcaseAudio.currentTime = seekTo;
      showcaseAudio.play().catch(() => {});
    };
    if (showcaseAudio.readyState >= 1) {
      playAfterMeta();
    } else {
      showcaseAudio.addEventListener("loadedmetadata", playAfterMeta, { once: true });
    }

    btnCin.classList.toggle("is-playing", mode === "cinematic");
    btnFull.classList.toggle("is-playing", mode === "full");
    scrubEl.disabled = false;
    nowPlayingEl.textContent = mode === "full"
      ? "Playing Full 70s Showcase (24s Sequence + 10 Isolated Cues)"
      : "Playing 24s In-Context Cinematic Spell Sequence ('The Rift Unbound')";
  }

  async function triggerCue(cueId, opts = {}) {
    const cue = CUES.find((c) => c.id === cueId);
    if (!cue) return;
    ensureAudio();
    const pad = document.querySelector(`.pad[data-id="${cueId}"]`);

    // Toggle loop pads on manual click
    if (cue.loop && !opts.stopAfter) {
      if (activeLoops.has(cueId)) {
        const entry = activeLoops.get(cueId);
        const now = audioCtx.currentTime;
        entry.gain.gain.cancelScheduledValues(now);
        entry.gain.gain.setValueAtTime(entry.gain.gain.value, now);
        entry.gain.gain.linearRampToValueAtTime(0.0001, now + 0.04);
        setTimeout(() => { try { entry.src.stop(); } catch (_) {} }, 55);
        activeLoops.delete(cueId);
        if (pad) pad.classList.remove("looping");
        nowPlayingEl.textContent = `Stopped loop: ${cue.id} ${cue.name}`;
        return;
      }
    }

    try {
      const buf = await loadBuffer(cue.file);
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const g = audioCtx.createGain();
      g.gain.value = 1.0;
      src.connect(g);
      g.connect(masterGain);

      if (cue.loop && !opts.stopAfter) {
        src.loop = true;
        src.start();
        activeLoops.set(cueId, { src, gain: g });
        if (pad) pad.classList.add("looping");
        nowPlayingEl.textContent = `Looping seamlessly: ${cue.id} ${cue.name} (click again to stop, or trigger impacts on top)`;
      } else {
        if (cue.loop && opts.stopAfter) src.loop = true;
        src.start();
        activeOneShots.add(src);
        if (pad) pad.classList.add("firing");
        nowPlayingEl.textContent = `Auditioning: ${cue.id} ${cue.name} (${cue.dur.toFixed(2)}s · ${cue.onset})`;
        if (opts.stopAfter) {
          setTimeout(() => {
            const now = audioCtx.currentTime;
            g.gain.setValueAtTime(1.0, now);
            g.gain.linearRampToValueAtTime(0.0001, now + 0.05);
            setTimeout(() => { try { src.stop(); } catch (_) {} }, 60);
          }, opts.stopAfter);
        }
        src.onended = () => {
          activeOneShots.delete(src);
          if (pad) pad.classList.remove("firing");
        };
      }
    } catch (err) {
      nowPlayingEl.textContent = `Audio load error for ${cue.id}: ${err.message}`;
    }
  }

  async function runCombo(combo, cardEl) {
    stopShowcase();
    stopCombos();
    ensureAudio();
    cardEl.classList.add("active");
    nowPlayingEl.textContent = `Live Combo: ${combo.name} (${combo.chain})`;

    // Preload combo cues so timing stays tight
    await Promise.all(combo.steps.map((s) => {
      const c = CUES.find((x) => x.id === s.cue);
      return c ? loadBuffer(c.file) : Promise.resolve();
    }));

    let maxEnd = 0;
    combo.steps.forEach((step) => {
      const c = CUES.find((x) => x.id === step.cue);
      const tid = setTimeout(() => {
        triggerCue(step.cue, { stopAfter: step.stopAfter });
      }, step.delay);
      comboTimers.push(tid);
      maxEnd = Math.max(maxEnd, step.delay + (step.stopAfter || (c ? c.dur * 1000 : 1000)));
    });
    const endId = setTimeout(() => {
      cardEl.classList.remove("active");
    }, maxEnd + 150);
    comboTimers.push(endId);
  }

  // Build Combo Cards
  const comboGrid = document.getElementById("combo-grid");
  COMBOS.forEach((combo) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "combo-card";
    btn.innerHTML = `
      <span class="combo-title"><span>&#9654; ${combo.name}</span></span>
      <span class="combo-chain">${combo.chain}</span>
      <span class="combo-desc">${combo.desc}</span>
    `;
    btn.addEventListener("click", () => runCombo(combo, btn));
    comboGrid.appendChild(btn);
  });

  // Build 18-Cue Pads
  const padGrid = document.getElementById("pad-grid");
  function renderPads(filterCat) {
    padGrid.innerHTML = "";
    const list = filterCat === "all" ? CUES : CUES.filter((c) => c.filter === filterCat);
    list.forEach((cue) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pad" + (cue.hero ? " hero-pad" : "") + (activeLoops.has(cue.id) ? " looping" : "");
      btn.dataset.id = cue.id;
      const badgeClass = cue.loop ? "pad-badge loop-badge" : (cue.hero ? "pad-badge hero-badge" : "pad-badge");
      const badgeText = cue.loop ? "LOOP TOGGLE" : (cue.hero ? "SIGNATURE" : cue.cat.toUpperCase());
      btn.innerHTML = `
        <div class="pad-top">
          <span class="pad-code">${cue.id}</span>
          <span class="${badgeClass}">${badgeText}</span>
        </div>
        <div class="pad-name">${cue.name}</div>
        <div class="pad-desc">${cue.desc}</div>
        <div class="pad-meta">
          <span>${cue.dur.toFixed(2)}s</span>
          <span>${cue.onset}</span>
        </div>
      `;
      btn.addEventListener("click", () => {
        if (showcaseAudio && !showcaseAudio.paused) stopShowcase();
        triggerCue(cue.id);
      });
      padGrid.appendChild(btn);
    });
  }

  document.querySelectorAll(".filter-bar .chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.querySelectorAll(".filter-bar .chip").forEach((c) => {
        c.classList.remove("active");
        c.setAttribute("aria-selected", "false");
      });
      chip.classList.add("active");
      chip.setAttribute("aria-selected", "true");
      renderPads(chip.dataset.cat);
    });
  });

  btnCin.addEventListener("click", () => startShowcase("cinematic"));
  btnFull.addEventListener("click", () => startShowcase("full"));
  btnStop.addEventListener("click", stopAll);

  volInput.addEventListener("input", () => {
    volReadout.textContent = volInput.value + "%";
    if (masterGain) masterGain.gain.value = Number(volInput.value) / 100;
  });

  scrubEl.addEventListener("input", () => {
    if (showcaseAudio && Number.isFinite(showcaseAudio.duration) && showcaseAudio.duration > 0) {
      showcaseAudio.currentTime = (Number(scrubEl.value) / 1000) * showcaseAudio.duration;
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    if (e.code === "Escape") {
      stopAll();
    } else if (e.code === "Space") {
      e.preventDefault();
      startShowcase(showcaseMode || "cinematic");
    }
  });

  // Live Visualizer + Timeline Sync
  const freqData = new Uint8Array(512);
  const timeData = new Uint8Array(512);

  function draw() {
    requestAnimationFrame(draw);
    const w = scope.width;
    const h = scope.height;
    sctx.clearRect(0, 0, w, h);

    // Subtle studio grid
    sctx.strokeStyle = "rgba(66, 212, 200, 0.08)";
    sctx.lineWidth = 1;
    sctx.beginPath();
    sctx.moveTo(0, h / 2);
    sctx.lineTo(w, h / 2);
    sctx.stroke();

    if (analyser) {
      analyser.getByteFrequencyData(freqData);
      analyser.getByteTimeDomainData(timeData);

      // Spectrum bars (bottom-anchored)
      const bars = 64;
      const barW = w / bars;
      for (let i = 0; i < bars; i++) {
        const bin = Math.floor(Math.pow(i / bars, 1.55) * 260);
        const val = freqData[bin] / 255;
        const bh = Math.max(2, val * (h * 0.78));
        sctx.fillStyle = i < 12
          ? `rgba(226, 157, 76, ${0.18 + val * 0.55})`
          : `rgba(66, 212, 200, ${0.14 + val * 0.48})`;
        sctx.fillRect(i * barW + 1, h - bh, barW - 2, bh);
      }

      // Crisp waveform trace overlay
      sctx.strokeStyle = "#7cf2e7";
      sctx.lineWidth = 1.8;
      sctx.beginPath();
      const slice = w / timeData.length;
      for (let i = 0; i < timeData.length; i++) {
        const y = ((timeData[i] - 128) / 128) * (h * 0.42) + h / 2;
        if (i === 0) sctx.moveTo(0, y);
        else sctx.lineTo(i * slice, y);
      }
      sctx.stroke();
    }

    // Update showcase transport & highlighted event chip
    if (showcaseAudio && showcaseMode && Number.isFinite(showcaseAudio.duration) && showcaseAudio.duration > 0) {
      const cur = showcaseAudio.currentTime;
      const dur = showcaseAudio.duration;
      timeReadoutEl.textContent = `${fmtTime(cur)} / ${fmtTime(dur)}`;
      scrubEl.value = String(Math.round((cur / dur) * 1000));

      let activeLabel = null;
      timelineEl.querySelectorAll(".tchip").forEach((ch) => {
        const s = Number(ch.dataset.start);
        const e = Number(ch.dataset.end);
        const on = !showcaseAudio.paused && cur >= s && cur <= e;
        ch.classList.toggle("active", on);
        if (on) activeLabel = ch.textContent;
      });
      if (activeLabel) {
        nowPlayingEl.textContent = `Now Firing: ${activeLabel}`;
      }
    }
  }

  renderTimelineChips("cinematic");
  renderPads("all");
  requestAnimationFrame(draw);
})();
