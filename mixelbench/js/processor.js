/* MixelBench — Deterministic Pixel Processing, Halo Stripping, Auto-Slicing & QA Engine */
(function (root) {
  'use strict';
  const MB = (root.MixelBench = root.MixelBench || {});

  const BAYER_2X2 = [
    [0, 2],
    [3, 1]
  ];
  const BAYER_4X4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];

  function createBuffer(width, height) {
    return {
      width,
      height,
      data: new Uint8ClampedArray(width * height * 4)
    };
  }

  function cloneBuffer(buf) {
    return {
      width: buf.width,
      height: buf.height,
      data: new Uint8ClampedArray(buf.data)
    };
  }

  // 1. Corner-seeded BFS background removal
  function stripBackground(buf, tolerance) {
    const out = cloneBuffer(buf);
    const { width, height, data } = out;
    if (width === 0 || height === 0) return out;

    const tol = Math.max(0, Math.min(255, tolerance || 24));
    const tolSq = tol * tol * 3;
    const visited = new Uint8Array(width * height);
    const queue = new Int32Array(width * height);
    let qHead = 0, qTail = 0;

    // Seed from 4 corners if they are opaque
    const corners = [
      0,
      width - 1,
      (height - 1) * width,
      height * width - 1
    ];
    const seeds = [];
    for (const c of corners) {
      const ci = c * 4;
      if (data[ci + 3] > 0) {
        seeds.push([data[ci], data[ci + 1], data[ci + 2]]);
      }
    }
    if (seeds.length === 0) return out;

    // Pick most common corner color (simple median/first match)
    const ref = seeds[0];

    function matchesBg(pIdx) {
      const i = pIdx * 4;
      if (data[i + 3] === 0) return true;
      const dr = data[i] - ref[0];
      const dg = data[i + 1] - ref[1];
      const db = data[i + 2] - ref[2];
      return dr * dr + dg * dg + db * db <= tolSq;
    }

    for (const c of corners) {
      if (!visited[c] && matchesBg(c)) {
        visited[c] = 1;
        queue[qTail++] = c;
      }
    }

    while (qHead < qTail) {
      const curr = queue[qHead++];
      const ci = curr * 4;
      data[ci] = 0;
      data[ci + 1] = 0;
      data[ci + 2] = 0;
      data[ci + 3] = 0;

      const x = curr % width;
      const y = (curr - x) / width;

      if (x > 0 && !visited[curr - 1] && matchesBg(curr - 1)) {
        visited[curr - 1] = 1; queue[qTail++] = curr - 1;
      }
      if (x + 1 < width && !visited[curr + 1] && matchesBg(curr + 1)) {
        visited[curr + 1] = 1; queue[qTail++] = curr + 1;
      }
      if (y > 0 && !visited[curr - width] && matchesBg(curr - width)) {
        visited[curr - width] = 1; queue[qTail++] = curr - width;
      }
      if (y + 1 < height && !visited[curr + width] && matchesBg(curr + width)) {
        visited[curr + width] = 1; queue[qTail++] = curr + width;
      }
    }

    return out;
  }

  // 2. Pixel Grid Snap / Mixel Eliminator
  // Downscales by integer pixelSize using either center sample or majority-vote mode
  function snapPixelGrid(buf, pixelSize, mode) {
    const ps = Math.max(1, Math.round(pixelSize || 1));
    if (ps === 1) return cloneBuffer(buf);

    const newW = Math.max(1, Math.floor(buf.width / ps));
    const newH = Math.max(1, Math.floor(buf.height / ps));
    const out = createBuffer(newW, newH);
    const src = buf.data;
    const dst = out.data;

    for (let y = 0; y < newH; y++) {
      for (let x = 0; x < newW; x++) {
        const dstIdx = (y * newW + x) * 4;
        if (mode === 'center') {
          const sx = Math.min(buf.width - 1, x * ps + Math.floor(ps / 2));
          const sy = Math.min(buf.height - 1, y * ps + Math.floor(ps / 2));
          const si = (sy * buf.width + sx) * 4;
          dst[dstIdx] = src[si];
          dst[dstIdx + 1] = src[si + 1];
          dst[dstIdx + 2] = src[si + 2];
          dst[dstIdx + 3] = src[si + 3];
        } else {
          // Majority-vote / crisp mode: avoids blending edges into blurry halo colors
          let opaqueCount = 0;
          const totalSamples = ps * ps;
          const bins = new Map();
          let bestKey = -1;
          let bestCount = -1;
          let bestRgb = [0, 0, 0];

          for (let dy = 0; dy < ps; dy++) {
            const sy = y * ps + dy;
            if (sy >= buf.height) continue;
            for (let dx = 0; dx < ps; dx++) {
              const sx = x * ps + dx;
              if (sx >= buf.width) continue;
              const si = (sy * buf.width + sx) * 4;
              const a = src[si + 3];
              if (a >= 128) {
                opaqueCount++;
                // Quantize slightly for mode voting so slight JPEG/AA noise votes together
                const qr = src[si] >> 3;
                const qg = src[si + 1] >> 3;
                const qb = src[si + 2] >> 3;
                const key = (qr << 10) | (qg << 5) | qb;
                const entry = bins.get(key) || { count: 0, r: 0, g: 0, b: 0 };
                entry.count++;
                entry.r += src[si];
                entry.g += src[si + 1];
                entry.b += src[si + 2];
                bins.set(key, entry);
                if (entry.count > bestCount) {
                  bestCount = entry.count;
                  bestKey = key;
                  bestRgb = [
                    Math.round(entry.r / entry.count),
                    Math.round(entry.g / entry.count),
                    Math.round(entry.b / entry.count)
                  ];
                }
              }
            }
          }

          if (opaqueCount * 2 >= totalSamples && bestKey !== -1) {
            dst[dstIdx] = bestRgb[0];
            dst[dstIdx + 1] = bestRgb[1];
            dst[dstIdx + 2] = bestRgb[2];
            dst[dstIdx + 3] = 255;
          } else {
            dst[dstIdx] = 0;
            dst[dstIdx + 1] = 0;
            dst[dstIdx + 2] = 0;
            dst[dstIdx + 3] = 0;
          }
        }
      }
    }
    return out;
  }

  // 3. Alpha Halo & Fringe Stripper
  // Enforces binary alpha (0 or 255) and optionally erodes 1px pale/fringe border pixels
  function stripAlphaHalos(buf, alphaCutoff, erodeFringe) {
    const out = cloneBuffer(buf);
    const { width, height, data } = out;
    const cutoff = Math.max(1, Math.min(254, alphaCutoff || 140));

    // Mark original semi-transparent pixels before binarizing so fringe erosion only removes AA halos
    const wasSemiTransparent = new Uint8Array(width * height);
    for (let i = 0; i < width * height; i++) {
      const ai = i * 4 + 3;
      const a = data[ai];
      if (a > 0 && a < 250) wasSemiTransparent[i] = 1;
      if (a < cutoff) {
        data[i * 4] = 0;
        data[i * 4 + 1] = 0;
        data[i * 4 + 2] = 0;
        data[ai] = 0;
      } else {
        data[ai] = 255;
      }
    }

    if (erodeFringe) {
      const toClear = [];
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const idx = y * width + x;
          if (data[idx * 4 + 3] === 0) continue;
          if (!wasSemiTransparent[idx]) continue;
          // If this previously semi-transparent pixel touches transparency, strip it
          const touchesEmpty =
            (x > 0 && data[(idx - 1) * 4 + 3] === 0) ||
            (x + 1 < width && data[(idx + 1) * 4 + 3] === 0) ||
            (y > 0 && data[(idx - width) * 4 + 3] === 0) ||
            (y + 1 < height && data[(idx + width) * 4 + 3] === 0);
          if (touchesEmpty) toClear.push(idx);
        }
      }
      for (const idx of toClear) {
        data[idx * 4] = 0;
        data[idx * 4 + 1] = 0;
        data[idx * 4 + 2] = 0;
        data[idx * 4 + 3] = 0;
      }
    }

    return out;
  }

  // 4. Oklab Palette Quantizer with Optional Ordered Bayer Dithering
  function quantizePalette(buf, hexColors, ditherMode, ditherStrength) {
    if (!hexColors || hexColors.length === 0) return cloneBuffer(buf);
    const Palettes = MB.Palettes || require('./palettes.js');
    const prepared = Palettes.preparePalette(hexColors);
    if (prepared.length === 0) return cloneBuffer(buf);

    const out = cloneBuffer(buf);
    const { width, height, data } = out;
    const strength = Math.max(0, Math.min(1, ditherStrength == null ? 0.35 : ditherStrength));
    const cache = new Map();

    function lookup(r, g, b) {
      const key = (r << 16) | (g << 8) | b;
      let hit = cache.get(key);
      if (!hit) {
        hit = Palettes.findNearestColor(r, g, b, prepared);
        cache.set(key, hit);
      }
      return hit;
    }

    const spread = 48 * strength;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        if (data[i + 3] === 0) continue;

        let r = data[i];
        let g = data[i + 1];
        let b = data[i + 2];

        if (ditherMode === 'bayer2' || ditherMode === 'bayer4') {
          const mat = ditherMode === 'bayer2' ? BAYER_2X2 : BAYER_4X4;
          const n = ditherMode === 'bayer2' ? 2 : 4;
          const t = mat[y % n][x % n] / (n * n) - 0.5;
          r = Math.max(0, Math.min(255, Math.round(r + t * spread)));
          g = Math.max(0, Math.min(255, Math.round(g + t * spread)));
          b = Math.max(0, Math.min(255, Math.round(b + t * spread)));
        }

        const c = lookup(r, g, b);
        data[i] = c.r;
        data[i + 1] = c.g;
        data[i + 2] = c.b;
      }
    }

    return out;
  }

  // 5. Crisp 1px Pixel Outline (4-neighbor or 8-neighbor, fixed color or auto-darkened)
  function applyOutline(buf, outlineMode, outlineHex) {
    if (!outlineMode || outlineMode === 'none') return cloneBuffer(buf);
    const Palettes = MB.Palettes || require('./palettes.js');
    const fixedRgb = Palettes.hexToRgb(outlineHex || '#16141a') || [22, 20, 26];
    const out = cloneBuffer(buf);
    const { width, height, data } = out;
    const src = buf.data;

    const dirs = outlineMode === '8px'
      ? [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]
      : [[-1, 0], [1, 0], [0, -1], [0, 1]];

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;
        if (src[idx + 3] > 0) continue;

        let neighborR = 0, neighborG = 0, neighborB = 0, hits = 0;
        for (let d = 0; d < dirs.length; d++) {
          const nx = x + dirs[d][0];
          const ny = y + dirs[d][1];
          if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
          const ni = (ny * width + nx) * 4;
          if (src[ni + 3] > 0) {
            neighborR += src[ni];
            neighborG += src[ni + 1];
            neighborB += src[ni + 2];
            hits++;
          }
        }
        if (hits > 0) {
          if (outlineMode === 'auto-dark') {
            data[idx] = Math.round((neighborR / hits) * 0.34);
            data[idx + 1] = Math.round((neighborG / hits) * 0.32);
            data[idx + 2] = Math.round((neighborB / hits) * 0.42);
            data[idx + 3] = 255;
          } else {
            data[idx] = fixedRgb[0];
            data[idx + 1] = fixedRgb[1];
            data[idx + 2] = fixedRgb[2];
            data[idx + 3] = 255;
          }
        }
      }
    }
    return out;
  }

  // 6. Frame Slicing: Connected Components (Auto-Islands) or Fixed Grid
  function detectIslandBoxes(buf, minPixels) {
    const { width, height, data } = buf;
    const visited = new Uint8Array(width * height);
    const queue = new Int32Array(width * height);
    const boxes = [];
    const minCount = Math.max(1, minPixels || 4);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const start = y * width + x;
        if (visited[start] || data[start * 4 + 3] === 0) continue;

        let qHead = 0, qTail = 0;
        visited[start] = 1;
        queue[qTail++] = start;
        let minX = x, maxX = x, minY = y, maxY = y, count = 0;

        while (qHead < qTail) {
          const curr = queue[qHead++];
          count++;
          const cx = curr % width;
          const cy = (curr - cx) / width;
          if (cx < minX) minX = cx;
          if (cx > maxX) maxX = cx;
          if (cy < minY) minY = cy;
          if (cy > maxY) maxY = cy;

          // 8-connectivity so diagonal pixels stay part of the same sprite
          for (let dy = -1; dy <= 1; dy++) {
            const ny = cy + dy;
            if (ny < 0 || ny >= height) continue;
            for (let dx = -1; dx <= 1; dx++) {
              if (dx === 0 && dy === 0) continue;
              const nx = cx + dx;
              if (nx < 0 || nx >= width) continue;
              const nIdx = ny * width + nx;
              if (!visited[nIdx] && data[nIdx * 4 + 3] > 0) {
                visited[nIdx] = 1;
                queue[qTail++] = nIdx;
              }
            }
          }
        }

        if (count >= minCount) {
          boxes.push({
            x: minX,
            y: minY,
            w: maxX - minX + 1,
            h: maxY - minY + 1,
            pixels: count
          });
        }
      }
    }

    // Merge boxes that overlap vertically and horizontally (e.g., floating hat or detached shadow)
    const merged = [];
    const used = new Uint8Array(boxes.length);
    for (let i = 0; i < boxes.length; i++) {
      if (used[i]) continue;
      let b = { ...boxes[i] };
      used[i] = 1;
      let changed = true;
      while (changed) {
        changed = false;
        for (let j = 0; j < boxes.length; j++) {
          if (used[j]) continue;
          const o = boxes[j];
          const gap = 2;
          const overlapX = b.x - gap <= o.x + o.w && b.x + b.w + gap >= o.x;
          const overlapY = b.y - gap <= o.y + o.h && b.y + b.h + gap >= o.y;
          if (overlapX && overlapY) {
            const nx = Math.min(b.x, o.x);
            const ny = Math.min(b.y, o.y);
            const nx2 = Math.max(b.x + b.w, o.x + o.w);
            const ny2 = Math.max(b.y + b.h, o.y + o.h);
            b = { x: nx, y: ny, w: nx2 - nx, h: ny2 - ny, pixels: b.pixels + o.pixels };
            used[j] = 1;
            changed = true;
          }
        }
      }
      merged.push(b);
    }

    // Sort in reading order (rows grouped by vertical center overlap, then left-to-right)
    merged.sort((a, b) => {
      const rowTol = Math.min(a.h, b.h) * 0.6;
      if (Math.abs((a.y + a.h / 2) - (b.y + b.h / 2)) > rowTol) {
        return a.y - b.y;
      }
      return a.x - b.x;
    });

    return merged;
  }

  function detectGridBoxes(buf, cols, rows) {
    const c = Math.max(1, Math.round(cols || 1));
    const r = Math.max(1, Math.round(rows || 1));
    const cellW = Math.max(1, Math.floor(buf.width / c));
    const cellH = Math.max(1, Math.floor(buf.height / r));
    const boxes = [];

    for (let row = 0; row < r; row++) {
      for (let col = 0; col < c; col++) {
        const bx = col * cellW;
        const by = row * cellH;
        // Compute tight content bounds inside each grid cell
        let minX = bx + cellW, maxX = bx - 1, minY = by + cellH, maxY = by - 1, count = 0;
        for (let y = by; y < Math.min(buf.height, by + cellH); y++) {
          for (let x = bx; x < Math.min(buf.width, bx + cellW); x++) {
            if (buf.data[(y * buf.width + x) * 4 + 3] > 0) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
              count++;
            }
          }
        }
        if (count > 0) {
          boxes.push({
            x: minX,
            y: minY,
            w: maxX - minX + 1,
            h: maxY - minY + 1,
            cellX: bx,
            cellY: by,
            cellW,
            cellH,
            pixels: count
          });
        }
      }
    }
    return boxes;
  }

  // 7. Repack sliced frames into a uniform, pivot-aligned sprite sheet
  function repackFrames(buf, boxes, options) {
    const pad = Math.max(0, Math.min(16, Math.round(options.padding || 0)));
    const align = options.pivotAlign || 'bottom-center';
    const margin = Math.max(0, Math.min(16, Math.round(options.margin || 0)));
    const forcePow2 = Boolean(options.powerOfTwo);

    if (!boxes || boxes.length === 0) {
      return {
        sheet: cloneBuffer(buf),
        frames: [],
        cellWidth: buf.width,
        cellHeight: buf.height,
        columns: 1,
        rows: 1,
        pivot: { x: 0.5, y: 0.5 }
      };
    }

    let maxW = 1, maxH = 1;
    for (const b of boxes) {
      if (b.w > maxW) maxW = b.w;
      if (b.h > maxH) maxH = b.h;
    }

    let cellW = options.cellWidth > 0 ? Math.max(maxW, Math.round(options.cellWidth)) : maxW + pad * 2;
    let cellH = options.cellHeight > 0 ? Math.max(maxH, Math.round(options.cellHeight)) : maxH + pad * 2;
    if (options.snapCellTo8) {
      cellW = Math.ceil(cellW / 8) * 8;
      cellH = Math.ceil(cellH / 8) * 8;
    }

    const columns = options.exportColumns > 0
      ? Math.min(boxes.length, Math.max(1, Math.round(options.exportColumns)))
      : boxes.length;
    const rows = Math.ceil(boxes.length / columns);

    let sheetW = columns * cellW + Math.max(0, columns - 1) * margin;
    let sheetH = rows * cellH + Math.max(0, rows - 1) * margin;

    if (forcePow2) {
      const nextPow2 = (v) => {
        let p = 1;
        while (p < v) p <<= 1;
        return p;
      };
      sheetW = nextPow2(sheetW);
      sheetH = nextPow2(sheetH);
    }

    const sheet = createBuffer(sheetW, sheetH);
    const frames = [];

    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i];
      const col = i % columns;
      const row = Math.floor(i / columns);
      const destCellX = col * (cellW + margin);
      const destCellY = row * (cellH + margin);

      let offsetX = 0;
      let offsetY = 0;
      if (align === 'bottom-center') {
        offsetX = Math.floor((cellW - b.w) / 2);
        offsetY = cellH - b.h - pad;
      } else if (align === 'center') {
        offsetX = Math.floor((cellW - b.w) / 2);
        offsetY = Math.floor((cellH - b.h) / 2);
      } else {
        offsetX = pad;
        offsetY = pad;
      }
      offsetX = Math.max(0, Math.min(cellW - b.w, offsetX));
      offsetY = Math.max(0, Math.min(cellH - b.h, offsetY));

      const frameBuf = createBuffer(cellW, cellH);

      for (let sy = 0; sy < b.h; sy++) {
        for (let sx = 0; sx < b.w; sx++) {
          const srcIdx = ((b.y + sy) * buf.width + (b.x + sx)) * 4;
          const a = buf.data[srcIdx + 3];
          if (a === 0) continue;

          const fx = offsetX + sx;
          const fy = offsetY + sy;
          const fIdx = (fy * cellW + fx) * 4;
          frameBuf.data[fIdx] = buf.data[srcIdx];
          frameBuf.data[fIdx + 1] = buf.data[srcIdx + 1];
          frameBuf.data[fIdx + 2] = buf.data[srcIdx + 2];
          frameBuf.data[fIdx + 3] = a;

          const sIdx = ((destCellY + fy) * sheetW + (destCellX + fx)) * 4;
          sheet.data[sIdx] = buf.data[srcIdx];
          sheet.data[sIdx + 1] = buf.data[srcIdx + 1];
          sheet.data[sIdx + 2] = buf.data[srcIdx + 2];
          sheet.data[sIdx + 3] = a;
        }
      }

      frames.push({
        index: i,
        x: destCellX,
        y: destCellY,
        w: cellW,
        h: cellH,
        contentW: b.w,
        contentH: b.h,
        sourceBox: b,
        buffer: frameBuf
      });
    }

    const pivot = align === 'bottom-center'
      ? { x: 0.5, y: 1.0, unityY: 0.0 }
      : align === 'center'
        ? { x: 0.5, y: 0.5, unityY: 0.5 }
        : { x: 0.0, y: 0.0, unityY: 1.0 };

    return {
      sheet,
      frames,
      cellWidth: cellW,
      cellHeight: cellH,
      columns,
      rows,
      margin,
      pivot
    };
  }

  // 8. Deterministic QA Audit
  function runQaAudit(sheet, frames, options) {
    const Palettes = MB.Palettes || require('./palettes.js');
    let haloPixels = 0;
    let opaquePixels = 0;
    const colorSet = new Set();

    for (let i = 0; i < sheet.data.length; i += 4) {
      const a = sheet.data[i + 3];
      if (a > 0 && a < 255) haloPixels++;
      if (a > 0) {
        opaquePixels++;
        colorSet.add(Palettes.rgbToHex(sheet.data[i], sheet.data[i + 1], sheet.data[i + 2]));
      }
    }

    let emptyFrames = 0;
    for (const f of frames) {
      let hasPx = false;
      for (let i = 3; i < f.buffer.data.length; i += 4) {
        if (f.buffer.data[i] > 0) { hasPx = true; break; }
      }
      if (!hasPx) emptyFrames++;
    }

    const isPow2 = (v) => v > 0 && (v & (v - 1)) === 0;
    const colors = Array.from(colorSet);

    const checks = [
      {
        id: 'zero_halos',
        label: 'Zero semi-transparent alpha halos',
        pass: haloPixels === 0,
        detail: haloPixels === 0 ? '0 halo pixels' : `${haloPixels} semi-transparent pixels remain`
      },
      {
        id: 'non_empty_frames',
        label: 'All sliced frames contain pixel data',
        pass: frames.length > 0 && emptyFrames === 0,
        detail: `${frames.length} active frames (${emptyFrames} empty)`
      },
      {
        id: 'uniform_cells',
        label: 'Uniform grid cell dimensions',
        pass: frames.length > 0 && frames.every((f) => f.w === frames[0].w && f.h === frames[0].h),
        detail: frames.length > 0 ? `${frames[0].w}x${frames[0].h} px per frame` : 'No frames'
      },
      {
        id: 'palette_discipline',
        label: 'Compact palette count',
        pass: colors.length > 0 && colors.length <= 64,
        detail: `${colors.length} unique colors`
      },
      {
        id: 'sheet_dimensions',
        label: 'Atlas dimensions',
        pass: sheet.width > 0 && sheet.height > 0,
        detail: `${sheet.width}x${sheet.height} px${isPow2(sheet.width) && isPow2(sheet.height) ? ' (POT)' : ''}`
      }
    ];

    return {
      haloPixels,
      opaquePixels,
      uniqueColorCount: colors.length,
      colors,
      frameCount: frames.length,
      emptyFrames,
      sheetWidth: sheet.width,
      sheetHeight: sheet.height,
      isPowerOfTwo: isPow2(sheet.width) && isPow2(sheet.height),
      allPassed: checks.every((c) => c.pass),
      checks
    };
  }

  // Full End-to-End Deterministic Pipeline
  function processPipeline(sourceBuf, config) {
    const startMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const cfg = Object.assign({
      removeBg: false,
      bgTolerance: 24,
      pixelSize: 1,
      snapMode: 'majority',
      stripHalos: true,
      alphaCutoff: 140,
      erodeFringe: false,
      paletteColors: [],
      ditherMode: 'none',
      ditherStrength: 0.35,
      outlineMode: 'none',
      outlineColor: '#16141a',
      sliceMode: 'auto', // 'auto' | 'grid'
      gridCols: 4,
      gridRows: 1,
      pivotAlign: 'bottom-center',
      padding: 1,
      margin: 0,
      snapCellTo8: true,
      powerOfTwo: false,
      exportColumns: 0,
      cellWidth: 0,
      cellHeight: 0
    }, config || {});

    let work = cloneBuffer(sourceBuf);
    if (cfg.removeBg) {
      work = stripBackground(work, cfg.bgTolerance);
    }
    if (cfg.pixelSize > 1) {
      work = snapPixelGrid(work, cfg.pixelSize, cfg.snapMode);
    }
    if (cfg.stripHalos) {
      work = stripAlphaHalos(work, cfg.alphaCutoff, cfg.erodeFringe);
    }
    if (cfg.paletteColors && cfg.paletteColors.length > 0) {
      work = quantizePalette(work, cfg.paletteColors, cfg.ditherMode, cfg.ditherStrength);
    }
    if (cfg.outlineMode && cfg.outlineMode !== 'none') {
      work = applyOutline(work, cfg.outlineMode, cfg.outlineColor);
    }

    const boxes = cfg.sliceMode === 'grid'
      ? detectGridBoxes(work, cfg.gridCols, cfg.gridRows)
      : detectIslandBoxes(work, 4);

    const packed = repackFrames(work, boxes, cfg);
    const qa = runQaAudit(packed.sheet, packed.frames, cfg);
    const elapsedMs = Math.max(0.1, (typeof performance !== 'undefined' ? performance.now() : Date.now()) - startMs);

    return {
      cleanedSource: work,
      sourceBoxes: boxes,
      sheet: packed.sheet,
      frames: packed.frames,
      cellWidth: packed.cellWidth,
      cellHeight: packed.cellHeight,
      columns: packed.columns,
      rows: packed.rows,
      margin: packed.margin,
      pivot: packed.pivot,
      qa,
      elapsedMs: Number(elapsedMs.toFixed(1))
    };
  }

  MB.Processor = {
    createBuffer,
    cloneBuffer,
    stripBackground,
    snapPixelGrid,
    stripAlphaHalos,
    quantizePalette,
    applyOutline,
    detectIslandBoxes,
    detectGridBoxes,
    repackFrames,
    runQaAudit,
    processPipeline
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = MB.Processor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
