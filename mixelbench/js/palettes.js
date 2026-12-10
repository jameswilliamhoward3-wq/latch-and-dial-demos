/* MixelBench — Curated Palettes, Oklab Perceptual Color Space, Importers & Extractor */
(function (root) {
  'use strict';
  const MB = (root.MixelBench = root.MixelBench || {});

  const BUILTIN_PALETTES = {
    none: {
      id: 'none',
      name: 'Original (No Lock)',
      author: 'Keep source colors',
      colors: []
    },
    endesga32: {
      id: 'endesga32',
      name: 'Endesga 32',
      author: 'Classic versatile indie 32',
      colors: [
        '#be4a2f','#d77643','#ead4aa','#e4a672','#b86f50','#733e39','#3e2731','#a22633',
        '#e43b44','#f77622','#feae34','#fee761','#63c74d','#3e8948','#265c42','#193c3e',
        '#124e89','#0099db','#2ce8f5','#ffffff','#c0cbdc','#8b9bb4','#5a6988','#3a4466',
        '#262b44','#181425','#ff0044','#68386c','#b55088','#f6757a','#e8b796','#c28569'
      ]
    },
    sweetie16: {
      id: 'sweetie16',
      name: 'Sweetie 16',
      author: 'Crisp high-contrast 16',
      colors: [
        '#1a1c2c','#5d275d','#b13e53','#ef7d57','#ffcd75','#a7f070','#38b764','#257179',
        '#29366f','#3b5dc9','#41a6f6','#73eff7','#f4f4f4','#94b0c2','#566c86','#333c57'
      ]
    },
    pico8: {
      id: 'pico8',
      name: 'PICO-8 (16)',
      author: 'Fantasy console 16',
      colors: [
        '#000000','#1d2b53','#7e2553','#008751','#ab5236','#5f574f','#c2c3c7','#fff1e8',
        '#ff004d','#ffa300','#ffec27','#00e436','#29adff','#83769c','#ff77a8','#ffccaa'
      ]
    },
    dawnbringer32: {
      id: 'dawnbringer32',
      name: 'DawnBringer 32',
      author: 'Balanced RPG 32',
      colors: [
        '#000000','#222034','#45283c','#663931','#8f563b','#df7126','#d9a066','#eec39a',
        '#fbf236','#99e550','#6abe30','#37946e','#4b692f','#524b24','#323c39','#3f3f74',
        '#306082','#5b6ee1','#639bff','#5fcde4','#cbdbfc','#ffffff','#9badb7','#847e87',
        '#696a6a','#595652','#76428a','#ac3232','#d95763','#d77bba','#8f974a','#8a6f30'
      ]
    },
    coastal16: {
      id: 'coastal16',
      name: 'Harbor & Slate 16',
      author: 'Warm coastal stone & verdigris',
      colors: [
        '#161b22','#24313d','#364c59','#51737c','#7da3a1','#b7d4c8','#f2ead8','#d8c19e',
        '#b88f64','#8b5c3e','#5b3629','#d96b43','#f0a44b','#f5d76e','#467a5c','#2c5347'
      ]
    },
    dusk16: {
      id: 'dusk16',
      name: 'Lantern & Stone 16',
      author: 'Dungeon slate & torchlight',
      colors: [
        '#111218','#212430','#363b4d','#555d73','#7e889e','#b4bcc9','#edf0f2','#d4b483',
        '#e3964a','#c96034','#8c342b','#4f1f26','#4d7a6e','#7eb09b','#4d6c99','#86a8cf'
      ]
    },
    dmg4: {
      id: 'dmg4',
      name: 'Handheld Olive 4',
      author: 'Classic 4-shade monochrome',
      colors: ['#0f380f','#306230','#8bac0f','#9bbc0f']
    }
  };

  function hexToRgb(hex) {
    const clean = String(hex).trim().replace(/^#/, '');
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16)
    ];
  }

  function rgbToHex(r, g, b) {
    const h = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
    return '#' + h(r) + h(g) + h(b);
  }

  function srgbToLinear(c) {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  }

  // Björn Ottosson's Oklab perceptual color space
  function rgbToOklab(r, g, b) {
    const lr = srgbToLinear(r);
    const lg = srgbToLinear(g);
    const lb = srgbToLinear(b);
    const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
    const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
    const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
    return [
      0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
      1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
      0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
    ];
  }

  function preparePalette(hexList) {
    const entries = [];
    const seen = new Set();
    for (const h of hexList || []) {
      const rgb = hexToRgb(h);
      if (!rgb) continue;
      const key = rgb.join(',');
      if (seen.has(key)) continue;
      seen.add(key);
      const lab = rgbToOklab(rgb[0], rgb[1], rgb[2]);
      entries.push({
        hex: rgbToHex(rgb[0], rgb[1], rgb[2]),
        r: rgb[0], g: rgb[1], b: rgb[2],
        L: lab[0], a: lab[1], bLab: lab[2]
      });
    }
    return entries;
  }

  function findNearestColor(r, g, b, preparedPalette) {
    const lab = rgbToOklab(r, g, b);
    let best = preparedPalette[0];
    let bestDist = Infinity;
    for (let i = 0; i < preparedPalette.length; i++) {
      const p = preparedPalette[i];
      const dL = lab[0] - p.L;
      const da = lab[1] - p.a;
      const db = lab[2] - p.bLab;
      const d = dL * dL + da * da + db * db;
      if (d < bestDist) {
        bestDist = d;
        best = p;
      }
    }
    return best;
  }

  // Parse .hex (Lospec), .gpl (GIMP/Aseprite), or .pal (JASC-PAL)
  function parsePaletteText(text, fallbackName) {
    const lines = String(text || '').split(/\r?\n/);
    const colors = [];
    let name = fallbackName || 'Imported Palette';
    const isJasc = lines[0] && lines[0].trim().startsWith('JASC-PAL');
    const isGpl = lines[0] && lines[0].trim().startsWith('GIMP Palette');

    for (let i = 0; i < lines.length; i++) {
      const raw = lines[i].trim();
      if (!raw) continue;
      if (isGpl) {
        if (raw.startsWith('Name:')) {
          name = raw.slice(5).trim() || name;
          continue;
        }
        if (raw.startsWith('#') || raw.startsWith('GIMP') || raw.startsWith('Columns:')) continue;
        const m = raw.match(/^(\d{1,3})\s+(\d{1,3})\s+(\d{1,3})/);
        if (m) colors.push(rgbToHex(Number(m[1]), Number(m[2]), Number(m[3])));
      } else if (isJasc) {
        if (i < 3) continue;
        const m = raw.match(/^(\d{1,3})\s+(\d{1,3})\s+(\d{1,3})/);
        if (m) colors.push(rgbToHex(Number(m[1]), Number(m[2]), Number(m[3])));
      } else {
        // Flexible hex extraction
        const matches = raw.match(/#?[0-9a-fA-F]{6}\b/g);
        if (matches) {
          for (const token of matches) {
            colors.push('#' + token.replace(/^#/, '').toLowerCase());
          }
        }
      }
    }
    const unique = Array.from(new Set(colors));
    return { name, colors: unique };
  }

  // Extract a clean N-color palette from RGBA pixel buffer using median-cut quantization
  function extractPaletteFromRGBA(rgba, width, height, maxColors) {
    const limit = Math.max(2, Math.min(64, maxColors || 16));
    const counts = new Map();
    const total = width * height;
    const step = total > 40000 ? Math.ceil(total / 40000) : 1;
    for (let i = 0; i < total; i += step) {
      const idx = i * 4;
      if (rgba[idx + 3] < 128) continue;
      const key = (rgba[idx] << 16) | (rgba[idx + 1] << 8) | rgba[idx + 2];
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    if (counts.size === 0) return [];
    const uniquePixels = [];
    counts.forEach((weight, key) => {
      uniquePixels.push({
        r: (key >> 16) & 255,
        g: (key >> 8) & 255,
        b: key & 255,
        weight
      });
    });

    if (uniquePixels.length <= limit) {
      return uniquePixels
        .sort((a, b) => (a.r * 0.299 + a.g * 0.587 + a.b * 0.114) - (b.r * 0.299 + b.g * 0.587 + b.b * 0.114))
        .map((p) => rgbToHex(p.r, p.g, p.b));
    }

    let boxes = [uniquePixels];
    while (boxes.length < limit) {
      // Choose box with largest weighted color range
      let splitIdx = -1;
      let bestScore = -1;
      let bestChannel = 'r';
      for (let i = 0; i < boxes.length; i++) {
        const box = boxes[i];
        if (box.length < 2) continue;
        let minR = 255, maxR = 0, minG = 255, maxG = 0, minB = 255, maxB = 0;
        for (let j = 0; j < box.length; j++) {
          const p = box[j];
          if (p.r < minR) minR = p.r; if (p.r > maxR) maxR = p.r;
          if (p.g < minG) minG = p.g; if (p.g > maxG) maxG = p.g;
          if (p.b < minB) minB = p.b; if (p.b > maxB) maxB = p.b;
        }
        const rSpan = maxR - minR;
        const gSpan = maxG - minG;
        const bSpan = maxB - minB;
        const maxSpan = Math.max(rSpan, gSpan, bSpan);
        if (maxSpan > bestScore) {
          bestScore = maxSpan;
          splitIdx = i;
          bestChannel = rSpan >= gSpan && rSpan >= bSpan ? 'r' : (gSpan >= bSpan ? 'g' : 'b');
        }
      }
      if (splitIdx === -1 || bestScore === 0) break;
      const target = boxes.splice(splitIdx, 1)[0];
      target.sort((a, b) => a[bestChannel] - b[bestChannel]);
      const mid = Math.max(1, Math.floor(target.length / 2));
      boxes.push(target.slice(0, mid), target.slice(mid));
    }

    const result = boxes.map((box) => {
      let rSum = 0, gSum = 0, bSum = 0, wSum = 0;
      for (const p of box) {
        rSum += p.r * p.weight;
        gSum += p.g * p.weight;
        bSum += p.b * p.weight;
        wSum += p.weight;
      }
      const r = Math.round(rSum / wSum);
      const g = Math.round(gSum / wSum);
      const b = Math.round(bSum / wSum);
      return { r, g, b, lum: r * 0.299 + g * 0.587 + b * 0.114 };
    });

    result.sort((a, b) => a.lum - b.lum);
    return Array.from(new Set(result.map((c) => rgbToHex(c.r, c.g, c.b))));
  }

  function exportPaletteGpl(name, hexList) {
    const lines = [
      'GIMP Palette',
      'Name: ' + (name || 'MixelBench Palette'),
      'Columns: 8',
      '# Exported by MixelBench v1.0.0'
    ];
    for (const hex of hexList) {
      const rgb = hexToRgb(hex);
      if (!rgb) continue;
      lines.push(
        String(rgb[0]).padStart(3, ' ') + ' ' +
        String(rgb[1]).padStart(3, ' ') + ' ' +
        String(rgb[2]).padStart(3, ' ') + '\t' + hex
      );
    }
    return lines.join('\n') + '\n';
  }

  function exportPaletteHex(hexList) {
    return hexList.map((h) => h.replace(/^#/, '').toLowerCase()).join('\n') + '\n';
  }

  MB.Palettes = {
    BUILTIN_PALETTES,
    hexToRgb,
    rgbToHex,
    rgbToOklab,
    preparePalette,
    findNearestColor,
    parsePaletteText,
    extractPaletteFromRGBA,
    exportPaletteGpl,
    exportPaletteHex
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = MB.Palettes;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
