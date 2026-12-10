/**
 * QuarryBench v1.0.0 — Deterministic 47-Tile Blob Autotile Bitmask & Pixel Synthesis Engine
 * Bit convention: N=1, NE=2, E=4, SE=8, S=16, SW=32, W=64, NW=128
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.QuarryBlob47 = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const BIT = { N: 1, NE: 2, E: 4, SE: 8, S: 16, SW: 32, W: 64, NW: 128 };

  /**
   * Prune diagonal bits unless both adjacent cardinal neighbors are present.
   * This reduces 256 possible 8-neighbor masks to exactly 47 canonical blob masks.
   */
  function canonicalMask(rawMask) {
    let m = rawMask & (BIT.N | BIT.E | BIT.S | BIT.W);
    if ((rawMask & BIT.NE) && (m & BIT.N) && (m & BIT.E)) m |= BIT.NE;
    if ((rawMask & BIT.SE) && (m & BIT.S) && (m & BIT.E)) m |= BIT.SE;
    if ((rawMask & BIT.SW) && (m & BIT.S) && (m & BIT.W)) m |= BIT.SW;
    if ((rawMask & BIT.NW) && (m & BIT.N) && (m & BIT.W)) m |= BIT.NW;
    return m;
  }

  // Generate the exact sorted 47 canonical masks deterministically
  const CANONICAL_MASKS = (function () {
    const seen = new Set();
    for (let raw = 0; raw < 256; raw++) {
      seen.add(canonicalMask(raw));
    }
    return Array.from(seen).sort((a, b) => a - b);
  })();

  const MASK_TO_INDEX = new Map();
  CANONICAL_MASKS.forEach((m, idx) => MASK_TO_INDEX.set(m, idx));

  const ATLAS_COLS = 12;
  const ATLAS_ROWS = 4; // 48 slots: 0..46 = 47 canonical blob tiles, slot 47 = solid reference fill

  function maskToTileIndex(rawMask) {
    const c = canonicalMask(rawMask);
    return MASK_TO_INDEX.has(c) ? MASK_TO_INDEX.get(c) : 0;
  }

  function tileIndexToGrid(idx) {
    return { col: idx % ATLAS_COLS, row: Math.floor(idx / ATLAS_COLS) };
  }

  function clampByte(v) {
    return v < 0 ? 0 : (v > 255 ? 255 : Math.round(v));
  }

  function shiftColor(r, g, b, delta) {
    return [clampByte(r + delta), clampByte(g + delta), clampByte(b + delta)];
  }

  function mixColor(c1, c2, t) {
    return [
      clampByte(c1[0] + (c2[0] - c1[0]) * t),
      clampByte(c1[1] + (c2[1] - c1[1]) * t),
      clampByte(c1[2] + (c2[2] - c1[2]) * t),
    ];
  }

  /**
   * Deterministic integer hash for crisp reproducible pixel micro-texture.
   */
  function hash2d(x, y, seed) {
    let h = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  /**
   * Nearest-neighbor scale an RGBA Uint8ClampedArray to target size (tw x th) with alpha snap (0 or 255).
   */
  function resizeTileNearest(srcData, sw, sh, tw, th) {
    const out = new Uint8ClampedArray(tw * th * 4);
    for (let y = 0; y < th; y++) {
      const sy = Math.min(sh - 1, Math.floor((y * sh) / th));
      for (let x = 0; x < tw; x++) {
        const sx = Math.min(sw - 1, Math.floor((x * sw) / tw));
        const si = (sy * sw + sx) * 4;
        const di = (y * tw + x) * 4;
        const a = srcData[si + 3] >= 128 ? 255 : 0;
        out[di] = srcData[si];
        out[di + 1] = srcData[si + 1];
        out[di + 2] = srcData[si + 2];
        out[di + 3] = a;
      }
    }
    return out;
  }

  /**
   * Derive crisp rim, highlight, shadow, and outline colors automatically from a base tile's median luminance.
   */
  function derivePaletteFromTile(tileRGBA, size, customRimHex, customOutlineHex) {
    let rSum = 0, gSum = 0, bSum = 0, cnt = 0;
    for (let i = 0; i < tileRGBA.length; i += 4) {
      if (tileRGBA[i + 3] >= 128) {
        rSum += tileRGBA[i];
        gSum += tileRGBA[i + 1];
        bSum += tileRGBA[i + 2];
        cnt++;
      }
    }
    const avg = cnt > 0 ? [rSum / cnt, gSum / cnt, bSum / cnt] : [118, 134, 122];
    const hexToRgb = (hex) => {
      if (!hex || !/^#?[0-9a-fA-F]{6}$/.test(hex)) return null;
      const clean = hex.replace('#', '');
      return [
        parseInt(clean.slice(0, 2), 16),
        parseInt(clean.slice(2, 4), 16),
        parseInt(clean.slice(4, 6), 16),
      ];
    };
    const rim = hexToRgb(customRimHex) || shiftColor(avg[0], avg[1], avg[2], 38);
    const outline = hexToRgb(customOutlineHex) || [
      clampByte(avg[0] * 0.24),
      clampByte(avg[1] * 0.24),
      clampByte(avg[2] * 0.28),
    ];
    const ledge = [
      clampByte(avg[0] * 0.56),
      clampByte(avg[1] * 0.54),
      clampByte(avg[2] * 0.62),
    ];
    const topHighlight = shiftColor(rim[0], rim[1], rim[2], 24);
    const innerShade = [
      clampByte(avg[0] * 0.72),
      clampByte(avg[1] * 0.72),
      clampByte(avg[2] * 0.76),
    ];
    return { avg, rim, topHighlight, ledge, outline, innerShade };
  }

  /**
   * Synthesize a single pixel-crisp autotile (size x size RGBA) for a given canonical 8-bit mask.
   * Zero semi-transparent halo pixels (alpha is strictly 0 or 255).
   */
  function synthesizeTile(baseTile, rimTile, size, mask, opts) {
    const rimW = Math.max(1, Math.min(Math.floor(size / 3), opts.rimWidth | 0));
    const round = Math.max(0, Math.min(Math.floor(size / 4), opts.cornerRound | 0));
    const ledgeH = Math.max(0, Math.min(Math.floor(size / 3), opts.ledgeDepth | 0));
    const outlineOn = opts.outline !== false;
    const seed = (opts.seed | 0) + mask * 17;
    const pal = opts._palette || derivePaletteFromTile(baseTile, size, opts.rimColor, opts.outlineColor);

    const hasN = !!(mask & BIT.N);
    const hasE = !!(mask & BIT.E);
    const hasS = !!(mask & BIT.S);
    const hasW = !!(mask & BIT.W);
    const hasNE = !!(mask & BIT.NE);
    const hasSE = !!(mask & BIT.SE);
    const hasSW = !!(mask & BIT.SW);
    const hasNW = !!(mask & BIT.NW);

    // Step 1: Compute crisp binary occupancy mask (1 = solid pixel, 0 = transparent)
    const occ = new Uint8Array(size * size);
    const cornerCut = round;
    const innerCut = Math.max(1, Math.min(rimW, Math.floor(size / 4)));

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        let solid = true;
        const dN = y;
        const dS = size - 1 - y;
        const dW = x;
        const dE = size - 1 - x;

        // Outer corner rounding when both adjacent cardinal neighbors are open
        if (!hasN && !hasW && cornerCut > 0 && (dN + dW) < cornerCut) solid = false;
        if (!hasN && !hasE && cornerCut > 0 && (dN + dE) < cornerCut) solid = false;
        if (!hasS && !hasW && cornerCut > 0 && (dS + dW) < cornerCut) solid = false;
        if (!hasS && !hasE && cornerCut > 0 && (dS + dE) < cornerCut) solid = false;

        // Concave inner corner notch when both adjacent cardinals exist, but diagonal is empty
        if (hasN && hasW && !hasNW && dN < innerCut && dW < innerCut && (dN + dW) < innerCut) solid = false;
        if (hasN && hasE && !hasNE && dN < innerCut && dE < innerCut && (dN + dE) < innerCut) solid = false;
        if (hasS && hasW && !hasSW && dS < innerCut && dW < innerCut && (dS + dW) < innerCut) solid = false;
        if (hasS && hasE && !hasSE && dS < innerCut && dE < innerCut && (dS + dE) < innerCut) solid = false;

        occ[y * size + x] = solid ? 1 : 0;
      }
    }

    const out = new Uint8ClampedArray(size * size * 4);

    // Helper to test whether an exposed edge pixel touches empty space (considering neighbor continuity)
    function isBoundary(x, y) {
      if (!occ[y * size + x]) return false;
      const openN = y === 0 ? !hasN : !occ[(y - 1) * size + x];
      const openS = y === size - 1 ? !hasS : !occ[(y + 1) * size + x];
      const openW = x === 0 ? !hasW : !occ[y * size + (x - 1)];
      const openE = x === size - 1 ? !hasE : !occ[y * size + (x + 1)];
      // Diagonal inner-corner boundary check
      const openNW = (x === 0 && y === 0) ? (hasN && hasW && !hasNW) : false;
      const openNE = (x === size - 1 && y === 0) ? (hasN && hasE && !hasNE) : false;
      const openSW = (x === 0 && y === size - 1) ? (hasS && hasW && !hasSW) : false;
      const openSE = (x === size - 1 && y === size - 1) ? (hasS && hasE && !hasSE) : false;
      return openN || openS || openW || openE || openNW || openNE || openSW || openSE;
    }

    // Step 2: Paint pixels deterministically (Base fill + Rim/Bevel + Top highlight + South ledge + Crisp outline)
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = y * size + x;
        const p = idx * 4;
        if (!occ[idx]) {
          out[p] = 0; out[p + 1] = 0; out[p + 2] = 0; out[p + 3] = 0;
          continue;
        }

        const dN = y;
        const dS = size - 1 - y;
        const dW = x;
        const dE = size - 1 - x;

        const baseIdx = idx * 4;
        let r = baseTile[baseIdx];
        let g = baseTile[baseIdx + 1];
        let b = baseTile[baseIdx + 2];

        // Subtle organic jitter on rim depth for natural stone/grass silhouette
        const jitter = opts.organicEdge ? (hash2d(x, y, seed) > 0.65 ? 1 : 0) : 0;
        const effRim = rimW + jitter;

        // Check distance to any open outer edge or concave inner corner
        const nearN = !hasN && dN < effRim + (outlineOn ? 1 : 0);
        const nearW = !hasW && dW < effRim + (outlineOn ? 1 : 0);
        const nearE = !hasE && dE < effRim + (outlineOn ? 1 : 0);
        const nearS = !hasS && dS < (ledgeH > 0 ? ledgeH + rimW : effRim) + (outlineOn ? 1 : 0);

        const icRim = effRim + 1;
        const nearNW = hasN && hasW && !hasNW && dN < icRim && dW < icRim;
        const nearNE = hasN && hasE && !hasNE && dN < icRim && dE < icRim;
        const nearSW = hasS && hasW && !hasSW && dS < icRim && dW < icRim;
        const nearSE = hasS && hasE && !hasSE && dS < icRim && dE < icRim;

        if (outlineOn && isBoundary(x, y)) {
          r = pal.outline[0];
          g = pal.outline[1];
          b = pal.outline[2];
        } else if (!hasS && ledgeH > 0 && dS < ledgeH + (outlineOn ? 1 : 0)) {
          // Bottom 2.5D drop ledge (cliff / brick thickness)
          const brickBreak = ((x + (y % 2) * 3) % 4 === 0) ? -14 : 0;
          r = clampByte(pal.ledge[0] + brickBreak);
          g = clampByte(pal.ledge[1] + brickBreak);
          b = clampByte(pal.ledge[2] + brickBreak);
        } else if (nearN || nearW || nearE || nearS || nearNW || nearNE || nearSW || nearSE) {
          if (rimTile) {
            r = rimTile[baseIdx];
            g = rimTile[baseIdx + 1];
            b = rimTile[baseIdx + 2];
          } else {
            // Directional lighting on the rim: crisp sunlit top/left edge, subtle shaded right/bottom edge
            const isTopSun = (!hasN && dN <= (outlineOn ? 2 : 1)) || (nearNW && dN <= 2);
            const isSideShade = (!hasE && dE <= (outlineOn ? 2 : 1)) || nearSE || nearSW;
            const c = isTopSun ? pal.topHighlight : (isSideShade ? pal.innerShade : pal.rim);
            const t = (nearN || nearW || nearE || nearS) ? 0.85 : 0.78;
            const mixed = mixColor([r, g, b], c, t);
            r = mixed[0]; g = mixed[1]; b = mixed[2];
          }
        }

        out[p] = r;
        out[p + 1] = g;
        out[p + 2] = b;
        out[p + 3] = 255;
      }
    }

    return out;
  }

  /**
   * Synthesize the complete 47-tile blob atlas (12 cols x 4 rows, exact pixel-crisp RGBA).
   */
  function synthesizeAtlas(baseTileRGBA, baseW, baseH, rimTileRGBA, rimW, rimH, options) {
    const opts = Object.assign({
      tileSize: 16,
      rimWidth: 2,
      cornerRound: 2,
      ledgeDepth: 2,
      outline: true,
      organicEdge: true,
      rimColor: '',
      outlineColor: '',
      seed: 42,
    }, options || {});

    const ts = opts.tileSize;
    const base = resizeTileNearest(baseTileRGBA, baseW, baseH, ts, ts);
    const rim = rimTileRGBA ? resizeTileNearest(rimTileRGBA, rimW, rimH, ts, ts) : null;
    opts._palette = derivePaletteFromTile(base, ts, opts.rimColor, opts.outlineColor);

    const atlasW = ATLAS_COLS * ts;
    const atlasH = ATLAS_ROWS * ts;
    const atlas = new Uint8ClampedArray(atlasW * atlasH * 4);
    const tiles = [];

    let alphaHalos = 0;
    let emptyTiles = 0;

    for (let i = 0; i < CANONICAL_MASKS.length; i++) {
      const mask = CANONICAL_MASKS[i];
      const tile = synthesizeTile(base, rim, ts, mask, opts);
      const { col, row } = tileIndexToGrid(i);
      let opaqueCount = 0;

      for (let ty = 0; ty < ts; ty++) {
        for (let tx = 0; tx < ts; tx++) {
          const si = (ty * ts + tx) * 4;
          const a = tile[si + 3];
          if (a > 0 && a < 255) alphaHalos++;
          if (a === 255) opaqueCount++;
          const ax = col * ts + tx;
          const ay = row * ts + ty;
          const di = (ay * atlasW + ax) * 4;
          atlas[di] = tile[si];
          atlas[di + 1] = tile[si + 1];
          atlas[di + 2] = tile[si + 2];
          atlas[di + 3] = a;
        }
      }

      if (opaqueCount === 0) emptyTiles++;
      tiles.push({
        index: i,
        mask,
        col,
        row,
        x: col * ts,
        y: row * ts,
        width: ts,
        height: ts,
        opaquePixels: opaqueCount,
      });
    }

    return {
      atlasW,
      atlasH,
      tileSize: ts,
      cols: ATLAS_COLS,
      rows: ATLAS_ROWS,
      data: atlas,
      tiles,
      palette: opts._palette,
      qa: {
        uniqueMasks: CANONICAL_MASKS.length,
        alphaHalos,
        emptyTiles,
        pass: CANONICAL_MASKS.length === 47 && alphaHalos === 0 && emptyTiles === 0,
      },
    };
  }

  /**
   * Compute 8-bit neighbor mask for cell (gx, gy) on a binary grid (width gw, height gh).
   */
  function computeGridMask(grid, gw, gh, gx, gy) {
    const at = (x, y) => (x >= 0 && y >= 0 && x < gw && y < gh && grid[y * gw + x] === 1);
    let raw = 0;
    if (at(gx, gy - 1)) raw |= BIT.N;
    if (at(gx + 1, gy - 1)) raw |= BIT.NE;
    if (at(gx + 1, gy)) raw |= BIT.E;
    if (at(gx + 1, gy + 1)) raw |= BIT.SE;
    if (at(gx, gy + 1)) raw |= BIT.S;
    if (at(gx - 1, gy + 1)) raw |= BIT.SW;
    if (at(gx - 1, gy)) raw |= BIT.W;
    if (at(gx - 1, gy - 1)) raw |= BIT.NW;
    return canonicalMask(raw);
  }

  return {
    BIT,
    ATLAS_COLS,
    ATLAS_ROWS,
    CANONICAL_MASKS,
    canonicalMask,
    maskToTileIndex,
    tileIndexToGrid,
    synthesizeAtlas,
    computeGridMask,
    derivePaletteFromTile,
  };
}));
