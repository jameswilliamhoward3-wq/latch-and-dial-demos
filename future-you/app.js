(function (root) {
  'use strict';
  const MOMENTS = Object.freeze([
    { id: 'new-job', label: 'First Day at a New Job', prompt: 'My first day at a new job' },
    { id: 'moving', label: 'Moving House', prompt: 'Moving house' },
    { id: 'conversation', label: 'A Difficult Conversation', prompt: 'A difficult conversation' },
    { id: 'hobby', label: 'Returning to a Creative Hobby', prompt: 'Returning to a creative hobby' },
    { id: 'scary', label: 'Starting Something Scary', prompt: 'Starting something scary' },
    { id: 'boundary', label: 'Setting a Quiet Boundary', prompt: 'Setting a quiet boundary' },
    { id: 'stage', label: 'Before Going on Stage', prompt: 'Before going on stage' },
    { id: 'rough-week', label: 'After a Rough Week', prompt: 'After a rough week' }
  ]);
  const THEMES = Object.freeze({
    linen: { name: 'Warm Linen', paper: '#fffaf0', ink: '#28312e', accent: '#425a4b', rule: '#a79c88' },
    slate: { name: 'Slate Dusk', paper: '#dce1e3', ink: '#172a31', accent: '#294956', rule: '#71858a' },
    sage: { name: 'Forest Sage', paper: '#f0f3e9', ink: '#22352c', accent: '#34583e', rule: '#879b85' }
  });
  // A deliberately conservative local pause. It does not diagnose or transmit text.
  const SENSITIVE = /\b(?:suicid(?:e|al)|self[\s-]?harm|kill\s+(?:myself|yourself|himself|herself|themselves)|end\s+my\s+life|want\s+to\s+die|overdos(?:e|ed|ing)|heart\s+attack|stroke|can(?:not|'t)\s+breathe|medical\s+emergency|emergency\s+room|mental\s+health\s+crisis|crisis\s+hotline)\b/i;
  function clean(value, max) { return String(value == null ? '' : value).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max); }
  function hasSafetyConcern(parts) { return parts.some(part => SENSITIVE.test(String(part || ''))); }
  function createModel(raw) {
    const preset = MOMENTS.find(item => item.id === raw.preset);
    if (!preset || !THEMES[raw.theme]) throw new Error('Choose a listed moment and theme.');
    const moment = clean(raw.moment, 48);
    const imperfect = clean(raw.imperfect, 50);
    const step = clean(raw.step, 50);
    if (hasSafetyConcern([moment, imperfect, step])) return { paused: true };
    if (!moment || !imperfect || !step) throw new Error('Please fill in all three short lines.');
    return { preset: preset.id, presetLabel: preset.label, theme: raw.theme, moment, imperfect, step };
  }
  function shareContent(model) {
    const preset = MOMENTS.find(item => item.id === model.preset);
    if (!preset) throw new Error('Unknown moment.');
    // Strict allowlist: never read moment, imperfect, or step.
    return { title: preset.label, line1: 'I can arrive as I am.', line2: 'One small step counts.', footer: 'Make your own private card · Future You, Plainly' };
  }
  function drawPaper(ctx, width, height, theme) {
    ctx.fillStyle = theme.paper; ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = theme.rule; ctx.lineWidth = 2;
    ctx.strokeRect(44, 44, width - 88, height - 88);
    ctx.beginPath(); ctx.moveTo(92, height - 168); ctx.lineTo(width - 92, height - 168); ctx.stroke();
  }
  function text(ctx, value, x, y, font, color) { ctx.font = font; ctx.fillStyle = color; ctx.fillText(value, x, y); }
  function wrapped(ctx, value, maxWidth) {
    const result = []; let line = '';
    for (const word of String(value).trim().split(/\s+/)) {
      const candidate = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(candidate).width > maxWidth) {
        result.push(line); line = word;
      } else line = candidate;
      // Only an unbroken token wider than the canvas may need character splitting.
      if (ctx.measureText(line).width > maxWidth) {
        let part = '';
        for (const char of line) {
          if (part && ctx.measureText(part + char).width > maxWidth) {
            result.push(part); part = char;
          } else part += char;
        }
        line = part;
      }
    }
    if (line) result.push(line);
    return result;
  }
  function fittedLines(ctx, value, x, y, maxWidth, maxLines, maxSize, minSize, color) {
    let rows = [], size = maxSize;
    for (; size >= minSize; size--) { ctx.font = `normal ${size}px Georgia`; rows = wrapped(ctx, value, maxWidth); if (rows.length <= maxLines) break; }
    ctx.fillStyle = color;
    const lineHeight = Math.round(size * 1.18);
    rows.forEach((row, i) => ctx.fillText(row, x, y + i * lineHeight));
    return y + rows.length * lineHeight;
  }
  function makeCanvas(width, height) { const canvas = root.document.createElement('canvas'); canvas.width = width; canvas.height = height; return canvas; }
  function renderWallpaper(model) {
    const canvas = makeCanvas(1080, 1920), c = canvas.getContext('2d'), t = THEMES[model.theme];
    drawPaper(c, 1080, 1920, t);
    // The upper 490 pixels stay free of copy for common lockscreen clocks/widgets.
    text(c, 'F / Y     FUTURE YOU, PLAINLY', 94, 550, 'bold 25px Arial', t.accent);
    c.strokeStyle = t.rule; c.beginPath(); c.moveTo(94, 584); c.lineTo(986, 584); c.stroke();
    text(c, 'A PERMISSION SLIP FOR', 94, 650, 'bold 24px Arial', t.accent);
    let y = fittedLines(c, model.moment, 94, 745, 875, 3, 72, 43, t.ink);
    y = Math.max(y + 55, 945);
    text(c, 'Dear future me,', 94, y, 'italic 39px Georgia', t.ink); y += 86;
    y = fittedLines(c, 'You have permission to arrive as you are.', 94, y, 875, 2, 45, 37, t.ink) + 26;
    y = fittedLines(c, 'You do not have to be perfect at ' + model.imperfect + '.', 94, y, 875, 3, 45, 34, t.ink) + 50;
    text(c, '01 / BEFORE', 94, y, 'bold 24px Arial', t.accent); y += 53;
    text(c, 'Take one breath. Make room for the moment.', 94, y, 'normal 37px Georgia', t.ink); y += 89;
    text(c, '02 / NEXT', 94, y, 'bold 24px Arial', t.accent); y += 57;
    fittedLines(c, model.step, 94, y, 875, 2, 39, 29, t.ink);
    text(c, 'One small step counts.', 94, 1805, 'italic 41px Georgia', t.ink);
    return canvas;
  }
  function renderShare(model) {
    const canvas = makeCanvas(1080, 1350), c = canvas.getContext('2d'), t = THEMES[model.theme], s = shareContent(model);
    drawPaper(c, 1080, 1350, t);
    text(c, 'F / Y     FUTURE YOU, PLAINLY', 94, 160, 'bold 25px Arial', t.accent);
    c.strokeStyle = t.rule; c.beginPath(); c.moveTo(94, 194); c.lineTo(986, 194); c.stroke();
    text(c, 'A SMALL CARD FOR', 94, 290, 'bold 24px Arial', t.accent);
    fittedLines(c, s.title, 94, 390, 870, 3, 71, 50, t.ink);
    text(c, 'Dear future me,', 94, 690, 'italic 42px Georgia', t.ink);
    text(c, s.line1, 94, 780, 'normal 44px Georgia', t.ink);
    c.fillStyle = t.accent; c.fillRect(94, 837, 765, 35); c.fillRect(94, 904, 584, 35);
    text(c, 'PRIVATE WORDS HIDDEN', 94, 990, 'bold 23px Arial', t.accent);
    text(c, s.line2, 94, 1110, 'italic 42px Georgia', t.ink);
    text(c, s.footer.toUpperCase(), 94, 1242, 'bold 20px Arial', t.accent);
    return canvas;
  }
  function setText(id, value) { root.document.getElementById(id).textContent = value; }
  function download(canvas, filename) {
    const a = root.document.createElement('a'); a.href = canvas.toDataURL('image/png'); a.download = filename;
    root.document.body.appendChild(a); a.click(); a.remove();
  }
  function init() {
    const d = root.document, form = d.getElementById('card-form'); if (!form) return;
    const preset = d.getElementById('preset');
    for (const item of MOMENTS) { const option = d.createElement('option'); option.value = item.id; option.textContent = item.label; preset.appendChild(option); }
    const moment = d.getElementById('moment'); moment.value = MOMENTS[0].prompt;
    preset.addEventListener('change', () => { moment.value = MOMENTS.find(item => item.id === preset.value).prompt; });
    let current = null;
    const example = d.getElementById('preview');
    setText('preview-title', moment.value); setText('preview-imperfect', d.getElementById('imperfect').placeholder.toLowerCase()); setText('preview-step', d.getElementById('step').placeholder.toLowerCase());
    example.hidden = false; example.classList.add('is-example'); setText('status', 'An example card. Write your three lines to make yours');
    form.addEventListener('submit', event => {
      event.preventDefault();
      const raw = { preset: preset.value, moment: moment.value, imperfect: d.getElementById('imperfect').value, step: d.getElementById('step').value, theme: form.elements.theme.value };
      let model;
      try { model = createModel(raw); } catch (error) { setText('status', error.message); d.getElementById('preview').hidden = true; d.getElementById('actions').hidden = true; current = null; return; }
      if (model.paused) { current = null; d.getElementById('preview').hidden = true; d.getElementById('actions').hidden = true; d.getElementById('support').hidden = false; setText('status', 'Card paused.'); return; }
      d.getElementById('support').hidden = true; current = model; d.body.dataset.theme = model.theme;
      setText('preview-title', model.moment); setText('preview-imperfect', model.imperfect); setText('preview-step', model.step);
      d.getElementById('preview').hidden = false; example.classList.remove('is-example'); d.getElementById('actions').hidden = false; setText('status', 'Your card is ready');
    });
    d.getElementById('wallpaper').addEventListener('click', () => { if (current) download(renderWallpaper(current), 'future-you-phone-wallpaper.png'); });
    d.getElementById('share').addEventListener('click', () => { if (current) download(renderShare(current), 'future-you-redacted-share.png'); });
    d.getElementById('print').addEventListener('click', () => { if (current) root.print(); });
  }
  const api = { MOMENTS, THEMES, clean, hasSafetyConcern, createModel, shareContent, renderWallpaper, renderShare };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root.document) { if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', init); else init(); }
})(typeof window !== 'undefined' ? window : globalThis);
