/* SeamBench — Deterministic Audio DSP Engine (DC Removal, Silence Trim, Seamless Crossfade Loop, Loudness Normalization, SFX Variations & QA) */
(function (root) {
  'use strict';
  const SB = (root.SeamBench = root.SeamBench || {});

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function dbToLinear(db) {
    return Math.pow(10, db / 20);
  }

  function linearToDb(lin) {
    if (lin <= 1e-9) return -120;
    return 20 * Math.log10(lin);
  }

  function cloneAudio(audio) {
    return {
      sampleRate: audio.sampleRate,
      channels: audio.channels.map((ch) => new Float32Array(ch)),
      length: audio.channels[0].length
    };
  }

  function computeMetrics(audio) {
    const chCount = audio.channels.length;
    const len = audio.channels[0].length;
    if (len === 0) {
      return {
        durationSec: 0,
        peakLinear: 0,
        peakDb: -120,
        rmsLinear: 0,
        rmsDb: -120,
        dcOffset: 0,
        clippedSamples: 0,
        seamDelta: 0
      };
    }

    let peak = 0;
    let sumSq = 0;
    let maxDc = 0;
    let clipped = 0;
    let maxSeam = 0;

    for (let c = 0; c < chCount; c++) {
      const ch = audio.channels[c];
      let sum = 0;
      for (let i = 0; i < len; i++) {
        const s = ch[i];
        const a = Math.abs(s);
        if (a > peak) peak = a;
        if (a >= 0.9999) clipped++;
        sumSq += s * s;
        sum += s;
      }
      const dc = Math.abs(sum / len);
      if (dc > maxDc) maxDc = dc;
      const seam = Math.abs(ch[len - 1] - ch[0]);
      if (seam > maxSeam) maxSeam = seam;
    }

    const rms = Math.sqrt(sumSq / (len * chCount));
    return {
      durationSec: len / audio.sampleRate,
      peakLinear: peak,
      peakDb: Number(linearToDb(peak).toFixed(2)),
      rmsLinear: rms,
      rmsDb: Number(linearToDb(rms).toFixed(2)),
      dcOffset: Number(maxDc.toFixed(6)),
      clippedSamples: clipped,
      seamDelta: Number(maxSeam.toFixed(5))
    };
  }

  // 1. Fold stereo to mono (critical for 3D spatialized SFX in Unity/Godot)
  function foldToMono(audio) {
    if (audio.channels.length === 1) return cloneAudio(audio);
    const len = audio.channels[0].length;
    const mono = new Float32Array(len);
    const chCount = audio.channels.length;
    const scale = 1 / chCount;
    for (let i = 0; i < len; i++) {
      let acc = 0;
      for (let c = 0; c < chCount; c++) acc += audio.channels[c][i];
      mono[i] = acc * scale;
    }
    return { sampleRate: audio.sampleRate, channels: [mono], length: len };
  }

  // 2. Exact DC offset removal per channel
  function removeDcOffset(audio) {
    const out = cloneAudio(audio);
    for (let c = 0; c < out.channels.length; c++) {
      const ch = out.channels[c];
      let sum = 0;
      for (let i = 0; i < ch.length; i++) sum += ch[i];
      const mean = ch.length > 0 ? sum / ch.length : 0;
      for (let i = 0; i < ch.length; i++) ch[i] -= mean;
    }
    return out;
  }

  // Find nearest zero crossing to avoid click at trim cut
  function findNearestZeroCrossing(ch, idx, searchRadius, direction) {
    const maxR = Math.min(searchRadius, ch.length - 2);
    for (let step = 0; step <= maxR; step++) {
      const i = clamp(idx + step * direction, 1, ch.length - 2);
      if ((ch[i - 1] <= 0 && ch[i] >= 0) || (ch[i - 1] >= 0 && ch[i] <= 0)) {
        return i;
      }
    }
    return clamp(idx, 0, ch.length - 1);
  }

  // 3. Auto-trim leading & trailing silence with safety pad & zero-crossing snap
  function trimSilence(audio, thresholdDb, padMs) {
    const len = audio.channels[0].length;
    if (len < 16) return { audio: cloneAudio(audio), startSample: 0, endSample: len };

    const thresh = dbToLinear(thresholdDb == null ? -42 : thresholdDb);
    const padSamples = Math.round(((padMs == null ? 6 : padMs) / 1000) * audio.sampleRate);
    const chCount = audio.channels.length;

    let firstActive = 0;
    let found = false;
    for (let i = 0; i < len; i++) {
      let amp = 0;
      for (let c = 0; c < chCount; c++) {
        const a = Math.abs(audio.channels[c][i]);
        if (a > amp) amp = a;
      }
      if (amp >= thresh) {
        firstActive = i;
        found = true;
        break;
      }
    }
    if (!found) {
      return { audio: cloneAudio(audio), startSample: 0, endSample: len };
    }

    let lastActive = len - 1;
    for (let i = len - 1; i >= firstActive; i--) {
      let amp = 0;
      for (let c = 0; c < chCount; c++) {
        const a = Math.abs(audio.channels[c][i]);
        if (a > amp) amp = a;
      }
      if (amp >= thresh) {
        lastActive = i;
        break;
      }
    }

    let start = Math.max(0, firstActive - padSamples);
    let end = Math.min(len, lastActive + padSamples + 1);

    start = findNearestZeroCrossing(audio.channels[0], start, 256, -1);
    end = Math.min(len, findNearestZeroCrossing(audio.channels[0], end - 1, 256, 1) + 1);
    if (end - start < 64) {
      start = 0;
      end = len;
    }

    const sliced = {
      sampleRate: audio.sampleRate,
      channels: audio.channels.map((ch) => ch.slice(start, end)),
      length: end - start
    };
    return { audio: sliced, startSample: start, endSample: end };
  }

  // 4. Seamless equal-power loop crossfade (folds tail over head cleanly so wrap-around delta -> ~0)
  function buildSeamlessLoop(audio, crossfadeMs) {
    const len = audio.channels[0].length;
    const requested = Math.round(((crossfadeMs || 120) / 1000) * audio.sampleRate);
    const xfade = Math.max(16, Math.min(requested, Math.floor(len * 0.35)));
    if (len <= xfade * 2) return { audio: cloneAudio(audio), crossfadeSamples: 0 };

    const outLen = len - xfade;
    const channels = audio.channels.map((src) => {
      const dst = new Float32Array(outLen);
      // Copy main body first
      for (let i = xfade; i < outLen; i++) {
        dst[i] = src[i];
      }
      // Equal-power blend: head [0..xfade) fades in while tail [outLen..len) fades out
      for (let i = 0; i < xfade; i++) {
        const t = i / (xfade - 1);
        const gainIn = Math.sin(t * Math.PI * 0.5);
        const gainOut = Math.cos(t * Math.PI * 0.5);
        dst[i] = src[i] * gainIn + src[outLen + i] * gainOut;
      }
      return dst;
    });

    return {
      audio: { sampleRate: audio.sampleRate, channels, length: outLen },
      crossfadeSamples: xfade
    };
  }

  // 5. Micro fade-in / fade-out for one-shot SFX click protection
  function applyEdgeFades(audio, fadeInMs, fadeOutMs) {
    const out = cloneAudio(audio);
    const len = out.length;
    const inSamples = Math.min(Math.floor(len / 3), Math.round(((fadeInMs || 0) / 1000) * out.sampleRate));
    const outSamples = Math.min(Math.floor(len / 3), Math.round(((fadeOutMs || 0) / 1000) * out.sampleRate));

    for (let c = 0; c < out.channels.length; c++) {
      const ch = out.channels[c];
      for (let i = 0; i < inSamples; i++) {
        const g = inSamples > 1 ? i / (inSamples - 1) : 1;
        ch[i] *= g;
      }
      for (let i = 0; i < outSamples; i++) {
        const g = outSamples > 1 ? (outSamples - 1 - i) / (outSamples - 1) : 0;
        ch[len - outSamples + i] *= g;
      }
    }
    return out;
  }

  // 6. Peak or RMS Loudness Normalization with soft-knee safety limiter (prevents digital clipping)
  function normalizeAudio(audio, mode, targetDb) {
    if (!mode || mode === 'none') return cloneAudio(audio);
    const out = cloneAudio(audio);
    const m = computeMetrics(out);
    if (m.peakLinear < 1e-7) return out;

    const ceilingLinear = dbToLinear(-0.3);
    let gain = 1;
    if (mode === 'peak') {
      const targetLin = dbToLinear(clamp(targetDb == null ? -1.0 : targetDb, -12, -0.1));
      gain = targetLin / m.peakLinear;
    } else if (mode === 'rms') {
      const targetLin = dbToLinear(clamp(targetDb == null ? -16.0 : targetDb, -30, -8));
      gain = m.rmsLinear > 1e-7 ? targetLin / m.rmsLinear : 1;
    }

    // Apply gain + smooth tanh safety ceiling above -1.5 dBFS so RMS normalization never clips
    const knee = dbToLinear(-1.5);
    for (let c = 0; c < out.channels.length; c++) {
      const ch = out.channels[c];
      for (let i = 0; i < ch.length; i++) {
        let s = ch[i] * gain;
        const a = Math.abs(s);
        if (a > knee) {
          const excess = (a - knee) / (ceilingLinear - knee);
          const shaped = knee + (ceilingLinear - knee) * Math.tanh(excess);
          s = Math.sign(s) * Math.min(ceilingLinear, shaped);
        }
        ch[i] = clamp(s, -ceilingLinear, ceilingLinear);
      }
    }
    return out;
  }

  // 7. Generate subtle pitch-shifted SFX variations using clean linear resampling
  function generateVariations(audio, count, spreadSemitones) {
    const n = Math.max(1, Math.min(6, Math.round(count || 1)));
    if (n <= 1) return [];
    const maxSemi = clamp(spreadSemitones == null ? 1.5 : spreadSemitones, 0.25, 6);
    const variants = [];

    for (let v = 0; v < n; v++) {
      // Deterministic symmetric spread around 0 semitones
      const norm = n === 1 ? 0 : (v / (n - 1)) * 2 - 1;
      const semitones = Number((norm * maxSemi).toFixed(2));
      const ratio = Math.pow(2, semitones / 12);
      const srcLen = audio.length;
      const dstLen = Math.max(64, Math.round(srcLen / ratio));

      const channels = audio.channels.map((src) => {
        const dst = new Float32Array(dstLen);
        for (let i = 0; i < dstLen; i++) {
          const pos = i * ratio;
          const idx = Math.floor(pos);
          const frac = pos - idx;
          const s0 = src[Math.min(srcLen - 1, idx)];
          const s1 = src[Math.min(srcLen - 1, idx + 1)];
          dst[i] = s0 + (s1 - s0) * frac;
        }
        return dst;
      });

      variants.push({
        index: v + 1,
        semitones,
        ratio: Number(ratio.toFixed(4)),
        audio: { sampleRate: audio.sampleRate, channels, length: dstLen }
      });
    }
    return variants;
  }

  // 8. Deterministic Audio QA Audit
  function runQaAudit(audio, cfg) {
    const m = computeMetrics(audio);
    const checks = [
      {
        id: 'zero_clipping',
        label: 'Zero clipped samples',
        pass: m.clippedSamples === 0 && m.peakDb <= -0.1,
        detail: `${m.clippedSamples} clips · Peak ${m.peakDb} dBFS`
      },
      {
        id: 'dc_centered',
        label: 'DC offset centered',
        pass: m.dcOffset < 0.002,
        detail: `DC offset ${m.dcOffset.toFixed(5)}`
      },
      {
        id: 'loop_seam',
        label: cfg.seamlessLoop ? 'Click-free seamless loop boundary' : 'Clean edge fade boundaries',
        pass: cfg.seamlessLoop
          ? m.seamDelta < 0.015
          : (Math.abs(audio.channels[0][0]) < 0.02 && Math.abs(audio.channels[0][audio.length - 1]) < 0.02),
        detail: cfg.seamlessLoop
          ? `Seam delta ${m.seamDelta.toFixed(5)}`
          : `Head ${Math.abs(audio.channels[0][0]).toFixed(4)} · Tail ${Math.abs(audio.channels[0][audio.length - 1]).toFixed(4)}`
      },
      {
        id: 'loudness_range',
        label: 'Game-ready loudness headroom',
        pass: m.peakDb >= -12 && m.peakDb <= -0.1,
        detail: `Peak ${m.peakDb} dBFS · RMS ${m.rmsDb} dBFS`
      },
      {
        id: 'sample_format',
        label: 'Standard engine PCM rate',
        pass: audio.sampleRate === 44100 || audio.sampleRate === 48000,
        detail: `${audio.sampleRate} Hz · ${audio.channels.length === 1 ? 'Mono' : 'Stereo'} · ${m.durationSec.toFixed(2)}s`
      }
    ];

    return {
      metrics: m,
      allPassed: checks.every((c) => c.pass),
      checks
    };
  }

  // Full End-to-End Deterministic DSP Pipeline
  function processPipeline(sourceAudio, config) {
    const startMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const cfg = Object.assign({
      forceMono: false,
      removeDc: true,
      trimSilence: true,
      trimThresholdDb: -42,
      trimPadMs: 6,
      seamlessLoop: false,
      crossfadeMs: 140,
      fadeInMs: 4,
      fadeOutMs: 12,
      normMode: 'peak', // 'none' | 'peak' | 'rms'
      targetDb: -1.0,
      bitDepth: 16,
      variationCount: 1,
      variationSemitones: 1.5,
      unityUsage: 'sfx3d' // 'sfx3d' | 'ambientLoop' | 'ui2d'
    }, config || {});

    const rawMetrics = computeMetrics(sourceAudio);
    let work = cloneAudio(sourceAudio);
    if (cfg.forceMono) {
      work = foldToMono(work);
    }
    if (cfg.removeDc) {
      work = removeDcOffset(work);
    }

    let trimStart = 0;
    let trimEnd = work.length;
    if (cfg.trimSilence) {
      const trimmed = trimSilence(work, cfg.trimThresholdDb, cfg.trimPadMs);
      work = trimmed.audio;
      trimStart = trimmed.startSample;
      trimEnd = trimmed.endSample;
    }

    let crossfadeSamples = 0;
    if (cfg.seamlessLoop) {
      const looped = buildSeamlessLoop(work, cfg.crossfadeMs);
      work = looped.audio;
      crossfadeSamples = looped.crossfadeSamples;
    } else {
      work = applyEdgeFades(work, cfg.fadeInMs, cfg.fadeOutMs);
    }

    if (cfg.normMode !== 'none') {
      work = normalizeAudio(work, cfg.normMode, cfg.targetDb);
    }

    // Re-center tiny residual DC if loop/fades shifted mean slightly
    if (cfg.removeDc) {
      work = removeDcOffset(work);
    }

    const variations = generateVariations(work, cfg.variationCount, cfg.variationSemitones);
    const qa = runQaAudit(work, cfg);
    const elapsedMs = Math.max(0.1, (typeof performance !== 'undefined' ? performance.now() : Date.now()) - startMs);

    return {
      processed: work,
      rawMetrics,
      trimStart,
      trimEnd,
      crossfadeSamples,
      variations,
      qa,
      config: cfg,
      elapsedMs: Number(elapsedMs.toFixed(1))
    };
  }

  SB.DSP = {
    clamp,
    dbToLinear,
    linearToDb,
    cloneAudio,
    computeMetrics,
    foldToMono,
    removeDcOffset,
    trimSilence,
    buildSeamlessLoop,
    applyEdgeFades,
    normalizeAudio,
    generateVariations,
    runQaAudit,
    processPipeline
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SB.DSP;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
