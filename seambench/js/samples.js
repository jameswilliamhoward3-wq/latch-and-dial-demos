/* SeamBench — Original Procedural Game-Audio Sample Clips (with Realistic Raw Defects) */
(function (root) {
  'use strict';
  const SB = (root.SeamBench = root.SeamBench || {});

  // Deterministic PRNG so samples are 100% reproducible in browser & Node tests
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Sample 1: Fluorescent Fixture Hum (2.2s stereo ambient loop with DC offset, low gain, and audible loop seam jump)
  function buildFluorescentHum() {
    const sr = 44100;
    const len = Math.round(sr * 2.2);
    const left = new Float32Array(len);
    const right = new Float32Array(len);
    const rand = mulberry32(104729);
    const dcBias = 0.085; // Deliberate DC offset defect

    for (let i = 0; i < len; i++) {
      const t = i / sr;
      // 60Hz mains hum + 120Hz ballast buzz + subtle high harmonic shimmer + non-integer LFO drift so raw seam clicks
      const drift = 0.72 + 0.28 * Math.sin(2 * Math.PI * 0.37 * t + 0.9);
      const base =
        0.14 * Math.sin(2 * Math.PI * 60 * t) +
        0.10 * Math.sin(2 * Math.PI * 120 * t + 0.3) +
        0.045 * Math.sin(2 * Math.PI * 240 * t + 1.1) +
        0.02 * Math.sin(2 * Math.PI * 1860 * t) * drift;
      const hiss = (rand() * 2 - 1) * 0.012;
      const stereoDiff = 0.015 * Math.sin(2 * Math.PI * 120.4 * t);
      left[i] = base * drift + hiss + dcBias;
      right[i] = base * drift - stereoDiff + hiss + dcBias * 0.9;
    }

    return {
      id: 'fluorescent',
      name: 'fixture_ballast_hum_loop',
      label: 'Ballast Hum (Loop)',
      description: 'Ambient fixture drone with +0.085 DC offset and an un-crossfaded clicking loop seam',
      audio: { sampleRate: sr, channels: [left, right], length: len },
      recommendedConfig: {
        forceMono: false,
        removeDc: true,
        trimSilence: false,
        trimThresholdDb: -48,
        trimPadMs: 8,
        seamlessLoop: true,
        crossfadeMs: 180,
        fadeInMs: 0,
        fadeOutMs: 0,
        normMode: 'rms',
        targetDb: -16.0,
        bitDepth: 16,
        variationCount: 1,
        variationSemitones: 1.0,
        unityUsage: 'ambientLoop'
      }
    };
  }

  // Sample 2: Harbor Stone Footstep (0.9s clip with 240ms dead leading silence, -15 dB quiet peak, stereo to mono fold)
  function buildStoneFootstep() {
    const sr = 44100;
    const len = Math.round(sr * 0.9);
    const left = new Float32Array(len);
    const right = new Float32Array(len);
    const rand = mulberry32(48271);
    const startIdx = Math.round(sr * 0.24);
    const hitLen = Math.round(sr * 0.22);

    let lp = 0;
    for (let i = 0; i < len; i++) {
      // Quiet room floor in dead air regions
      let s = (rand() * 2 - 1) * 0.0005;
      if (i >= startIdx && i < startIdx + hitLen) {
        const dt = (i - startIdx) / sr;
        const envThump = Math.exp(-dt * 38);
        const envGrit = Math.exp(-dt * 24) * (1 - Math.exp(-dt * 260));
        const thump = Math.sin(2 * Math.PI * (125 - 65 * dt) * dt) * envThump * 0.16;
        const noise = (rand() * 2 - 1);
        lp = lp * 0.72 + noise * 0.28;
        const grit = (noise - lp) * envGrit * 0.14;
        s += thump + grit;
      }
      left[i] = s + 0.015;
      right[i] = s * 0.96 + 0.015;
    }

    return {
      id: 'footstep',
      name: 'harbor_stone_footstep',
      label: 'Stone Footstep (SFX)',
      description: 'Quiet 3D footstep with 240ms dead leading silence ready for trim, mono fold, and 4 pitch variants',
      audio: { sampleRate: sr, channels: [left, right], length: len },
      recommendedConfig: {
        forceMono: true,
        removeDc: true,
        trimSilence: true,
        trimThresholdDb: -40,
        trimPadMs: 6,
        seamlessLoop: false,
        crossfadeMs: 120,
        fadeInMs: 2,
        fadeOutMs: 14,
        normMode: 'peak',
        targetDb: -1.0,
        bitDepth: 16,
        variationCount: 4,
        variationSemitones: 1.5,
        unityUsage: 'sfx3d'
      }
    };
  }

  // Sample 3: Brass Latch Switch (0.65s UI/mechanical click with trailing dead air + slight clipping spike)
  function buildBrassLatch() {
    const sr = 44100;
    const len = Math.round(sr * 0.65);
    const mono = new Float32Array(len);
    const rand = mulberry32(99173);
    const clickA = Math.round(sr * 0.12);
    const clickB = Math.round(sr * 0.175);

    for (let i = 0; i < len; i++) {
      let s = (rand() * 2 - 1) * 0.0003;
      if (i >= clickA && i < clickA + 2200) {
        const dt = (i - clickA) / sr;
        const env = Math.exp(-dt * 110);
        s += (Math.sin(2 * Math.PI * 1950 * dt) * 0.5 + Math.sin(2 * Math.PI * 3420 * dt) * 0.35 + (rand() * 2 - 1) * 0.45) * env * 1.15;
      }
      if (i >= clickB && i < clickB + 4400) {
        const dt = (i - clickB) / sr;
        const env = Math.exp(-dt * 55);
        s += (Math.sin(2 * Math.PI * 820 * dt) * 0.55 + Math.sin(2 * Math.PI * 2680 * dt) * 0.25) * env * 0.65;
      }
      mono[i] = Math.max(-1, Math.min(1, s));
    }

    return {
      id: 'latch',
      name: 'brass_switch_latch',
      label: 'Brass Switch (UI)',
      description: 'Sharp mechanical latch with 120ms pre-delay, trailing silence, and transient peak near 0 dBFS',
      audio: { sampleRate: sr, channels: [mono], length: len },
      recommendedConfig: {
        forceMono: true,
        removeDc: true,
        trimSilence: true,
        trimThresholdDb: -44,
        trimPadMs: 4,
        seamlessLoop: false,
        crossfadeMs: 100,
        fadeInMs: 1,
        fadeOutMs: 10,
        normMode: 'peak',
        targetDb: -1.5,
        bitDepth: 16,
        variationCount: 3,
        variationSemitones: 1.0,
        unityUsage: 'ui2d'
      }
    };
  }

  SB.Samples = {
    list() {
      return [
        buildFluorescentHum(),
        buildStoneFootstep(),
        buildBrassLatch()
      ];
    },
    get(id) {
      const all = this.list();
      return all.find((s) => s.id === id) || all[0];
    }
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SB.Samples;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
