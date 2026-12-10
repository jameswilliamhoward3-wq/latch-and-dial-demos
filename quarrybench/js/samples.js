/**
 * QuarryBench v1.0.0 — 4 Hand-Crafted Studio Pixel Biomes (Zero external image dependencies)
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.QuarrySamples = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function hex(h) {
    const c = h.replace('#', '');
    return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16), 255];
  }

  function hash(x, y, s) {
    let h = (x * 374761393 + y * 668265263 + s * 1274126177) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  function makeTile(size, fn) {
    const data = new Uint8ClampedArray(size * size * 4);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const c = fn(x, y, size);
        const i = (y * size + x) * 4;
        data[i] = c[0]; data[i + 1] = c[1]; data[i + 2] = c[2]; data[i + 3] = c[3];
      }
    }
    return data;
  }

  function buildSamples() {
    // 1. Mossy Flagstone (16x16 lush meadow-top stone)
    const mossy = makeTile(16, (x, y) => {
      const n = hash(x, y, 11);
      if ((y % 4 === 0 && (x + Math.floor(y / 4) * 3) % 5 === 0) || n > 0.86) return hex('#568d5c');
      if (n > 0.62) return hex('#4b7d53');
      if (n < 0.14) return hex('#355c44');
      return hex('#406c4b');
    });

    // 2. Harbor Cobble (16x16 warm market-street brick & slate)
    const harbor = makeTile(16, (x, y) => {
      const row = Math.floor(y / 4);
      const off = (row % 2) * 4;
      const inGrout = (y % 4 === 0) || ((x + off) % 8 === 0);
      if (inGrout) return hex('#4f3c36');
      const n = hash(Math.floor((x + off) / 8), row, 23);
      if (y % 4 === 1) return n > 0.5 ? hex('#c98f64') : hex('#ba815a');
      return n > 0.55 ? hex('#a96f4d') : (n < 0.25 ? hex('#966044') : hex('#9f6748'));
    });

    // 3. Sandstone Ruins (16x16 warm desert masonry)
    const sand = makeTile(16, (x, y) => {
      const n = hash(x, y, 37);
      const seam = (y === 7 || (x === 8 && y < 7) || (x === 3 && y >= 7));
      if (seam) return hex('#9e7445');
      if (y === 0 || y === 8) return hex('#e6c281');
      if (n > 0.8) return hex('#ddb571');
      if (n < 0.18) return hex('#be9256');
      return hex('#cfa464');
    });

    // 4. Obsidian Crypt (32x32 deep dungeon flagstone with subtle teal veins)
    const obsidian = makeTile(32, (x, y) => {
      const bx = x % 16;
      const by = y % 16;
      const n = hash(x, y, 71);
      if (bx === 0 || by === 0) return hex('#18202c');
      if (bx === 1 || by === 1) return hex('#344559');
      if ((x + y) % 19 === 0 && n > 0.58) return hex('#39a8a0');
      if (n > 0.82) return hex('#2f3d50');
      if (n < 0.16) return hex('#202a38');
      return hex('#273344');
    });

    return [
      {
        id: 'mossy_flagstone',
        name: 'Mossy Meadow',
        subtitle: '16x16 grass & cliff rim',
        tileSize: 16,
        data: mossy,
        defaults: { rimWidth: 2, cornerRound: 2, ledgeDepth: 3, outline: true, organicEdge: true, rimColor: '#76b56e', outlineColor: '#1d2d28' },
        backdrop: '#1a2736',
      },
      {
        id: 'harbor_cobble',
        name: 'Harbor Cobble',
        subtitle: '16x16 market street stone',
        tileSize: 16,
        data: harbor,
        defaults: { rimWidth: 2, cornerRound: 1, ledgeDepth: 3, outline: true, organicEdge: false, rimColor: '#dfb07d', outlineColor: '#281d1b' },
        backdrop: '#182b3a',
      },
      {
        id: 'sandstone_ruins',
        name: 'Sandstone Ruins',
        subtitle: '16x16 desert courtyard',
        tileSize: 16,
        data: sand,
        defaults: { rimWidth: 2, cornerRound: 2, ledgeDepth: 3, outline: true, organicEdge: true, rimColor: '#f0d394', outlineColor: '#3d2a1b' },
        backdrop: '#2b2019',
      },
      {
        id: 'obsidian_crypt',
        name: 'Obsidian Crypt',
        subtitle: '32x32 dungeon flagstone',
        tileSize: 32,
        data: obsidian,
        defaults: { rimWidth: 3, cornerRound: 3, ledgeDepth: 4, outline: true, organicEdge: false, rimColor: '#4bc6bb', outlineColor: '#0e131b' },
        backdrop: '#11161f',
      },
    ];
  }

  // Default 16x12 showcase island map demonstrating islands, bridges, inner corners, peninsulas
  function defaultDemoMap() {
    const rows = [
      '0000000000000000',
      '0011111000111000',
      '0111111100111100',
      '0110011111111100',
      '0111111111100100',
      '0011111001111100',
      '0000100000111000',
      '0011111000010000',
      '0111111100111100',
      '0111011111111100',
      '0011111100011000',
      '0000000000000000',
    ];
    const grid = new Uint8Array(16 * 12);
    for (let y = 0; y < 12; y++) {
      for (let x = 0; x < 16; x++) {
        grid[y * 16 + x] = rows[y][x] === '1' ? 1 : 0;
      }
    }
    return { width: 16, height: 12, grid };
  }

  return { buildSamples, defaultDemoMap };
}));
