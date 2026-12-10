/* MixelBench — Interactive Workbench Controller */
(function (root) {
  'use strict';

  const MB = root.MixelBench;
  const { Palettes, Samples, Processor } = MB;
  const SampleManifests = MB.SampleManifests || {};

  function sanitizeName(name) {
    return String(name || 'sprite_sheet')
      .replace(/\.[^.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9_]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'sprite_sheet';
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
    sourceBuf: null,
    isCustomSource: false,
    activeSampleId: 'watchman',
    assetName: 'lantern_watchman_walk',
    animationName: 'walk',
    customPalettes: {},
    config: {
      removeBg: false,
      bgTolerance: 28,
      pixelSize: 2,
      snapMode: 'majority',
      stripHalos: true,
      alphaCutoff: 150,
      erodeFringe: true,
      paletteId: 'dusk16',
      ditherMode: 'none',
      ditherStrength: 0.35,
      outlineMode: 'none',
      outlineColor: '#16141a',
      sliceMode: 'auto',
      gridCols: 4,
      gridRows: 1,
      pivotAlign: 'bottom-center',
      padding: 1,
      snapCellTo8: true,
      powerOfTwo: false,
      exportColumns: 0
    },
    view: {
      stageMode: 'wipe', // 'wipe' | 'sheet'
      zoom: 6,
      showGrid: true,
      showBounds: true,
      backdrop: 'checker',
      wipeRatio: 0.5,
      manifestTab: 'godot'
    },
    anim: {
      playing: true,
      fps: 8,
      onionSkin: false,
      currentFrame: 0,
      lastTick: 0
    },
    result: null
  };

  // DOM references
  const $ = (id) => document.getElementById(id);
  const el = {
    editionTag: $('editionTag'),
    assetNameInput: $('assetNameInput'),
    openFilesBtn: $('openFilesBtn'),
    fileInput: $('fileInput'),
    exportPngBtn: $('exportPngBtn'),
    exportZipBtn: $('exportZipBtn'),
    exportZipLabel: $('exportZipLabel'),
    sourceDimMeta: $('sourceDimMeta'),
    pixelSizeRange: $('pixelSizeRange'),
    pixelSizeVal: $('pixelSizeVal'),
    removeBgCheck: $('removeBgCheck'),
    bgTolWrap: $('bgTolWrap'),
    bgTolRange: $('bgTolRange'),
    bgTolVal: $('bgTolVal'),
    stripHalosCheck: $('stripHalosCheck'),
    alphaCutoffRange: $('alphaCutoffRange'),
    alphaCutoffVal: $('alphaCutoffVal'),
    erodeFringeCheck: $('erodeFringeCheck'),
    outlineSelect: $('outlineSelect'),
    outlineColorInput: $('outlineColorInput'),
    paletteSelect: $('paletteSelect'),
    paletteCountMeta: $('paletteCountMeta'),
    importPaletteBtn: $('importPaletteBtn'),
    paletteFileInput: $('paletteFileInput'),
    extractRefBtn: $('extractRefBtn'),
    refImageInput: $('refImageInput'),
    ditherSelect: $('ditherSelect'),
    ditherRange: $('ditherRange'),
    ditherVal: $('ditherVal'),
    swatchGrid: $('swatchGrid'),
    sliceMeta: $('sliceMeta'),
    gridInputsWrap: $('gridInputsWrap'),
    gridColsInput: $('gridColsInput'),
    gridRowsInput: $('gridRowsInput'),
    pivotSelect: $('pivotSelect'),
    paddingInput: $('paddingInput'),
    exportColsInput: $('exportColsInput'),
    snap8Check: $('snap8Check'),
    pow2Check: $('pow2Check'),
    gridToggleBtn: $('gridToggleBtn'),
    boundsToggleBtn: $('boundsToggleBtn'),
    zoomOutBtn: $('zoomOutBtn'),
    zoomInBtn: $('zoomInBtn'),
    zoomVal: $('zoomVal'),
    viewportWrap: $('viewportWrap'),
    stageCanvas: $('stageCanvas'),
    wipeHandle: $('wipeHandle'),
    wipePill: $('wipePill'),
    hudSummary: $('hudSummary'),
    hudCell: $('hudCell'),
    hudCursor: $('hudCursor'),
    animCanvas: $('animCanvas'),
    playToggleBtn: $('playToggleBtn'),
    playBtnLabel: $('playBtnLabel'),
    fpsRange: $('fpsRange'),
    fpsVal: $('fpsVal'),
    onionCheck: $('onionCheck'),
    filmstripMeta: $('filmstripMeta'),
    filmstripTrack: $('filmstripTrack'),
    timingMeta: $('timingMeta'),
    qaDot: $('qaDot'),
    qaHeadline: $('qaHeadline'),
    qaSummaryCount: $('qaSummaryCount'),
    qaList: $('qaList'),
    manifestPreview: $('manifestPreview'),
    copyManifestBtn: $('copyManifestBtn'),
    exportSummary: $('exportSummary'),
    toast: $('toast')
  };

  let toastTimer = null;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('visible'), 2400);
  }

  function getActivePalette() {
    const id = state.config.paletteId;
    if (state.customPalettes[id]) return state.customPalettes[id];
    return Palettes.BUILTIN_PALETTES[id] || Palettes.BUILTIN_PALETTES.none;
  }

  function rebuildPaletteSelect() {
    const prev = state.config.paletteId;
    el.paletteSelect.innerHTML = '';
    const all = Object.assign({}, Palettes.BUILTIN_PALETTES, state.customPalettes);
    Object.values(all).forEach((p) => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = p.colors.length ? `${p.name} (${p.colors.length})` : p.name;
      el.paletteSelect.appendChild(opt);
    });
    el.paletteSelect.value = all[prev] ? prev : 'none';
  }

  function renderSwatches() {
    const pal = getActivePalette();
    el.swatchGrid.innerHTML = '';
    if (!pal.colors || pal.colors.length === 0) {
      el.paletteCountMeta.textContent = state.result ? `${state.result.qa.uniqueColorCount} source` : 'Source';
      const empty = document.createElement('div');
      empty.className = 'swatch-empty';
      empty.textContent = 'Source colors preserved';
      el.swatchGrid.appendChild(empty);
      return;
    }
    el.paletteCountMeta.textContent = `${pal.colors.length} colors`;
    pal.colors.forEach((hex) => {
      const div = document.createElement('div');
      div.className = 'swatch';
      div.style.backgroundColor = hex;
      div.title = hex;
      el.swatchGrid.appendChild(div);
    });
  }

  function updateDependentStates() {
    const c = state.config;
    const halosOff = !c.stripHalos;
    el.alphaCutoffRange.disabled = halosOff;
    el.erodeFringeCheck.disabled = halosOff;
    if (el.alphaCutoffRange.parentElement) {
      el.alphaCutoffRange.parentElement.classList.toggle('is-disabled', halosOff);
    }

    const ditherOff = c.ditherMode === 'none';
    el.ditherRange.disabled = ditherOff;
    if (el.ditherRange.parentElement) {
      el.ditherRange.parentElement.classList.toggle('is-disabled', ditherOff);
    }

    const fixedInk = c.outlineMode === '4px' || c.outlineMode === '8px';
    el.outlineColorInput.disabled = !fixedInk;
    if (el.outlineColorInput.parentElement) {
      el.outlineColorInput.parentElement.classList.toggle('is-disabled', !fixedInk);
    }
  }

  function syncControlsFromState() {
    const c = state.config;
    el.assetNameInput.value = state.assetName;
    el.pixelSizeRange.value = String(c.pixelSize);
    el.pixelSizeVal.textContent = `${c.pixelSize}x`;
    document.querySelectorAll('[data-snap-mode]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.snapMode === c.snapMode));
    });
    el.removeBgCheck.checked = c.removeBg;
    el.bgTolWrap.hidden = !c.removeBg;
    el.bgTolRange.value = String(c.bgTolerance);
    el.bgTolVal.textContent = String(c.bgTolerance);
    el.stripHalosCheck.checked = c.stripHalos;
    el.alphaCutoffRange.value = String(c.alphaCutoff);
    el.alphaCutoffVal.textContent = String(c.alphaCutoff);
    el.erodeFringeCheck.checked = c.erodeFringe;
    el.outlineSelect.value = c.outlineMode;
    el.outlineColorInput.value = c.outlineColor;
    rebuildPaletteSelect();
    el.ditherSelect.value = c.ditherMode;
    el.ditherRange.value = String(Math.round(c.ditherStrength * 100));
    el.ditherVal.textContent = `${Math.round(c.ditherStrength * 100)}%`;

    document.querySelectorAll('[data-slice-mode]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.sliceMode === c.sliceMode));
    });
    el.gridInputsWrap.hidden = c.sliceMode !== 'grid';
    el.gridColsInput.value = String(c.gridCols);
    el.gridRowsInput.value = String(c.gridRows);
    el.pivotSelect.value = c.pivotAlign;
    el.paddingInput.value = String(c.padding);
    el.exportColsInput.value = String(c.exportColumns);
    el.snap8Check.checked = c.snapCellTo8;
    el.pow2Check.checked = c.powerOfTwo;

    el.fpsRange.value = String(state.anim.fps);
    el.fpsVal.textContent = String(state.anim.fps);
    el.onionCheck.checked = state.anim.onionSkin;
    el.zoomVal.textContent = `${state.view.zoom}x`;
    updateDependentStates();
    renderSwatches();
  }

  function bufferToOffscreenCanvas(buf) {
    const c = document.createElement('canvas');
    c.width = buf.width;
    c.height = buf.height;
    const ctx = c.getContext('2d');
    const img = new ImageData(new Uint8ClampedArray(buf.data), buf.width, buf.height);
    ctx.putImageData(img, 0, 0);
    return c;
  }

  function recompute() {
    if (!state.sourceBuf) return;
    const pal = getActivePalette();
    const pipelineCfg = Object.assign({}, state.config, {
      paletteColors: pal.colors
    });
    state.result = Processor.processPipeline(state.sourceBuf, pipelineCfg);
    if (state.anim.currentFrame >= state.result.frames.length) {
      state.anim.currentFrame = 0;
    }

    el.sourceDimMeta.textContent = `${state.sourceBuf.width}x${state.sourceBuf.height}`;
    el.sliceMeta.textContent = `${state.result.frames.length} frames`;
    el.timingMeta.textContent = `${state.result.elapsedMs} ms`;
    renderSwatches();
    renderStage();
    renderFilmstrip();
    renderQaPanel();
    renderManifestPreview();
    renderAnimFrame();
  }

  function renderStage() {
    const res = state.result;
    if (!res) return;
    const ctx = el.stageCanvas.getContext('2d');
    const zoom = state.view.zoom;

    if (state.view.stageMode === 'wipe') {
      // Render cleaned source (scaled back to match original aspect ratio for direct pixel comparison)
      const cleaned = res.cleanedSource;
      const raw = state.sourceBuf;
      const displayW = Math.max(1, cleaned.width * zoom);
      const displayH = Math.max(1, cleaned.height * zoom);

      el.stageCanvas.width = displayW;
      el.stageCanvas.height = displayH;
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, displayW, displayH);

      const rawCanvas = bufferToOffscreenCanvas(raw);
      const cleanCanvas = bufferToOffscreenCanvas(cleaned);

      const splitX = Math.round(displayW * state.view.wipeRatio);

      // Left side: Raw input
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, splitX, displayH);
      ctx.clip();
      ctx.drawImage(rawCanvas, 0, 0, displayW, displayH);
      ctx.restore();

      // Right side: Cleaned output
      ctx.save();
      ctx.beginPath();
      ctx.rect(splitX, 0, displayW - splitX, displayH);
      ctx.clip();
      ctx.drawImage(cleanCanvas, 0, 0, displayW, displayH);
      ctx.restore();

      // Pixel grid on cleaned side when zoom >= 4
      if (state.view.showGrid && zoom >= 4) {
        ctx.strokeStyle = 'rgba(236, 238, 241, 0.11)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = 0; x <= cleaned.width; x++) {
          const px = x * zoom + 0.5;
          if (px < splitX) continue;
          ctx.moveTo(px, 0);
          ctx.lineTo(px, displayH);
        }
        for (let y = 0; y <= cleaned.height; y++) {
          const py = y * zoom + 0.5;
          ctx.moveTo(splitX, py);
          ctx.lineTo(displayW, py);
        }
        ctx.stroke();
      }

      // Detected frame bounding boxes
      if (state.view.showBounds) {
        ctx.strokeStyle = 'rgba(224, 138, 60, 0.85)';
        ctx.lineWidth = 1;
        res.sourceBoxes.forEach((b) => {
          ctx.strokeRect(b.x * zoom + 0.5, b.y * zoom + 0.5, b.w * zoom - 1, b.h * zoom - 1);
        });
      }

      // Position wipe handle relative to viewportWrap
      const canvasRect = el.stageCanvas.getBoundingClientRect();
      const wrapRect = el.viewportWrap.getBoundingClientRect();
      const handleLeft = (canvasRect.left - wrapRect.left) + splitX;
      el.wipeHandle.classList.add('visible');
      el.wipeHandle.style.left = `${Math.round(handleLeft)}px`;
      el.wipePill.setAttribute('aria-valuenow', String(Math.round(state.view.wipeRatio * 100)));
    } else {
      // Packed uniform sheet mode
      el.wipeHandle.classList.remove('visible');
      const sheet = res.sheet;
      const displayW = Math.max(1, sheet.width * zoom);
      const displayH = Math.max(1, sheet.height * zoom);
      el.stageCanvas.width = displayW;
      el.stageCanvas.height = displayH;
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, displayW, displayH);

      const sheetCanvas = bufferToOffscreenCanvas(sheet);
      ctx.drawImage(sheetCanvas, 0, 0, displayW, displayH);

      if (state.view.showGrid && zoom >= 4) {
        ctx.strokeStyle = 'rgba(236, 238, 241, 0.09)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = 0; x <= sheet.width; x++) {
          const px = x * zoom + 0.5;
          ctx.moveTo(px, 0);
          ctx.lineTo(px, displayH);
        }
        for (let y = 0; y <= sheet.height; y++) {
          const py = y * zoom + 0.5;
          ctx.moveTo(0, py);
          ctx.lineTo(displayW, py);
        }
        ctx.stroke();
      }

      if (state.view.showBounds) {
        res.frames.forEach((f, idx) => {
          const isActive = idx === state.anim.currentFrame;
          ctx.strokeStyle = isActive ? '#e08a3c' : 'rgba(84, 173, 155, 0.72)';
          ctx.lineWidth = isActive ? 2 : 1;
          ctx.strokeRect(f.x * zoom + 0.5, f.y * zoom + 0.5, f.w * zoom - 1, f.h * zoom - 1);

          // Draw high-contrast pivot crosshair
          const px = Math.round((f.x + f.w * res.pivot.x) * zoom);
          const py = Math.round((f.y + f.h * res.pivot.y) * zoom);
          ctx.strokeStyle = '#f5a95c';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(px - 6, py);
          ctx.lineTo(px + 6, py);
          ctx.moveTo(px, py - 6);
          ctx.lineTo(px, py + 6);
          ctx.stroke();
          ctx.fillStyle = '#eceef1';
          ctx.fillRect(px - 1, py - 1, 2, 2);
        });
      }
    }

    el.hudSummary.innerHTML = `<strong>${res.sheet.width}x${res.sheet.height} px</strong> sheet`;
    el.hudCell.innerHTML = `Cell <strong>${res.cellWidth}x${res.cellHeight}</strong> · ${res.qa.uniqueColorCount} colors · ${res.qa.haloPixels} halos`;
  }

  function renderFilmstrip() {
    const res = state.result;
    if (!res) return;
    el.filmstripMeta.textContent = `${res.frames.length} frames · ${state.config.pivotAlign.replace('-', ' ')}`;
    el.filmstripTrack.innerHTML = '';

    res.frames.forEach((f, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'frame-card' + (idx === state.anim.currentFrame ? ' active' : '');
      card.setAttribute('role', 'listitem');
      card.setAttribute('aria-label', `Select frame ${idx}`);

      const cv = document.createElement('canvas');
      cv.width = 48;
      cv.height = 48;
      const ctx = cv.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      const srcCv = bufferToOffscreenCanvas(f.buffer);
      const scale = Math.max(1, Math.min(Math.floor(44 / f.w), Math.floor(44 / f.h)));
      const dw = f.w * scale;
      const dh = f.h * scale;
      ctx.drawImage(srcCv, Math.floor((48 - dw) / 2), Math.floor((48 - dh) / 2), dw, dh);

      const meta = document.createElement('span');
      meta.className = 'frame-card-meta';
      meta.textContent = `#${String(idx).padStart(2, '0')} ${f.w}x${f.h}`;

      card.appendChild(cv);
      card.appendChild(meta);
      card.addEventListener('click', () => {
        state.anim.currentFrame = idx;
        state.anim.playing = false;
        el.playBtnLabel.textContent = 'Play';
        renderAnimFrame();
        updateFilmstripSelection();
        if (state.view.stageMode === 'sheet') renderStage();
      });
      el.filmstripTrack.appendChild(card);
    });
  }

  function updateFilmstripSelection() {
    const cards = el.filmstripTrack.querySelectorAll('.frame-card');
    cards.forEach((card, i) => {
      card.classList.toggle('active', i === state.anim.currentFrame);
    });
  }

  function renderAnimFrame() {
    const res = state.result;
    const ctx = el.animCanvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, el.animCanvas.width, el.animCanvas.height);
    if (!res || res.frames.length === 0) return;

    const idx = state.anim.currentFrame % res.frames.length;
    const frame = res.frames[idx];
    const scale = Math.max(1, Math.min(Math.floor(88 / frame.w), Math.floor(88 / frame.h)));
    const dw = frame.w * scale;
    const dh = frame.h * scale;
    const ox = Math.floor((el.animCanvas.width - dw) / 2);
    const oy = Math.floor((el.animCanvas.height - dh) / 2);

    if (state.anim.onionSkin && res.frames.length > 1) {
      const prevIdx = (idx - 1 + res.frames.length) % res.frames.length;
      const prevCv = bufferToOffscreenCanvas(res.frames[prevIdx].buffer);
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.drawImage(prevCv, ox, oy, dw, dh);
      ctx.restore();
    }

    const currCv = bufferToOffscreenCanvas(frame.buffer);
    ctx.drawImage(currCv, ox, oy, dw, dh);
  }

  function renderQaPanel() {
    const res = state.result;
    if (!res) return;
    const passCount = res.qa.checks.filter((c) => c.pass).length;
    el.qaDot.className = 'status-dot ' + (res.qa.allPassed ? 'pass' : 'warn');
    el.qaHeadline.textContent = res.qa.allPassed ? 'Ready for export' : 'Review flagged items';
    el.qaSummaryCount.textContent = `${passCount} / ${res.qa.checks.length} pass`;

    el.qaList.innerHTML = '';
    res.qa.checks.forEach((c) => {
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
      return '// Custom engine manifest generation (.tres / Unity C# / Tiled .tsx / JSON) is included in the MixelBench Offline Edition ($12).\n// Switch to any built-in sample above to inspect and copy a complete pre-baked engine manifest.';
    }
    const bundle = SampleManifests[state.activeSampleId] || {};
    return bundle[state.view.manifestTab] || '';
  }

  function renderManifestPreview() {
    el.manifestPreview.textContent = getCurrentManifestText();
    updateDemoExportLabels();
  }

  function updateDemoExportLabels() {
    if (state.isCustomSource) {
      el.exportZipLabel.textContent = 'Export locked (Demo)';
      el.exportSummary.textContent = 'Web demo inspects your custom PNGs live (wipe, palette lock, slicing, animation, QA). Purchase the $12 Offline Edition to export custom Sheet PNGs, engine manifests, and ZIP bundles — or switch to a built-in sample to download a pre-baked sample bundle free.';
    } else {
      el.exportZipLabel.textContent = 'Sample bundle (.zip)';
      el.exportSummary.textContent = 'Web demo lets you test real Godot 4, Unity, and Tiled imports using any pre-baked built-in sample ZIP. Purchase the $12 Offline Edition to export your own custom PNGs and run 100% locally offline.';
    }
  }

  function loadSample(sampleId) {
    const sample = Samples.get(sampleId);
    state.sourceBuf = sample.buffer;
    state.isCustomSource = false;
    state.activeSampleId = sample.id;
    state.assetName = sample.name;
    state.animationName = sample.id === 'props' ? 'icons' : 'loop';
    Object.assign(state.config, sample.recommendedConfig);
    state.anim.fps = sample.recommendedConfig.fps || 8;
    state.anim.currentFrame = 0;

    document.querySelectorAll('[data-sample]').forEach((b) => {
      b.classList.toggle('active', b.dataset.sample === sample.id);
    });
    syncControlsFromState();
    recompute();
  }

  function readImageFileToBuffer(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const cv = document.createElement('canvas');
        cv.width = img.naturalWidth;
        cv.height = img.naturalHeight;
        const ctx = cv.getContext('2d');
        ctx.drawImage(img, 0, 0);
        const idata = ctx.getImageData(0, 0, cv.width, cv.height);
        URL.revokeObjectURL(url);
        resolve({ width: cv.width, height: cv.height, data: idata.data });
      };
      img.onerror = (err) => {
        URL.revokeObjectURL(url);
        reject(err);
      };
      img.src = url;
    });
  }

  // Load 1 sprite sheet OR stitch multiple dropped PNG frames side-by-side automatically
  async function handleImageUpload(files) {
    const list = Array.from(files || []).filter((f) => f.type.startsWith('image/'));
    if (list.length === 0) return;

    try {
      const buffers = await Promise.all(list.map(readImageFileToBuffer));
      let combined;
      if (buffers.length === 1) {
        combined = buffers[0];
        state.config.pixelSize = 1;
      } else {
        // Stitch multiple individual frame PNGs horizontally with a 2px gap for clean auto-slicing
        const gap = 2;
        const totalW = buffers.reduce((s, b) => s + b.width, 0) + gap * (buffers.length - 1);
        const maxH = Math.max(...buffers.map((b) => b.height));
        combined = Processor.createBuffer(totalW, maxH);
        let cursorX = 0;
        for (const b of buffers) {
          const offsetY = maxH - b.height;
          for (let y = 0; y < b.height; y++) {
            for (let x = 0; x < b.width; x++) {
              const si = (y * b.width + x) * 4;
              const di = ((offsetY + y) * totalW + (cursorX + x)) * 4;
              combined.data[di] = b.data[si];
              combined.data[di + 1] = b.data[si + 1];
              combined.data[di + 2] = b.data[si + 2];
              combined.data[di + 3] = b.data[si + 3];
            }
          }
          cursorX += b.width + gap;
        }
        state.config.pixelSize = 1;
        state.config.sliceMode = 'auto';
      }

      state.sourceBuf = combined;
      state.isCustomSource = true;
      state.assetName = sanitizeName(list[0].name);
      document.querySelectorAll('[data-sample]').forEach((b) => b.classList.remove('active'));
      // Choose reasonable default zoom
      const maxDim = Math.max(combined.width, combined.height);
      state.view.zoom = maxDim > 256 ? 2 : (maxDim > 128 ? 4 : 6);
      syncControlsFromState();
      recompute();
      showToast(buffers.length > 1 ? `Loaded and stitched ${buffers.length} PNG frames` : `Loaded ${list[0].name}`);
    } catch (e) {
      showToast('Could not read image file');
    }
  }

  // Wire UI Events
  function bindEvents() {
    el.editionTag.textContent = 'v1.0.0 Web Demo';
    updateDemoExportLabels();

    document.querySelectorAll('[data-sample]').forEach((btn) => {
      btn.addEventListener('click', () => loadSample(btn.dataset.sample));
    });

    el.assetNameInput.addEventListener('input', () => {
      state.assetName = el.assetNameInput.value;
      renderManifestPreview();
    });

    el.openFilesBtn.addEventListener('click', () => el.fileInput.click());
    el.fileInput.addEventListener('change', () => {
      handleImageUpload(el.fileInput.files);
      el.fileInput.value = '';
    });

    // Drag and drop on stage
    ['dragenter', 'dragover'].forEach((evt) => {
      el.viewportWrap.addEventListener(evt, (e) => {
        e.preventDefault();
        el.viewportWrap.classList.add('drag-over');
      });
    });
    ['dragleave', 'drop'].forEach((evt) => {
      el.viewportWrap.addEventListener(evt, (e) => {
        e.preventDefault();
        el.viewportWrap.classList.remove('drag-over');
      });
    });
    el.viewportWrap.addEventListener('drop', (e) => {
      handleImageUpload(e.dataTransfer.files);
    });

    // Left rail controls
    el.pixelSizeRange.addEventListener('input', () => {
      state.config.pixelSize = Number(el.pixelSizeRange.value);
      el.pixelSizeVal.textContent = `${state.config.pixelSize}x`;
      recompute();
    });

    document.querySelectorAll('[data-snap-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.config.snapMode = btn.dataset.snapMode;
        document.querySelectorAll('[data-snap-mode]').forEach((b) => {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        recompute();
      });
    });

    el.removeBgCheck.addEventListener('change', () => {
      state.config.removeBg = el.removeBgCheck.checked;
      el.bgTolWrap.hidden = !state.config.removeBg;
      recompute();
    });
    el.bgTolRange.addEventListener('input', () => {
      state.config.bgTolerance = Number(el.bgTolRange.value);
      el.bgTolVal.textContent = String(state.config.bgTolerance);
      recompute();
    });
    el.stripHalosCheck.addEventListener('change', () => {
      state.config.stripHalos = el.stripHalosCheck.checked;
      updateDependentStates();
      recompute();
    });
    el.alphaCutoffRange.addEventListener('input', () => {
      state.config.alphaCutoff = Number(el.alphaCutoffRange.value);
      el.alphaCutoffVal.textContent = String(state.config.alphaCutoff);
      recompute();
    });
    el.erodeFringeCheck.addEventListener('change', () => {
      state.config.erodeFringe = el.erodeFringeCheck.checked;
      recompute();
    });
    el.outlineSelect.addEventListener('change', () => {
      state.config.outlineMode = el.outlineSelect.value;
      updateDependentStates();
      recompute();
    });
    el.outlineColorInput.addEventListener('input', () => {
      state.config.outlineColor = el.outlineColorInput.value;
      if (state.config.outlineMode !== 'none') recompute();
    });

    // Palette controls
    el.paletteSelect.addEventListener('change', () => {
      state.config.paletteId = el.paletteSelect.value;
      recompute();
    });
    el.ditherSelect.addEventListener('change', () => {
      state.config.ditherMode = el.ditherSelect.value;
      updateDependentStates();
      recompute();
    });
    el.ditherRange.addEventListener('input', () => {
      const pct = Number(el.ditherRange.value);
      state.config.ditherStrength = pct / 100;
      el.ditherVal.textContent = `${pct}%`;
      if (state.config.ditherMode !== 'none') recompute();
    });

    el.importPaletteBtn.addEventListener('click', () => el.paletteFileInput.click());
    el.paletteFileInput.addEventListener('change', async () => {
      const file = el.paletteFileInput.files[0];
      if (!file) return;
      const text = await file.text();
      const parsed = Palettes.parsePaletteText(text, file.name.replace(/\.[^.]+$/, ''));
      if (parsed.colors.length === 0) {
        showToast('No valid colors found in palette file');
        return;
      }
      const id = 'custom_' + Date.now();
      state.customPalettes[id] = { id, name: parsed.name, colors: parsed.colors };
      state.config.paletteId = id;
      rebuildPaletteSelect();
      recompute();
      showToast(`Imported ${parsed.name} (${parsed.colors.length} colors)`);
      el.paletteFileInput.value = '';
    });

    el.extractRefBtn.addEventListener('click', () => el.refImageInput.click());
    el.refImageInput.addEventListener('change', async () => {
      const file = el.refImageInput.files[0];
      if (!file) return;
      const buf = await readImageFileToBuffer(file);
      const colors = Palettes.extractPaletteFromRGBA(buf.data, buf.width, buf.height, 16);
      if (colors.length === 0) {
        showToast('Could not extract opaque colors from reference');
        return;
      }
      const id = 'ref_' + Date.now();
      const label = 'Ref: ' + file.name.replace(/\.[^.]+$/, '').slice(0, 16);
      state.customPalettes[id] = { id, name: label, colors };
      state.config.paletteId = id;
      rebuildPaletteSelect();
      recompute();
      showToast(`Extracted ${colors.length} colors from reference`);
      el.refImageInput.value = '';
    });

    // Slice and pack controls
    document.querySelectorAll('[data-slice-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.config.sliceMode = btn.dataset.sliceMode;
        document.querySelectorAll('[data-slice-mode]').forEach((b) => {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        el.gridInputsWrap.hidden = state.config.sliceMode !== 'grid';
        recompute();
      });
    });

    el.gridColsInput.addEventListener('input', () => {
      state.config.gridCols = Math.max(1, Number(el.gridColsInput.value) || 1);
      recompute();
    });
    el.gridRowsInput.addEventListener('input', () => {
      state.config.gridRows = Math.max(1, Number(el.gridRowsInput.value) || 1);
      recompute();
    });
    el.pivotSelect.addEventListener('change', () => {
      state.config.pivotAlign = el.pivotSelect.value;
      recompute();
    });
    el.paddingInput.addEventListener('input', () => {
      state.config.padding = Math.max(0, Math.min(12, Number(el.paddingInput.value) || 0));
      recompute();
    });
    el.exportColsInput.addEventListener('input', () => {
      state.config.exportColumns = Math.max(0, Number(el.exportColsInput.value) || 0);
      recompute();
    });
    el.snap8Check.addEventListener('change', () => {
      state.config.snapCellTo8 = el.snap8Check.checked;
      recompute();
    });
    el.pow2Check.addEventListener('change', () => {
      state.config.powerOfTwo = el.pow2Check.checked;
      recompute();
    });

    // Stage toolbar controls
    document.querySelectorAll('[data-stage-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.view.stageMode = btn.dataset.stageMode;
        document.querySelectorAll('[data-stage-mode]').forEach((b) => {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        renderStage();
      });
    });

    el.gridToggleBtn.addEventListener('click', () => {
      state.view.showGrid = !state.view.showGrid;
      el.gridToggleBtn.setAttribute('aria-pressed', String(state.view.showGrid));
      renderStage();
    });
    el.boundsToggleBtn.addEventListener('click', () => {
      state.view.showBounds = !state.view.showBounds;
      el.boundsToggleBtn.setAttribute('aria-pressed', String(state.view.showBounds));
      renderStage();
    });

    document.querySelectorAll('[data-backdrop]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.view.backdrop = btn.dataset.backdrop;
        document.querySelectorAll('[data-backdrop]').forEach((b) => {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        el.viewportWrap.classList.remove('backdrop-checker', 'backdrop-dark', 'backdrop-light');
        el.viewportWrap.classList.add('backdrop-' + state.view.backdrop);
      });
    });

    el.zoomOutBtn.addEventListener('click', () => setZoom(state.view.zoom - 1));
    el.zoomInBtn.addEventListener('click', () => setZoom(state.view.zoom + 1));

    // Draggable wipe handle
    let draggingWipe = false;
    function updateWipeFromClientX(clientX) {
      const rect = el.stageCanvas.getBoundingClientRect();
      if (rect.width <= 0) return;
      state.view.wipeRatio = Math.max(0.02, Math.min(0.98, (clientX - rect.left) / rect.width));
      renderStage();
    }
    el.wipePill.addEventListener('pointerdown', (e) => {
      draggingWipe = true;
      el.wipePill.setPointerCapture(e.pointerId);
    });
    el.stageCanvas.addEventListener('pointerdown', (e) => {
      if (state.view.stageMode === 'wipe') {
        draggingWipe = true;
        updateWipeFromClientX(e.clientX);
      }
    });
    window.addEventListener('pointermove', (e) => {
      if (draggingWipe) updateWipeFromClientX(e.clientX);
    });
    window.addEventListener('pointerup', () => { draggingWipe = false; });

    el.wipePill.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        state.view.wipeRatio = Math.max(0.02, state.view.wipeRatio - 0.05);
        renderStage();
      } else if (e.key === 'ArrowRight') {
        state.view.wipeRatio = Math.min(0.98, state.view.wipeRatio + 0.05);
        renderStage();
      }
    });

    // Live pixel inspector on hover
    el.stageCanvas.addEventListener('mousemove', (e) => {
      if (!state.result) return;
      const rect = el.stageCanvas.getBoundingClientRect();
      const px = Math.floor((e.clientX - rect.left) / state.view.zoom);
      const py = Math.floor((e.clientY - rect.top) / state.view.zoom);
      const buf = state.view.stageMode === 'sheet' ? state.result.sheet : state.result.cleanedSource;
      if (px < 0 || py < 0 || px >= buf.width || py >= buf.height) return;
      const i = (py * buf.width + px) * 4;
      const r = buf.data[i], g = buf.data[i + 1], b = buf.data[i + 2], a = buf.data[i + 3];
      const hex = a === 0 ? 'transparent' : Palettes.rgbToHex(r, g, b);
      el.hudCursor.textContent = `(${px}, ${py}) ${hex} a=${a}`;
    });

    // Animation controls
    el.playToggleBtn.addEventListener('click', togglePlay);
    el.fpsRange.addEventListener('input', () => {
      state.anim.fps = Number(el.fpsRange.value);
      el.fpsVal.textContent = String(state.anim.fps);
      renderManifestPreview();
    });
    el.onionCheck.addEventListener('change', () => {
      state.anim.onionSkin = el.onionCheck.checked;
      renderAnimFrame();
    });

    // Manifest tabs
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
        showToast('Custom manifest copy is included in the $12 Offline Edition (switch to a sample to copy free)');
        return;
      }
      const txt = getCurrentManifestText();
      try {
        await navigator.clipboard.writeText(txt);
        showToast('Copied sample manifest to clipboard');
      } catch (_) {
        showToast('Select text inside preview to copy');
      }
    });

    // Pre-baked Sample Downloads (paid exporter engine is not shipped in web demo)
    el.exportPngBtn.addEventListener('click', () => {
      if (!state.result) return;
      if (state.isCustomSource) {
        showToast('Custom PNG exports are included in the $12 Offline Edition');
        return;
      }
      const id = state.activeSampleId || 'watchman';
      downloadStaticFile(`samples/${id}_sheet.png`, `${id}_mixelbench_sheet.png`);
      showToast(`Downloaded sample ${id}_sheet.png`);
    });

    el.exportZipBtn.addEventListener('click', () => {
      if (!state.result) return;
      if (state.isCustomSource) {
        showToast('Custom engine ZIP bundles are included in the $12 Offline Edition');
        return;
      }
      const id = state.activeSampleId || 'watchman';
      downloadStaticFile(`samples/${id}_bundle.zip`, `${id}_mixelbench_sample_bundle.zip`);
      showToast(`Downloaded pre-baked sample bundle (${id})`);
    });

    // Global keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA')) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'g' || e.key === 'G') {
        el.gridToggleBtn.click();
      } else if (e.key === 'b' || e.key === 'B') {
        el.boundsToggleBtn.click();
      } else if (e.key === 'w' || e.key === 'W') {
        const nextMode = state.view.stageMode === 'wipe' ? 'sheet' : 'wipe';
        document.querySelector(`[data-stage-mode="${nextMode}"]`).click();
      } else if (e.key === '+' || e.key === '=') {
        setZoom(state.view.zoom + 1);
      } else if (e.key === '-') {
        setZoom(state.view.zoom - 1);
      }
    });

    window.addEventListener('resize', () => renderStage());
  }

  function setZoom(next) {
    state.view.zoom = Math.max(1, Math.min(12, next));
    el.zoomVal.textContent = `${state.view.zoom}x`;
    renderStage();
  }

  function togglePlay() {
    state.anim.playing = !state.anim.playing;
    el.playBtnLabel.textContent = state.anim.playing ? 'Pause' : 'Play';
  }

  function tickAnimation(now) {
    if (state.anim.playing && state.result && state.result.frames.length > 1) {
      const interval = 1000 / Math.max(1, state.anim.fps);
      if (now - state.anim.lastTick >= interval) {
        state.anim.lastTick = now;
        state.anim.currentFrame = (state.anim.currentFrame + 1) % state.result.frames.length;
        renderAnimFrame();
        updateFilmstripSelection();
        if (state.view.stageMode === 'sheet') renderStage();
      }
    }
    requestAnimationFrame(tickAnimation);
  }

  bindEvents();
  loadSample('watchman');
  requestAnimationFrame(tickAnimation);
})(window);
