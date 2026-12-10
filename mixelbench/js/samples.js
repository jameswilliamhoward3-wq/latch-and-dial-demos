/* MixelBench — Built-in Original Procedural Pixel-Art Sample Sheets (with Realistic Defects) */
(function (root) {
  'use strict';
  const MB = (root.MixelBench = root.MixelBench || {});

  function makeBuf(w, h) {
    return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) };
  }

  function setPx(buf, x, y, r, g, b, a) {
    if (x < 0 || y < 0 || x >= buf.width || y >= buf.height) return;
    const i = (y * buf.width + x) * 4;
    buf.data[i] = r;
    buf.data[i + 1] = g;
    buf.data[i + 2] = b;
    buf.data[i + 3] = a == null ? 255 : a;
  }

  function drawGrid(buf, ox, oy, rows, legend) {
    for (let y = 0; y < rows.length; y++) {
      const row = rows[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        const col = legend[ch];
        if (col) setPx(buf, ox + x, oy + y, col[0], col[1], col[2], col[3] == null ? 255 : col[3]);
      }
    }
  }

  // Deliberately simulate realistic messy export defects (2x blurry upscale + pale alpha halos + slight color drift)
  function injectRealisticDefects(cleanBuf, scale, addWhiteHalo, bgFill) {
    const s = scale || 2;
    const w = cleanBuf.width * s;
    const h = cleanBuf.height * s;
    const out = makeBuf(w, h);

    if (bgFill) {
      for (let i = 0; i < w * h; i++) {
        out.data[i * 4] = bgFill[0];
        out.data[i * 4 + 1] = bgFill[1];
        out.data[i * 4 + 2] = bgFill[2];
        out.data[i * 4 + 3] = 255;
      }
    }

    // Scale up with slight sub-pixel variation to simulate mixels/anti-aliasing
    for (let y = 0; y < cleanBuf.height; y++) {
      for (let x = 0; x < cleanBuf.width; x++) {
        const si = (y * cleanBuf.width + x) * 4;
        const r = cleanBuf.data[si];
        const g = cleanBuf.data[si + 1];
        const b = cleanBuf.data[si + 2];
        const a = cleanBuf.data[si + 3];
        if (a === 0) continue;

        for (let dy = 0; dy < s; dy++) {
          for (let dx = 0; dx < s; dx++) {
            const jitter = ((x + y + dx) % 3) * 4 - 4;
            setPx(
              out,
              x * s + dx,
              y * s + dy,
              Math.max(0, Math.min(255, r + jitter)),
              Math.max(0, Math.min(255, g + jitter)),
              Math.max(0, Math.min(255, b + jitter)),
              255
            );
          }
        }
      }
    }

    if (addWhiteHalo) {
      const snap = new Uint8ClampedArray(out.data);
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const i = (y * w + x) * 4;
          if (snap[i + 3] > 0) continue;
          const touches =
            snap[((y - 1) * w + x) * 4 + 3] > 200 ||
            snap[((y + 1) * w + x) * 4 + 3] > 200 ||
            snap[(y * w + (x - 1)) * 4 + 3] > 200 ||
            snap[(y * w + (x + 1)) * 4 + 3] > 200;
          if (touches) {
            // Classic ugly pale semi-transparent PNG halo
            setPx(out, x, y, 224, 228, 236, 92);
          }
        }
      }
    }

    return out;
  }

  // Sample 1: Lantern Watchman (4-frame walk cycle, unaligned heights + 2x mixels + pale alpha halos)
  function buildLanternWatchman() {
    const clean = makeBuf(88, 26);
    const L = {
      'k': [24, 26, 36],     // dark ink
      's': [74, 88, 108],    // steel blue-slate
      'h': [124, 146, 168],  // steel highlight
      'c': [178, 72, 54],    // rust cloak
      'd': [122, 42, 36],    // cloak shadow
      'f': [236, 198, 160],  // face
      'g': [250, 212, 92],   // lantern glow
      'o': [224, 134, 48],   // lantern brass
      'b': [62, 46, 40]      // boots
    };

    const frames = [
      // Frame 0: stride left
      [
        '....kkkk....',
        '...khhhhk...',
        '..kshhhhsk..',
        '..kskffksk..',
        '..kkcccckk..',
        '.kccddddccko',
        '.kcddccddkgo',
        '.kccddddckoo',
        '..kcccccck..',
        '..kddddddk..',
        '...kbbkbbk..',
        '..kbbk.kbbk.',
        '..kkk...kkk.'
      ],
      // Frame 1: contact bob down
      [
        '............',
        '....kkkk....',
        '...khhhhk...',
        '..kshhhhsk..',
        '..kskffksk..',
        '..kkcccckk..',
        '.kccddddccko',
        '.kcddccddkgo',
        '.kccddddckoo',
        '..kcccccck..',
        '..kddddddk..',
        '...kbbkbbk..',
        '...kkk.kkk..'
      ],
      // Frame 2: stride right
      [
        '....kkkk....',
        '...khhhhk...',
        '..kshhhhsk..',
        '..kskffksk..',
        '..kkcccckk..',
        '.kccddddccko',
        '.kcddccddkgo',
        '.kccddddckoo',
        '..kcccccck..',
        '..kddddddk..',
        '..kbbkkbbk..',
        '.kbbk...kbbk',
        '.kkk.....kkk'
      ],
      // Frame 3: passing pose
      [
        '............',
        '....kkkk....',
        '...khhhhk...',
        '..kshhhhsk..',
        '..kskffksk..',
        '..kkcccckk..',
        '.kccddddccko',
        '.kcddccddkgo',
        '.kccddddckoo',
        '..kcccccck..',
        '..kddddddk..',
        '...kbbbbk...',
        '...kkkkkk...'
      ]
    ];

    // Intentionally jitter X and Y offsets so MixelBench's pivot aligner noticeably stabilizes the walk cycle
    const offsets = [
      [4, 4],
      [25, 8],
      [48, 3],
      [70, 7]
    ];
    for (let i = 0; i < frames.length; i++) {
      drawGrid(clean, offsets[i][0], offsets[i][1], frames[i], L);
    }

    return {
      id: 'watchman',
      name: 'lantern_watchman_walk',
      label: 'Lantern Watchman (4f Walk)',
      description: '2x upscaled walk cycle with pale alpha halos and unaligned foot heights',
      buffer: injectRealisticDefects(clean, 2, true, null),
      recommendedConfig: {
        removeBg: false,
        pixelSize: 2,
        snapMode: 'majority',
        stripHalos: true,
        alphaCutoff: 150,
        erodeFringe: true,
        paletteId: 'dusk16',
        ditherMode: 'none',
        outlineMode: 'none',
        sliceMode: 'auto',
        pivotAlign: 'bottom-center',
        padding: 1,
        snapCellTo8: true,
        fps: 8
      }
    };
  }

  // Sample 2: Tidestone Slime (4-frame bounce on solid matte background — tests bg removal + outline + palette lock)
  function buildTidestoneSlime() {
    const clean = makeBuf(84, 24);
    const L = {
      'd': [32, 92, 96],
      'm': [62, 162, 152],
      'l': [132, 224, 202],
      'w': [242, 250, 246],
      'e': [18, 32, 42]
    };

    const frames = [
      [
        '....mmmm....',
        '..mmllllmm..',
        '.mllwwwwllm.',
        '.mlmmmmmmlm.',
        'dmmemmmmemmd',
        'dmmmmmmmmmmd',
        'ddmmmmmmmmdd',
        '.dddddddddd.'
      ],
      [
        '............',
        '..mmmmmmmm..',
        '.mllwwwwllm.',
        'mllmmmmmmllm',
        'dmemmmmmmemd',
        'ddmmmmmmmmdd',
        'dddddddddddd'
      ],
      [
        '....mmmm....',
        '...mllllm...',
        '..mlwwwwlm..',
        '..mlmmmmlm..',
        '.dmemmmmemd.',
        '.dmmmmmmmmd.',
        '.dmmmmmmmmd.',
        '..ddmmmmdd..',
        '...dddddd...'
      ],
      [
        '....mmmm....',
        '..mmllllmm..',
        '.mllwwwwllm.',
        '.mlmmmmmmlm.',
        'dmmemmmmemmd',
        'dmmmmmmmmmmd',
        '.ddmmmmmmdd.',
        '..dddddddd..'
      ]
    ];

    const offsets = [[4, 9], [25, 11], [47, 5], [67, 8]];
    for (let i = 0; i < frames.length; i++) {
      drawGrid(clean, offsets[i][0], offsets[i][1], frames[i], L);
    }

    return {
      id: 'slime',
      name: 'tidestone_slime_bounce',
      label: 'Tidestone Slime (Solid BG)',
      description: 'Matte off-white background with unaligned bounce frames and missing outline',
      buffer: injectRealisticDefects(clean, 2, false, [238, 240, 232]),
      recommendedConfig: {
        removeBg: true,
        bgTolerance: 28,
        pixelSize: 2,
        snapMode: 'majority',
        stripHalos: true,
        alphaCutoff: 140,
        erodeFringe: false,
        paletteId: 'coastal16',
        ditherMode: 'none',
        outlineMode: 'auto-dark',
        sliceMode: 'auto',
        pivotAlign: 'bottom-center',
        padding: 2,
        snapCellTo8: true,
        fps: 7
      }
    };
  }

  // Sample 3: Harbor Props Sheet (6 mixed-palette props for Tiled/icon sheet packing)
  function buildHarborProps() {
    const clean = makeBuf(78, 44);
    const L = {
      'k': [28, 22, 24],
      'w': [144, 92, 54],
      'W': [188, 134, 82],
      'd': [88, 52, 34],
      'g': [246, 204, 78],
      'G': [255, 240, 166],
      'r': [214, 58, 72],
      'R': [252, 134, 140],
      'b': [56, 132, 214],
      'B': [142, 210, 250],
      's': [108, 122, 138],
      'S': [182, 198, 214]
    };

    const crate = [
      'kkkkkkkkkk',
      'kWWWWWWWWk',
      'kWdwddwdWk',
      'kWdWWWWdWk',
      'kWdwWWwdWk',
      'kWdWWWWdWk',
      'kWdwddwdWk',
      'kddddddddk',
      'kkkkkkkkkk'
    ];
    const potion = [
      '...kkkk...',
      '...kWWk...',
      '....kk....',
      '..kkSSkk..',
      '.kSRRRrSk.',
      '.kSRrrrSk.',
      '.kSrrrrSk.',
      '..krrrrk..',
      '...kkkk...'
    ];
    const lantern = [
      '...kkkk...',
      '..kssssk..',
      '.kskGGksk.',
      '.kskGgksk.',
      '.kskggksk.',
      '.kssssssk.',
      '..kddddk..',
      '...kkkk...'
    ];
    const key = [
      '..kkkk....',
      '.kGggGk...',
      '.kGk.gk...',
      '.kGggGk...',
      '..kkkk....',
      '...kgk....',
      '...kgkk...',
      '...kgk....',
      '...kgkk...',
      '...kkk....'
    ];
    const gem = [
      '....kk....',
      '...kBBk...',
      '..kBbbBk..',
      '.kBbbbbBk.',
      '..kbbbbk..',
      '...kbbk...',
      '....kk....'
    ];
    const coin = [
      '..kkkk..',
      '.kGGGGk.',
      'kGggGgGk',
      'kGgGGggk',
      'kGgggggk',
      '.kggggk.',
      '..kkkk..'
    ];

    drawGrid(clean, 4, 4, crate, L);
    drawGrid(clean, 28, 3, potion, L);
    drawGrid(clean, 54, 6, lantern, L);
    drawGrid(clean, 7, 25, key, L);
    drawGrid(clean, 31, 26, gem, L);
    drawGrid(clean, 56, 27, coin, L);

    return {
      id: 'props',
      name: 'harbor_props_kit',
      label: 'Harbor Props (6 Icons)',
      description: 'Unevenly spaced props with mixed palettes and soft edges ready for sheet packing',
      buffer: injectRealisticDefects(clean, 2, true, null),
      recommendedConfig: {
        removeBg: false,
        pixelSize: 2,
        snapMode: 'majority',
        stripHalos: true,
        alphaCutoff: 145,
        erodeFringe: true,
        paletteId: 'endesga32',
        ditherMode: 'none',
        outlineMode: 'none',
        sliceMode: 'auto',
        pivotAlign: 'center',
        padding: 2,
        snapCellTo8: true,
        fps: 4
      }
    };
  }

  MB.Samples = {
    list() {
      return [
        buildLanternWatchman(),
        buildTidestoneSlime(),
        buildHarborProps()
      ];
    },
    get(id) {
      const all = this.list();
      return all.find((s) => s.id === id) || all[0];
    }
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = MB.Samples;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
