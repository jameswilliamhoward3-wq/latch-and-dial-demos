/* QuarryBench v1.0.0 — Interactive 47-Tile Autotile Studio Controller */
(function () {
  'use strict';

  const Blob47 = window.QuarryBlob47;
  const Samples = window.QuarrySamples;
  const SampleManifests = window.QuarrySampleManifests || {};

  function sanitizeId(raw) {
    return String(raw || 'terrain_tiles')
      .toLowerCase()
      .replace(/[^a-z0-9_]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'terrain_tiles';
  }

  function downloadStaticFile(url, filename) {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  const samples = Samples.buildSamples();
  const mapState = Samples.defaultDemoMap();

  const state = {
    isCustom: false,
    activeSampleId: samples[0].id,
    baseData: samples[0].data,
    baseW: samples[0].tileSize,
    baseH: samples[0].tileSize,
    rimData: null,
    rimW: 0,
    rimH: 0,
    slug: samples[0].id,
    tileSize: samples[0].tileSize,
    rimWidth: samples[0].defaults.rimWidth,
    cornerRound: samples[0].defaults.cornerRound,
    ledgeDepth: samples[0].defaults.ledgeDepth,
    outline: samples[0].defaults.outline,
    organicEdge: samples[0].defaults.organicEdge,
    rimColor: samples[0].defaults.rimColor,
    outlineColor: samples[0].defaults.outlineColor,
    useAutoColors: false,
    seed: 42,
    backdrop: samples[0].backdrop,
    activeTab: 'paint',
    activeEngine: 'godot',
    showGrid: true,
    showMaskLabels: true,
    atlasResult: null,
    atlasCanvasOffscreen: null,
  };

  const els = {
    modeBadge: document.getElementById('modeBadge'),
    sourceTag: document.getElementById('sourceTag'),
    sampleGrid: document.getElementById('sampleGrid'),
    dropZone: document.getElementById('dropZone'),
    fileBase: document.getElementById('fileBase'),
    fileRim: document.getElementById('fileRim'),
    btnUploadBase: document.getElementById('btnUploadBase'),
    btnUploadRim: document.getElementById('btnUploadRim'),
    rimRow: document.getElementById('rimRow'),
    btnClearRim: document.getElementById('btnClearRim'),
    inputSlug: document.getElementById('inputSlug'),
    selectTileSize: document.getElementById('selectTileSize'),
    inputSeed: document.getElementById('inputSeed'),
    rangeRimWidth: document.getElementById('rangeRimWidth'),
    rangeCornerRound: document.getElementById('rangeCornerRound'),
    rangeLedgeDepth: document.getElementById('rangeLedgeDepth'),
    valRimWidth: document.getElementById('valRimWidth'),
    valCornerRound: document.getElementById('valCornerRound'),
    valLedgeDepth: document.getElementById('valLedgeDepth'),
    chkOutline: document.getElementById('chkOutline'),
    chkOrganic: document.getElementById('chkOrganic'),
    colorRim: document.getElementById('colorRim'),
    colorOutline: document.getElementById('colorOutline'),
    btnAutoColors: document.getElementById('btnAutoColors'),
    qaMetrics: document.getElementById('qaMetrics'),
    tabPaint: document.getElementById('tabPaint'),
    tabAtlas: document.getElementById('tabAtlas'),
    paintTools: document.getElementById('paintTools'),
    atlasTools: document.getElementById('atlasTools'),
    paintView: document.getElementById('paintView'),
    atlasView: document.getElementById('atlasView'),
    paintCanvas: document.getElementById('paintCanvas'),
    atlasCanvas: document.getElementById('atlasCanvas'),
    hoverReadout: document.getElementById('hoverReadout'),
    atlasStats: document.getElementById('atlasStats'),
    btnPresetIsland: document.getElementById('btnPresetIsland'),
    btnRandomMap: document.getElementById('btnRandomMap'),
    btnClearMap: document.getElementById('btnClearMap'),
    chkGrid: document.getElementById('chkGrid'),
    chkMaskLabels: document.getElementById('chkMaskLabels'),
    codePreview: document.getElementById('codePreview'),
    demoLockNotice: document.getElementById('demoLockNotice'),
    btnCopyCode: document.getElementById('btnCopyCode'),
    btnDownloadPng: document.getElementById('btnDownloadPng'),
    btnExportZip: document.getElementById('btnExportZip'),
    btnExportZipBottom: document.getElementById('btnExportZipBottom'),
    statusLine: document.getElementById('statusLine'),
  };

  function isExportLocked() {
    return state.isCustom;
  }

  function setStatus(msg) {
    els.statusLine.textContent = msg;
  }

  function renderSampleButtons() {
    els.sampleGrid.innerHTML = '';
    samples.forEach(s => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sample-btn' + (!state.isCustom && state.activeSampleId === s.id ? ' active' : '');
      btn.innerHTML = `<strong>${s.name}</strong><span>${s.subtitle}</span>`;
      btn.addEventListener('click', () => loadSample(s.id));
      els.sampleGrid.appendChild(btn);
    });
  }

  function loadSample(id) {
    const s = samples.find(x => x.id === id) || samples[0];
    state.isCustom = false;
    state.activeSampleId = s.id;
    state.baseData = s.data;
    state.baseW = s.tileSize;
    state.baseH = s.tileSize;
    state.rimData = null;
    state.slug = s.id;
    state.tileSize = s.tileSize;
    state.rimWidth = s.defaults.rimWidth;
    state.cornerRound = s.defaults.cornerRound;
    state.ledgeDepth = s.defaults.ledgeDepth;
    state.outline = s.defaults.outline;
    state.organicEdge = s.defaults.organicEdge;
    state.rimColor = s.defaults.rimColor;
    state.outlineColor = s.defaults.outlineColor;
    state.useAutoColors = false;
    state.backdrop = s.backdrop;
    syncInputsFromState();
    rebuild();
    setStatus(`Loaded built-in biome "${s.name}" (${s.tileSize}×${s.tileSize}).`);
  }

  function syncInputsFromState() {
    els.inputSlug.value = state.slug;
    els.selectTileSize.value = String(state.tileSize);
    els.inputSeed.value = String(state.seed);
    els.rangeRimWidth.value = String(state.rimWidth);
    els.rangeCornerRound.value = String(state.cornerRound);
    els.rangeLedgeDepth.value = String(state.ledgeDepth);
    els.valRimWidth.textContent = `${state.rimWidth} px`;
    els.valCornerRound.textContent = `${state.cornerRound} px`;
    els.valLedgeDepth.textContent = `${state.ledgeDepth} px`;
    els.chkOutline.checked = state.outline;
    els.chkOrganic.checked = state.organicEdge;
    els.colorRim.value = state.rimColor;
    els.colorOutline.value = state.outlineColor;
    els.rimRow.hidden = !state.rimData;
    els.sourceTag.textContent = state.isCustom ? 'Custom PNG' : 'Built-in sample';
    renderSampleButtons();
  }

  function buildOffscreenAtlas(res) {
    const c = document.createElement('canvas');
    c.width = res.atlasW;
    c.height = res.atlasH;
    const ctx = c.getContext('2d');
    const img = new ImageData(new Uint8ClampedArray(res.data), res.atlasW, res.atlasH);
    ctx.putImageData(img, 0, 0);
    return c;
  }

  function rebuild() {
    const res = Blob47.synthesizeAtlas(
      state.baseData, state.baseW, state.baseH,
      state.rimData, state.rimW, state.rimH,
      {
        tileSize: state.tileSize,
        rimWidth: state.rimWidth,
        cornerRound: state.cornerRound,
        ledgeDepth: state.ledgeDepth,
        outline: state.outline,
        organicEdge: state.organicEdge,
        rimColor: state.useAutoColors ? '' : state.rimColor,
        outlineColor: state.useAutoColors ? '' : state.outlineColor,
        seed: state.seed,
      }
    );
    state.atlasResult = res;
    state.atlasCanvasOffscreen = buildOffscreenAtlas(res);
    renderQA(res.qa);
    renderPaintCanvas();
    renderAtlasCanvas();
    renderManifestPreview();
    updateGateUI();
  }

  function renderQA(qa) {
    els.qaMetrics.innerHTML = `
      <div class="qa-chip ${qa.uniqueMasks === 47 ? 'pass' : 'warn'}">${qa.uniqueMasks} / 47 Masks</div>
      <div class="qa-chip ${qa.alphaHalos === 0 ? 'pass' : 'warn'}">${qa.alphaHalos} Alpha Halos</div>
      <div class="qa-chip ${qa.emptyTiles === 0 ? 'pass' : 'warn'}">${qa.emptyTiles} Empty Tiles</div>
    `;
  }

  function renderPaintCanvas() {
    const canvas = els.paintCanvas;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const gw = mapState.width, gh = mapState.height;
    const cell = 48;
    if (canvas.width !== gw * cell || canvas.height !== gh * cell) {
      canvas.width = gw * cell;
      canvas.height = gh * cell;
    }

    // Subtle dark checkerboard water/void backdrop
    for (let y = 0; y < gh; y++) {
      for (let x = 0; x < gw; x++) {
        ctx.fillStyle = ((x + y) % 2 === 0) ? state.backdrop : '#101822';
        ctx.fillRect(x * cell, y * cell, cell, cell);
      }
    }

    const res = state.atlasResult;
    const src = state.atlasCanvasOffscreen;
    if (res && src) {
      const ts = res.tileSize;
      for (let y = 0; y < gh; y++) {
        for (let x = 0; x < gw; x++) {
          if (mapState.grid[y * gw + x] !== 1) continue;
          const mask = Blob47.computeGridMask(mapState.grid, gw, gh, x, y);
          const idx = Blob47.maskToTileIndex(mask);
          const { col, row } = Blob47.tileIndexToGrid(idx);
          ctx.drawImage(src, col * ts, row * ts, ts, ts, x * cell, y * cell, cell, cell);
        }
      }
    }

    if (state.showGrid) {
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      for (let x = 0; x <= gw; x++) {
        ctx.beginPath(); ctx.moveTo(x * cell + 0.5, 0); ctx.lineTo(x * cell + 0.5, gh * cell); ctx.stroke();
      }
      for (let y = 0; y <= gh; y++) {
        ctx.beginPath(); ctx.moveTo(0, y * cell + 0.5); ctx.lineTo(gw * cell, y * cell + 0.5); ctx.stroke();
      }
    }
  }

  function renderAtlasCanvas() {
    const res = state.atlasResult;
    const src = state.atlasCanvasOffscreen;
    if (!res || !src) return;
    const scale = res.tileSize <= 16 ? 4 : 2;
    const cw = res.atlasW * scale;
    const ch = res.atlasH * scale;
    const canvas = els.atlasCanvas;
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    // Checkerboard transparency background
    const sq = 16;
    for (let y = 0; y < ch; y += sq) {
      for (let x = 0; x < cw; x += sq) {
        ctx.fillStyle = (((x + y) / sq) % 2 === 0) ? '#17202c' : '#121923';
        ctx.fillRect(x, y, sq, sq);
      }
    }

    ctx.drawImage(src, 0, 0, res.atlasW, res.atlasH, 0, 0, cw, ch);

    const cellPx = res.tileSize * scale;
    ctx.strokeStyle = 'rgba(116,226,212,0.22)';
    ctx.lineWidth = 1;
    for (let c = 0; c <= res.cols; c++) {
      ctx.beginPath(); ctx.moveTo(c * cellPx + 0.5, 0); ctx.lineTo(c * cellPx + 0.5, ch); ctx.stroke();
    }
    for (let r = 0; r <= res.rows; r++) {
      ctx.beginPath(); ctx.moveTo(0, r * cellPx + 0.5); ctx.lineTo(cw, r * cellPx + 0.5); ctx.stroke();
    }

    if (state.showMaskLabels) {
      ctx.font = 'bold 11px ui-monospace, Menlo, monospace';
      ctx.textBaseline = 'top';
      res.tiles.forEach(t => {
        const x = t.col * cellPx + 2;
        const y = t.row * cellPx + 2;
        const txt = String(t.mask);
        const tw = ctx.measureText(txt).width + 6;
        ctx.fillStyle = 'rgba(8,12,18,0.92)';
        ctx.fillRect(x, y, tw, 15);
        ctx.strokeStyle = 'rgba(116,226,212,0.55)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, tw - 1, 14);
        ctx.fillStyle = '#aefaf0';
        ctx.fillText(txt, x + 3, y + 2);
      });
    }

    els.atlasStats.textContent = `${res.cols} × ${res.rows} grid · ${res.atlasW} × ${res.atlasH} px · 47 canonical blob tiles`;
  }

  function currentManifestText() {
    if (state.isCustom) {
      return '// Custom engine manifest generation (Godot 4 .tres / Tiled .tsx / Unity C# / JSON) is included in the Paid Offline Edition ($12).\n// Select any built-in sample biome on the left to inspect and copy a complete pre-baked engine manifest.';
    }
    const bundle = SampleManifests[state.activeSampleId] || {};
    return bundle[state.activeEngine] || '';
  }

  function renderManifestPreview() {
    els.codePreview.textContent = currentManifestText();
  }

  function updateGateUI() {
    const locked = isExportLocked();
    els.modeBadge.textContent = 'v1.0.0 Web Demo';
    els.demoLockNotice.hidden = !locked;
    els.btnCopyCode.disabled = locked;
    els.btnDownloadPng.disabled = locked;
    els.btnExportZip.disabled = locked;
    els.btnExportZipBottom.disabled = locked;
    els.btnExportZip.textContent = !state.isCustom ? 'Download Sample Bundle (.zip)' : 'Export Locked (Demo)';
    els.btnExportZipBottom.textContent = !state.isCustom ? 'Sample Bundle (.zip)' : 'Unlock Offline ($12)';
  }

  async function handleExportZip() {
    if (isExportLocked()) {
      setStatus('Custom PNG export is locked in the Free Web Demo — unlock in Paid Offline Edition ($12).');
      return;
    }
    const id = state.activeSampleId || 'mossy_flagstone';
    downloadStaticFile(`samples/${id}_bundle.zip`, `${id}_quarrybench_sample_bundle.zip`);
    setStatus(`Downloaded pre-baked sample bundle (${id}_bundle.zip).`);
  }

  async function handleDownloadPng() {
    if (isExportLocked()) return;
    const id = state.activeSampleId || 'mossy_flagstone';
    downloadStaticFile(`samples/${id}_blob47.png`, `${id}_blob47.png`);
    setStatus(`Downloaded pre-baked sample atlas (${id}_blob47.png).`);
  }

  function loadImageFile(file, target) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = img.width;
        c.height = img.height;
        const ctx = c.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, 0, 0);
        const idata = ctx.getImageData(0, 0, img.width, img.height);
        if (target === 'base') {
          state.isCustom = true;
          state.baseData = idata.data;
          state.baseW = img.width;
          state.baseH = img.height;
          state.slug = sanitizeId(file.name.replace(/\.[^.]+$/, ''));
          state.tileSize = img.width >= 24 ? 32 : 16;
          state.useAutoColors = true;
          syncInputsFromState();
          rebuild();
          setStatus(`Loaded custom base tile "${file.name}" (${img.width}×${img.height}).`);
        } else {
          state.isCustom = true;
          state.rimData = idata.data;
          state.rimW = img.width;
          state.rimH = img.height;
          syncInputsFromState();
          rebuild();
          setStatus(`Applied custom rim texture "${file.name}".`);
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  // Interactive painting on the 16x12 playground
  let painting = false;
  let paintValue = 1;

  function cellFromPointer(ev) {
    const rect = els.paintCanvas.getBoundingClientRect();
    const rx = (ev.clientX - rect.left) / rect.width;
    const ry = (ev.clientY - rect.top) / rect.height;
    const gx = Math.floor(rx * mapState.width);
    const gy = Math.floor(ry * mapState.height);
    if (gx < 0 || gy < 0 || gx >= mapState.width || gy >= mapState.height) return null;
    return { gx, gy };
  }

  function paintAt(ev) {
    const cell = cellFromPointer(ev);
    if (!cell) return;
    const idx = cell.gy * mapState.width + cell.gx;
    if (mapState.grid[idx] !== paintValue) {
      mapState.grid[idx] = paintValue;
      renderPaintCanvas();
    }
    updateHoverReadout(cell);
  }

  function updateHoverReadout(cell) {
    if (!cell) {
      els.hoverReadout.textContent = 'Hover a cell to inspect mask';
      return;
    }
    const solid = mapState.grid[cell.gy * mapState.width + cell.gx] === 1;
    if (!solid) {
      els.hoverReadout.textContent = `(${cell.gx},${cell.gy}) empty`;
      return;
    }
    const mask = Blob47.computeGridMask(mapState.grid, mapState.width, mapState.height, cell.gx, cell.gy);
    const tileIdx = Blob47.maskToTileIndex(mask);
    els.hoverReadout.textContent = `(${cell.gx},${cell.gy}) tile #${tileIdx} · mask ${mask}`;
  }

  els.paintCanvas.addEventListener('contextmenu', e => e.preventDefault());
  els.paintCanvas.addEventListener('pointerdown', ev => {
    painting = true;
    paintValue = (ev.button === 2 || ev.shiftKey) ? 0 : 1;
    els.paintCanvas.setPointerCapture(ev.pointerId);
    paintAt(ev);
  });
  els.paintCanvas.addEventListener('pointermove', ev => {
    const cell = cellFromPointer(ev);
    if (painting) paintAt(ev);
    else updateHoverReadout(cell);
  });
  els.paintCanvas.addEventListener('pointerup', () => { painting = false; });
  els.paintCanvas.addEventListener('pointercancel', () => { painting = false; });

  // Wire controls
  els.btnUploadBase.addEventListener('click', () => els.fileBase.click());
  els.btnUploadRim.addEventListener('click', () => els.fileRim.click());
  els.dropZone.addEventListener('click', () => els.fileBase.click());
  els.dropZone.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); els.fileBase.click(); } });
  els.fileBase.addEventListener('change', e => loadImageFile(e.target.files[0], 'base'));
  els.fileRim.addEventListener('change', e => loadImageFile(e.target.files[0], 'rim'));
  els.btnClearRim.addEventListener('click', () => { state.rimData = null; syncInputsFromState(); rebuild(); });

  ['dragenter', 'dragover'].forEach(ev => els.dropZone.addEventListener(ev, e => { e.preventDefault(); els.dropZone.classList.add('dragover'); }));
  ['dragleave', 'drop'].forEach(ev => els.dropZone.addEventListener(ev, e => { e.preventDefault(); els.dropZone.classList.remove('dragover'); }));
  els.dropZone.addEventListener('drop', e => { if (e.dataTransfer.files[0]) loadImageFile(e.dataTransfer.files[0], 'base'); });

  els.inputSlug.addEventListener('input', e => { state.slug = e.target.value; renderManifestPreview(); });
  els.selectTileSize.addEventListener('change', e => { state.tileSize = parseInt(e.target.value, 10) || 16; rebuild(); });
  els.inputSeed.addEventListener('change', e => { state.seed = parseInt(e.target.value, 10) || 42; rebuild(); });
  els.rangeRimWidth.addEventListener('input', e => { state.rimWidth = parseInt(e.target.value, 10); els.valRimWidth.textContent = `${state.rimWidth} px`; rebuild(); });
  els.rangeCornerRound.addEventListener('input', e => { state.cornerRound = parseInt(e.target.value, 10); els.valCornerRound.textContent = `${state.cornerRound} px`; rebuild(); });
  els.rangeLedgeDepth.addEventListener('input', e => { state.ledgeDepth = parseInt(e.target.value, 10); els.valLedgeDepth.textContent = `${state.ledgeDepth} px`; rebuild(); });
  els.chkOutline.addEventListener('change', e => { state.outline = e.target.checked; rebuild(); });
  els.chkOrganic.addEventListener('change', e => { state.organicEdge = e.target.checked; rebuild(); });
  els.colorRim.addEventListener('input', e => { state.rimColor = e.target.value; state.useAutoColors = false; rebuild(); });
  els.colorOutline.addEventListener('input', e => { state.outlineColor = e.target.value; state.useAutoColors = false; rebuild(); });
  els.btnAutoColors.addEventListener('click', () => { state.useAutoColors = true; rebuild(); setStatus('Derived rim & outline palette automatically from base tile.'); });

  els.tabPaint.addEventListener('click', () => {
    state.activeTab = 'paint';
    els.tabPaint.classList.add('active'); els.tabAtlas.classList.remove('active');
    els.tabPaint.setAttribute('aria-selected', 'true'); els.tabAtlas.setAttribute('aria-selected', 'false');
    els.paintView.hidden = false; els.atlasView.hidden = true;
    els.paintTools.hidden = false; els.atlasTools.hidden = true;
  });
  els.tabAtlas.addEventListener('click', () => {
    state.activeTab = 'atlas';
    els.tabAtlas.classList.add('active'); els.tabPaint.classList.remove('active');
    els.tabAtlas.setAttribute('aria-selected', 'true'); els.tabPaint.setAttribute('aria-selected', 'false');
    els.atlasView.hidden = false; els.paintView.hidden = true;
    els.atlasTools.hidden = false; els.paintTools.hidden = true;
    renderAtlasCanvas();
  });

  els.btnPresetIsland.addEventListener('click', () => {
    const def = Samples.defaultDemoMap();
    mapState.grid.set(def.grid);
    renderPaintCanvas();
  });
  els.btnRandomMap.addEventListener('click', () => {
    const gw = mapState.width, gh = mapState.height;
    for (let y = 0; y < gh; y++) {
      for (let x = 0; x < gw; x++) {
        const edge = (x === 0 || y === 0 || x === gw - 1 || y === gh - 1);
        mapState.grid[y * gw + x] = edge ? 0 : (Math.random() > 0.42 ? 1 : 0);
      }
    }
    renderPaintCanvas();
  });
  els.btnClearMap.addEventListener('click', () => { mapState.grid.fill(0); renderPaintCanvas(); });
  els.chkGrid.addEventListener('change', e => { state.showGrid = e.target.checked; renderPaintCanvas(); });
  els.chkMaskLabels.addEventListener('change', e => { state.showMaskLabels = e.target.checked; renderAtlasCanvas(); });

  document.querySelectorAll('.etab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.etab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.activeEngine = btn.dataset.engine;
      renderManifestPreview();
    });
  });

  els.btnCopyCode.addEventListener('click', async () => {
    if (isExportLocked()) return;
    try {
      await navigator.clipboard.writeText(currentManifestText());
      setStatus(`Copied ${state.activeEngine.toUpperCase()} manifest to clipboard.`);
    } catch (_) {
      setStatus('Clipboard unavailable — use Download Engine ZIP instead.');
    }
  });
  els.btnDownloadPng.addEventListener('click', handleDownloadPng);
  els.btnExportZip.addEventListener('click', handleExportZip);
  els.btnExportZipBottom.addEventListener('click', handleExportZip);

  // Init
  syncInputsFromState();
  rebuild();
})();
