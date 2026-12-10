/* SeamBench — Interactive Mastering Workbench & Web Audio Controller */
(function (root) {
  'use strict';

  const SB = root.SeamBench;
  const { DSP, Samples } = SB;
  const SampleManifests = SB.SampleManifests || {};

  function sanitizeName(name) {
    return String(name || 'audio_clip')
      .replace(/\.[^.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9_]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'audio_clip';
  }

  function downloadStaticFile(url, filename) {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  const state = {
    sourceAudio: null,
    isCustomSource: false,
    activeSampleId: 'fluorescent',
    assetName: 'fixture_ballast_hum_loop',
    config: {
      forceMono: false,
      removeDc: true,
      trimSilence: false,
      trimThresholdDb: -42,
      trimPadMs: 6,
      seamlessLoop: true,
      crossfadeMs: 180,
      fadeInMs: 2,
      fadeOutMs: 12,
      normMode: 'rms',
      targetDb: -16.0,
      bitDepth: 16,
      variationCount: 1,
      variationSemitones: 1.0,
      unityUsage: 'ambientLoop'
    },
    view: {
      audition: 'clean', // 'clean' | 'raw'
      ghostRaw: true,
      manifestTab: 'unity',
      activeVariantIndex: 0 // 0 = main processed clip, 1..N = variation
    },
    playback: {
      ctx: null,
      sourceNode: null,
      playing: false,
      startedAt: 0,
      offsetSec: 0,
      durationSec: 0,
      looping: false
    },
    result: null
  };

  const $ = (id) => document.getElementById(id);
  const el = {
    editionTag: $('editionTag'),
    assetNameInput: $('assetNameInput'),
    openAudioBtn: $('openAudioBtn'),
    audioFileInput: $('audioFileInput'),
    exportWavBtn: $('exportWavBtn'),
    exportZipBtn: $('exportZipBtn'),
    exportZipLabel: $('exportZipLabel'),
    sourceMeta: $('sourceMeta'),
    removeDcCheck: $('removeDcCheck'),
    forceMonoCheck: $('forceMonoCheck'),
    trimSilenceCheck: $('trimSilenceCheck'),
    trimControlsWrap: $('trimControlsWrap'),
    trimThreshRange: $('trimThreshRange'),
    trimThreshVal: $('trimThreshVal'),
    trimPadRange: $('trimPadRange'),
    trimPadVal: $('trimPadVal'),
    seamMeta: $('seamMeta'),
    seamlessLoopCheck: $('seamlessLoopCheck'),
    crossfadeWrap: $('crossfadeWrap'),
    crossfadeRange: $('crossfadeRange'),
    crossfadeVal: $('crossfadeVal'),
    edgeFadesWrap: $('edgeFadesWrap'),
    fadeInRange: $('fadeInRange'),
    fadeInVal: $('fadeInVal'),
    fadeOutRange: $('fadeOutRange'),
    fadeOutVal: $('fadeOutVal'),
    normMeta: $('normMeta'),
    targetDbWrap: $('targetDbWrap'),
    targetDbRange: $('targetDbRange'),
    targetDbVal: $('targetDbVal'),
    bitDepthSelect: $('bitDepthSelect'),
    unityUsageSelect: $('unityUsageSelect'),
    varMeta: $('varMeta'),
    varCountRange: $('varCountRange'),
    varCountVal: $('varCountVal'),
    varSpreadWrap: $('varSpreadWrap'),
    varSpreadRange: $('varSpreadRange'),
    varSpreadVal: $('varSpreadVal'),
    overlayRawBtn: $('overlayRawBtn'),
    seamLegendItem: $('seamLegendItem'),
    scopeWrap: $('scopeWrap'),
    clipHeaderTitle: $('clipHeaderTitle'),
    waveCanvas: $('waveCanvas'),
    statPeak: $('statPeak'),
    statPeakRaw: $('statPeakRaw'),
    statRms: $('statRms'),
    statRmsRaw: $('statRmsRaw'),
    statSeam: $('statSeam'),
    statSeamRaw: $('statSeamRaw'),
    statDc: $('statDc'),
    statDcRaw: $('statDcRaw'),
    playStateMeta: $('playStateMeta'),
    playToggleBtn: $('playToggleBtn'),
    playBtnLabel: $('playBtnLabel'),
    seamTestBtn: $('seamTestBtn'),
    variationsHeaderMeta: $('variationsHeaderMeta'),
    variationsTrack: $('variationsTrack'),
    timingMeta: $('timingMeta'),
    qaDot: $('qaDot'),
    qaHeadline: $('qaHeadline'),
    qaSummaryCount: $('qaSummaryCount'),
    qaList: $('qaList'),
    copyManifestBtn: $('copyManifestBtn'),
    manifestPreview: $('manifestPreview'),
    exportSummary: $('exportSummary'),
    toast: $('toast')
  };

  let toastTimer = null;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('visible'), 2500);
  }

  function updateDependentStates() {
    const c = state.config;
    el.trimControlsWrap.hidden = !c.trimSilence;
    el.crossfadeWrap.hidden = !c.seamlessLoop;
    el.edgeFadesWrap.hidden = c.seamlessLoop;
    el.seamMeta.textContent = c.seamlessLoop ? `Loop · ${c.crossfadeMs} ms` : 'One-shot';
    if (el.seamLegendItem) el.seamLegendItem.hidden = !c.seamlessLoop;

    const normOff = c.normMode === 'none';
    el.targetDbRange.disabled = normOff;
    el.targetDbWrap.classList.toggle('is-disabled', normOff);
    el.normMeta.textContent = normOff ? 'Bypass' : `${c.targetDb.toFixed(1)} dBFS`;

    const varsOff = c.variationCount <= 1;
    el.varSpreadRange.disabled = varsOff;
    el.varSpreadWrap.classList.toggle('is-disabled', varsOff);
    el.varMeta.textContent = varsOff ? 'Single clip' : `${c.variationCount} variants`;
  }

  function syncControlsFromState() {
    const c = state.config;
    el.assetNameInput.value = state.assetName;
    el.removeDcCheck.checked = c.removeDc;
    el.forceMonoCheck.checked = c.forceMono;
    el.trimSilenceCheck.checked = c.trimSilence;
    el.trimThreshRange.value = String(c.trimThresholdDb);
    el.trimThreshVal.textContent = `${c.trimThresholdDb} dB`;
    el.trimPadRange.value = String(c.trimPadMs);
    el.trimPadVal.textContent = `${c.trimPadMs} ms`;
    el.seamlessLoopCheck.checked = c.seamlessLoop;
    el.crossfadeRange.value = String(c.crossfadeMs);
    el.crossfadeVal.textContent = `${c.crossfadeMs} ms`;
    el.fadeInRange.value = String(c.fadeInMs);
    el.fadeInVal.textContent = `${c.fadeInMs} ms`;
    el.fadeOutRange.value = String(c.fadeOutMs);
    el.fadeOutVal.textContent = `${c.fadeOutMs} ms`;

    document.querySelectorAll('[data-norm-mode]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.normMode === c.normMode));
    });
    el.targetDbRange.value = String(c.targetDb);
    el.targetDbVal.textContent = `${c.targetDb.toFixed(1)} dB`;
    el.bitDepthSelect.value = String(c.bitDepth);
    el.unityUsageSelect.value = c.unityUsage;
    el.varCountRange.value = String(c.variationCount);
    el.varCountVal.textContent = String(c.variationCount);
    el.varSpreadRange.value = String(c.variationSemitones);
    el.varSpreadVal.textContent = `${c.variationSemitones.toFixed(1)} st`;
    updateDependentStates();
  }

  function updateDemoLabels() {
    if (state.isCustomSource) {
      el.exportZipLabel.textContent = 'Export locked (Demo)';
      el.exportSummary.textContent = 'Web demo inspects and auditions your custom audio live. Purchase the $12 Offline Edition to export your custom WAVs, variation banks, and engine ZIP bundles — or switch to a built-in sample to download a pre-baked sample ZIP free.';
    } else {
      el.exportZipLabel.textContent = 'Sample bundle (.zip)';
      el.exportSummary.textContent = 'Web demo lets you test real Unity 6 and Godot 4 imports with any pre-baked built-in sample ZIP. Purchase the $12 Offline Edition to export your own custom audio files offline.';
    }
  }

  function stopPlayback() {
    if (state.playback.sourceNode) {
      try { state.playback.sourceNode.stop(); } catch (_) {}
      state.playback.sourceNode.disconnect();
      state.playback.sourceNode = null;
    }
    state.playback.playing = false;
    el.playBtnLabel.textContent = 'Play';
    el.playStateMeta.textContent = 'Stopped';
  }

  function getActivePlaybackAudio() {
    if (!state.result) return null;
    if (state.view.audition === 'raw') return state.sourceAudio;
    if (state.view.activeVariantIndex > 0 && state.result.variations[state.view.activeVariantIndex - 1]) {
      return state.result.variations[state.view.activeVariantIndex - 1].audio;
    }
    return state.result.processed;
  }

  function startPlayback(startNearSeam) {
    const audio = getActivePlaybackAudio();
    if (!audio || audio.length === 0) return;
    stopPlayback();

    const AudioCtx = root.AudioContext || root.webkitAudioContext;
    if (!AudioCtx) {
      showToast('Web Audio playback is not available in this browser');
      return;
    }
    if (!state.playback.ctx) state.playback.ctx = new AudioCtx();
    const ctx = state.playback.ctx;
    if (ctx.state === 'suspended') ctx.resume();

    const ab = ctx.createBuffer(audio.channels.length, audio.length, audio.sampleRate);
    for (let c = 0; c < audio.channels.length; c++) {
      ab.copyToChannel(audio.channels[c], c);
    }

    const src = ctx.createBufferSource();
    src.buffer = ab;
    const shouldLoop = state.config.seamlessLoop || Boolean(startNearSeam);
    src.loop = shouldLoop;
    src.connect(ctx.destination);

    const dur = ab.duration;
    const offset = startNearSeam ? Math.max(0, dur - 0.6) : 0;
    src.onended = () => {
      if (state.playback.sourceNode === src && !shouldLoop) {
        state.playback.playing = false;
        state.playback.sourceNode = null;
        el.playBtnLabel.textContent = 'Play';
        el.playStateMeta.textContent = 'Stopped';
        drawWaveform();
      }
    };
    src.start(0, offset);

    state.playback.sourceNode = src;
    state.playback.playing = true;
    state.playback.startedAt = ctx.currentTime - offset;
    state.playback.durationSec = dur;
    state.playback.looping = shouldLoop;
    el.playBtnLabel.textContent = 'Stop';
    el.playStateMeta.textContent = startNearSeam ? 'Auditioning seam' : (shouldLoop ? 'Looping' : 'Playing');
  }

  function recompute() {
    if (!state.sourceAudio) return;
    stopPlayback();
    state.result = DSP.processPipeline(state.sourceAudio, state.config);
    if (state.view.activeVariantIndex > state.result.variations.length) {
      state.view.activeVariantIndex = 0;
    }

    const src = state.sourceAudio;
    const proc = state.result.processed;
    el.sourceMeta.textContent = `${(src.sampleRate / 1000).toFixed(1)}k · ${src.channels.length === 1 ? 'Mono' : 'Stereo'}`;
    el.clipHeaderTitle.textContent = `${sanitizeName(state.assetName)}.wav · ${(proc.length / proc.sampleRate).toFixed(2)} s (${proc.channels.length === 1 ? 'Mono' : 'Stereo'}, ${state.config.bitDepth}-bit)`;
    el.timingMeta.textContent = `${state.result.elapsedMs} ms`;

    renderMetrics();
    renderQaPanel();
    renderManifestPreview();
    renderVariations();
    drawWaveform();
  }

  function renderMetrics() {
    const m = state.result.qa.metrics;
    const r = state.result.rawMetrics;
    el.statPeak.textContent = `${m.peakDb.toFixed(1)} dBFS`;
    el.statPeakRaw.textContent = `Raw ${r.peakDb.toFixed(1)} dBFS`;
    el.statRms.textContent = `${m.rmsDb.toFixed(1)} dBFS`;
    el.statRmsRaw.textContent = `Raw ${r.rmsDb.toFixed(1)} dBFS`;
    el.statSeam.textContent = m.seamDelta.toFixed(4);
    el.statSeamRaw.textContent = `Raw ${r.seamDelta.toFixed(4)}`;
    el.statDc.textContent = m.dcOffset.toFixed(5);
    el.statDcRaw.textContent = `Raw ${r.dcOffset.toFixed(5)}`;
  }

  function renderQaPanel() {
    const qa = state.result.qa;
    const passCount = qa.checks.filter((c) => c.pass).length;
    el.qaDot.className = 'status-dot ' + (qa.allPassed ? 'pass' : 'warn');
    el.qaHeadline.textContent = qa.allPassed ? 'Ready for export' : 'Review flagged items';
    el.qaSummaryCount.textContent = `${passCount} / ${qa.checks.length} pass`;

    el.qaList.innerHTML = '';
    qa.checks.forEach((c) => {
      const li = document.createElement('li');
      li.className = 'qa-item';
      li.innerHTML = `
        <span class="qa-badge ${c.pass ? 'pass' : 'warn'}">${c.pass ? 'PASS' : 'WARN'}</span>
        <div class="qa-item-text">
          <span>${c.label}</span>
          <span class="qa-item-detail">${c.detail}</span>
        </div>
      `;
      el.qaList.appendChild(li);
    });
  }

  function getCurrentManifestText() {
    if (state.isCustomSource) {
      return '// Custom engine preset generation (Unity AudioImporter C# / Godot 4 .wav.import / JSON) is included in SeamBench Offline Edition ($12).\n// Switch to any built-in sample above to inspect and copy a complete pre-baked engine preset.';
    }
    const bundle = SampleManifests[state.activeSampleId] || {};
    return bundle[state.view.manifestTab] || '';
  }

  function renderManifestPreview() {
    el.manifestPreview.textContent = getCurrentManifestText();
    updateDemoLabels();
  }

  function renderVariations() {
    const res = state.result;
    if (!res) return;
    el.variationsTrack.innerHTML = '';

    const items = [
      {
        idx: 0,
        title: 'Master clip',
        meta: `${res.qa.metrics.durationSec.toFixed(2)}s · 0.0 st`
      }
    ];
    res.variations.forEach((v) => {
      const sign = v.semitones > 0 ? '+' : '';
      items.push({
        idx: v.index,
        title: `Variant #${String(v.index).padStart(2, '0')}`,
        meta: `${(v.audio.length / v.audio.sampleRate).toFixed(2)}s · ${sign}${v.semitones.toFixed(1)} st`
      });
    });

    el.variationsHeaderMeta.textContent = `${items.length} file${items.length > 1 ? 's' : ''} in export · Click to audition`;
    items.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'var-card' + (item.idx === state.view.activeVariantIndex ? ' active' : '');
      btn.setAttribute('role', 'listitem');
      btn.innerHTML = `<span class="var-title">${item.title}</span><span class="var-meta">${item.meta}</span>`;
      btn.addEventListener('click', () => {
        state.view.activeVariantIndex = item.idx;
        state.view.audition = 'clean';
        document.querySelectorAll('[data-audition]').forEach((b) => {
          b.setAttribute('aria-pressed', String(b.dataset.audition === 'clean'));
        });
        renderVariations();
        drawWaveform();
        startPlayback(false);
      });
      el.variationsTrack.appendChild(btn);
    });
  }

  function drawTrace(ctx, samples, w, h, color, lineWidth) {
    if (!samples || samples.length === 0) return;
    const mid = h / 2;
    const amp = h * 0.42;
    const step = Math.max(1, Math.floor(samples.length / w));
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    for (let x = 0; x < w; x++) {
      const start = Math.floor((x / w) * samples.length);
      let minV = 1, maxV = -1;
      for (let j = 0; j < step && start + j < samples.length; j++) {
        const s = samples[start + j];
        if (s < minV) minV = s;
        if (s > maxV) maxV = s;
      }
      ctx.moveTo(x + 0.5, mid - maxV * amp);
      ctx.lineTo(x + 0.5, mid - minV * amp);
    }
    ctx.stroke();
  }

  function drawWaveform() {
    const canvas = el.waveCanvas;
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = root.devicePixelRatio || 1;
    const w = Math.max(200, Math.floor(rect.width));
    const h = Math.max(120, Math.floor(rect.height));
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // Subtle acoustic graticule (0 dB, -6 dB, center axis)
    ctx.strokeStyle = 'rgba(236, 238, 241, 0.06)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 1; i <= 7; i++) {
      const gx = Math.round((w * i) / 8) + 0.5;
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
    }
    const mid = Math.round(h / 2) + 0.5;
    ctx.moveTo(0, mid); ctx.lineTo(w, mid);
    ctx.moveTo(0, Math.round(h * 0.25) + 0.5); ctx.lineTo(w, Math.round(h * 0.25) + 0.5);
    ctx.moveTo(0, Math.round(h * 0.75) + 0.5); ctx.lineTo(w, Math.round(h * 0.75) + 0.5);
    ctx.stroke();

    if (!state.result) return;
    const activeAudio = getActivePlaybackAudio();

    // Optional ghost raw waveform behind clean trace
    if (state.view.ghostRaw && state.view.audition === 'clean' && state.sourceAudio) {
      drawTrace(ctx, state.sourceAudio.channels[0], w, h, 'rgba(105, 114, 130, 0.45)', 1);
    }

    // Highlight seamless loop crossfade region at loop head
    if (state.config.seamlessLoop && state.result.crossfadeSamples > 0 && state.view.audition === 'clean') {
      const ratio = state.result.crossfadeSamples / Math.max(1, state.result.processed.length);
      const xfadeW = Math.max(8, Math.round(w * ratio));
      ctx.fillStyle = 'rgba(224, 138, 60, 0.14)';
      ctx.fillRect(0, 0, xfadeW, h);
      ctx.strokeStyle = '#e08a3c';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(xfadeW + 0.5, 0);
      ctx.lineTo(xfadeW + 0.5, h);
      ctx.stroke();
    }

    // Main active waveform trace
    const traceColor = state.view.audition === 'raw' ? '#a5abb6' : '#54ad9b';
    drawTrace(ctx, activeAudio.channels[0], w, h, traceColor, 1.25);

    // Live playhead
    if (state.playback.playing && state.playback.ctx && state.playback.durationSec > 0) {
      const elapsed = state.playback.ctx.currentTime - state.playback.startedAt;
      const posSec = state.playback.looping ? (elapsed % state.playback.durationSec) : Math.min(elapsed, state.playback.durationSec);
      const px = Math.round((posSec / state.playback.durationSec) * w) + 0.5;
      ctx.strokeStyle = '#eceef1';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, h);
      ctx.stroke();
    }
  }

  function loadSample(sampleId) {
    const sample = Samples.get(sampleId);
    state.sourceAudio = sample.audio;
    state.isCustomSource = false;
    state.activeSampleId = sample.id;
    state.assetName = sample.name;
    state.view.activeVariantIndex = 0;
    Object.assign(state.config, sample.recommendedConfig);
    document.querySelectorAll('[data-sample]').forEach((b) => {
      b.classList.toggle('active', b.dataset.sample === sample.id);
    });
    syncControlsFromState();
    recompute();
  }

  async function handleAudioUpload(file) {
    if (!file) return;
    try {
      const arr = await file.arrayBuffer();
      const AudioCtx = root.AudioContext || root.webkitAudioContext;
      const ctx = new AudioCtx();
      const decoded = await ctx.decodeAudioData(arr);
      const channels = [];
      for (let c = 0; c < decoded.numberOfChannels; c++) {
        channels.push(new Float32Array(decoded.getChannelData(c)));
      }
      ctx.close();

      state.sourceAudio = {
        sampleRate: decoded.sampleRate,
        channels,
        length: decoded.length
      };
      state.isCustomSource = true;
      state.assetName = sanitizeName(file.name);
      state.view.activeVariantIndex = 0;
      document.querySelectorAll('[data-sample]').forEach((b) => b.classList.remove('active'));
      syncControlsFromState();
      recompute();
      showToast(`Loaded ${file.name} (${decoded.sampleRate} Hz, ${decoded.duration.toFixed(2)}s)`);
    } catch (e) {
      showToast('Could not decode audio file');
    }
  }

  function bindEvents() {
    el.editionTag.textContent = 'v1.0.0 Web Demo';
    updateDemoLabels();

    document.querySelectorAll('[data-sample]').forEach((btn) => {
      btn.addEventListener('click', () => loadSample(btn.dataset.sample));
    });

    el.assetNameInput.addEventListener('input', () => {
      state.assetName = el.assetNameInput.value;
      renderManifestPreview();
    });

    el.openAudioBtn.addEventListener('click', () => el.audioFileInput.click());
    el.audioFileInput.addEventListener('change', () => {
      handleAudioUpload(el.audioFileInput.files[0]);
      el.audioFileInput.value = '';
    });

    ['dragenter', 'dragover'].forEach((evt) => {
      el.scopeWrap.addEventListener(evt, (e) => {
        e.preventDefault();
        el.scopeWrap.classList.add('drag-over');
      });
    });
    ['dragleave', 'drop'].forEach((evt) => {
      el.scopeWrap.addEventListener(evt, (e) => {
        e.preventDefault();
        el.scopeWrap.classList.remove('drag-over');
      });
    });
    el.scopeWrap.addEventListener('drop', (e) => {
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleAudioUpload(e.dataTransfer.files[0]);
      }
    });

    el.removeDcCheck.addEventListener('change', () => { state.config.removeDc = el.removeDcCheck.checked; recompute(); });
    el.forceMonoCheck.addEventListener('change', () => { state.config.forceMono = el.forceMonoCheck.checked; recompute(); });
    el.trimSilenceCheck.addEventListener('change', () => {
      state.config.trimSilence = el.trimSilenceCheck.checked;
      updateDependentStates();
      recompute();
    });
    el.trimThreshRange.addEventListener('input', () => {
      state.config.trimThresholdDb = Number(el.trimThreshRange.value);
      el.trimThreshVal.textContent = `${state.config.trimThresholdDb} dB`;
      recompute();
    });
    el.trimPadRange.addEventListener('input', () => {
      state.config.trimPadMs = Number(el.trimPadRange.value);
      el.trimPadVal.textContent = `${state.config.trimPadMs} ms`;
      recompute();
    });

    el.seamlessLoopCheck.addEventListener('change', () => {
      state.config.seamlessLoop = el.seamlessLoopCheck.checked;
      updateDependentStates();
      recompute();
    });
    el.crossfadeRange.addEventListener('input', () => {
      state.config.crossfadeMs = Number(el.crossfadeRange.value);
      el.crossfadeVal.textContent = `${state.config.crossfadeMs} ms`;
      updateDependentStates();
      recompute();
    });
    el.fadeInRange.addEventListener('input', () => {
      state.config.fadeInMs = Number(el.fadeInRange.value);
      el.fadeInVal.textContent = `${state.config.fadeInMs} ms`;
      recompute();
    });
    el.fadeOutRange.addEventListener('input', () => {
      state.config.fadeOutMs = Number(el.fadeOutRange.value);
      el.fadeOutVal.textContent = `${state.config.fadeOutMs} ms`;
      recompute();
    });

    document.querySelectorAll('[data-norm-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.config.normMode = btn.dataset.normMode;
        if (state.config.normMode === 'peak' && state.config.targetDb < -12) state.config.targetDb = -1.0;
        if (state.config.normMode === 'rms' && state.config.targetDb > -8) state.config.targetDb = -16.0;
        syncControlsFromState();
        recompute();
      });
    });

    el.targetDbRange.addEventListener('input', () => {
      state.config.targetDb = Number(el.targetDbRange.value);
      el.targetDbVal.textContent = `${state.config.targetDb.toFixed(1)} dB`;
      updateDependentStates();
      recompute();
    });
    el.bitDepthSelect.addEventListener('change', () => {
      state.config.bitDepth = Number(el.bitDepthSelect.value);
      recompute();
    });
    el.unityUsageSelect.addEventListener('change', () => {
      state.config.unityUsage = el.unityUsageSelect.value;
      renderManifestPreview();
    });

    el.varCountRange.addEventListener('input', () => {
      state.config.variationCount = Number(el.varCountRange.value);
      el.varCountVal.textContent = String(state.config.variationCount);
      updateDependentStates();
      recompute();
    });
    el.varSpreadRange.addEventListener('input', () => {
      state.config.variationSemitones = Number(el.varSpreadRange.value);
      el.varSpreadVal.textContent = `${state.config.variationSemitones.toFixed(1)} st`;
      recompute();
    });

    document.querySelectorAll('[data-audition]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.view.audition = btn.dataset.audition;
        document.querySelectorAll('[data-audition]').forEach((b) => {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        stopPlayback();
        drawWaveform();
      });
    });

    el.overlayRawBtn.addEventListener('click', () => {
      state.view.ghostRaw = !state.view.ghostRaw;
      el.overlayRawBtn.setAttribute('aria-pressed', String(state.view.ghostRaw));
      drawWaveform();
    });

    el.playToggleBtn.addEventListener('click', () => {
      if (state.playback.playing) stopPlayback();
      else startPlayback(false);
    });
    el.seamTestBtn.addEventListener('click', () => startPlayback(true));

    document.querySelectorAll('[data-manifest]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.view.manifestTab = btn.dataset.manifest;
        document.querySelectorAll('[data-manifest]').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });
        renderManifestPreview();
      });
    });

    el.copyManifestBtn.addEventListener('click', async () => {
      if (state.isCustomSource) {
        showToast('Custom preset copy is included in the $12 Offline Edition');
        return;
      }
      try {
        await navigator.clipboard.writeText(getCurrentManifestText());
        showToast('Copied sample preset to clipboard');
      } catch (_) {
        showToast('Select text inside preview to copy');
      }
    });

    el.exportWavBtn.addEventListener('click', () => {
      if (!state.result) return;
      if (state.isCustomSource) {
        showToast('Custom WAV exports are included in the $12 Offline Edition');
        return;
      }
      const id = state.activeSampleId || 'fluorescent';
      downloadStaticFile(`samples/${id}.wav`, `${id}_sample.wav`);
      showToast(`Downloaded pre-baked sample ${id}.wav`);
    });

    el.exportZipBtn.addEventListener('click', () => {
      if (!state.result) return;
      if (state.isCustomSource) {
        showToast('Custom audio ZIP bundles are included in the $12 Offline Edition');
        return;
      }
      const id = state.activeSampleId || 'fluorescent';
      downloadStaticFile(`samples/${id}_bundle.zip`, `${id}_seambench_sample_bundle.zip`);
      showToast(`Downloaded pre-baked sample bundle (${id})`);
    });

    window.addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (state.playback.playing) stopPlayback();
        else startPlayback(false);
      } else if (e.key === 'l' || e.key === 'L') {
        startPlayback(true);
      } else if (e.key === 'r' || e.key === 'R') {
        el.overlayRawBtn.click();
      }
    });

    window.addEventListener('resize', drawWaveform);
  }

  function animatePlayhead() {
    if (state.playback.playing) drawWaveform();
    requestAnimationFrame(animatePlayhead);
  }

  bindEvents();
  loadSample('fluorescent');
  requestAnimationFrame(animatePlayhead);
})(window);
