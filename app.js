'use strict';

const el = id => document.getElementById(id);
const LANG_KEY = 'snap-polish.language';
const PREFS_KEY = 'snap-polish.prefs';
const PREFS_SCHEMA_VERSION = 1;
const PUBLIC_URL = 'https://peterkuo.github.io/snap-polish/';

const GRADIENTS = [
  { id: 'aura', stops: ['#4F46E5', '#EC4899', '#F59E0B'], angle: 135 },
  { id: 'indigo', stops: ['#0F172A', '#312E81', '#4F46E5'], angle: 135 },
  { id: 'sunset', stops: ['#F97316', '#EC4899', '#8B5CF6'], angle: 135 },
  { id: 'mint', stops: ['#059669', '#06B6D4', '#3B82F6'], angle: 135 },
  { id: 'rose', stops: ['#E11D48', '#FB7185', '#FBBF24'], angle: 135 },
  { id: 'carbon', stops: ['#1E293B', '#334155', '#0F172A'], angle: 135 },
  { id: 'white', stops: ['#F8FAFC', '#E2E8F0'], angle: 180 },
  { id: 'transparent', stops: null, angle: 0 }
];

const DEFAULT_PREFS = {
  gradientId: 'aura',
  strength: 14,
  padding: 56,
  radius: 14,
  shadow: 65,
  macosFrame: true,
  windowTitle: 'console.acme-cloud.io — Production'
};

function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return { ...DEFAULT_PREFS };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return { ...DEFAULT_PREFS };
    // Schema migration hook: preserve known fields safely across versions.
    const schemaVer = Number.isInteger(parsed.schemaVersion) ? parsed.schemaVersion : 0;
    const p = schemaVer <= PREFS_SCHEMA_VERSION ? parsed : { ...DEFAULT_PREFS };
    const validGrad = GRADIENTS.some(g => g.id === p.gradientId) ? p.gradientId : DEFAULT_PREFS.gradientId;
    const clamp = (v, min, max, fallback) => Number.isFinite(Number(v)) ? Math.max(min, Math.min(max, Math.round(Number(v)))) : fallback;
    return {
      gradientId: validGrad,
      strength: clamp(p.strength, 6, 28, DEFAULT_PREFS.strength),
      padding: clamp(p.padding, 0, 110, DEFAULT_PREFS.padding),
      radius: clamp(p.radius, 0, 32, DEFAULT_PREFS.radius),
      shadow: clamp(p.shadow, 0, 100, DEFAULT_PREFS.shadow),
      macosFrame: typeof p.macosFrame === 'boolean' ? p.macosFrame : DEFAULT_PREFS.macosFrame,
      windowTitle: typeof p.windowTitle === 'string' ? p.windowTitle.slice(0, 80) : DEFAULT_PREFS.windowTitle
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

function savePrefs() {
  try {
    const payload = {
      schemaVersion: PREFS_SCHEMA_VERSION,
      gradientId: state.gradientId,
      strength: state.strength,
      padding: state.padding,
      radius: state.radius,
      shadow: state.shadow,
      macosFrame: state.macosFrame,
      windowTitle: state.windowTitle
    };
    localStorage.setItem(PREFS_KEY, JSON.stringify(payload));
  } catch {}
}

// Language setup following webapp-kit priority rules.
const language = el('language');
const dialog = document.querySelector('dialog');
let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(LANG_KEY)); } catch {}
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLangCode() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function getUi() {
  const code = currentLangCode();
  return uiMessages[code] || uiMessages.en;
}

// Render version + Beta + R042 plain-text attribution (non-interactive, selectable).
const versionEl = el('version');
versionEl.replaceChildren();
const verNum = document.createElement('span');
verNum.className = 'ver-num';
verNum.textContent = RELEASE;
const verBeta = document.createElement('span');
verBeta.className = 'ver-beta';
verBeta.textContent = '';
const verBy = document.createElement('span');
verBy.className = 'ver-by';
verBy.textContent = ' by TaiOne';
versionEl.append(verNum, verBeta, verBy);

const prefs = loadPrefs();
const MAX_HISTORY = 60;
const state = {
  tool: 'mosaic',
  gradientId: prefs.gradientId,
  strength: prefs.strength,
  padding: prefs.padding,
  radius: prefs.radius,
  shadow: prefs.shadow,
  macosFrame: prefs.macosFrame,
  windowTitle: prefs.windowTitle,
  ops: [],
  undoStack: [],
  redoStack: [],
  hasCustomImage: false,
  isDrawing: false,
  dragStart: null,
  dragCurrent: null,
  layout: { imgX: 0, imgY: 0, imgW: 0, imgH: 0, titleBarH: 38 }
};

function cloneOps(list) {
  return list.map(op => ({ ...op }));
}

function pushUndoSnapshot() {
  state.undoStack.push(cloneOps(state.ops));
  if (state.undoStack.length > MAX_HISTORY) state.undoStack.shift();
  state.redoStack = [];
}

function canSafelyReload() {
  return state.ops.length === 0 && !state.hasCustomImage;
}

// DOM references
const mainCanvas = el('mainCanvas');
const mainCtx = mainCanvas.getContext('2d');
const stageArea = el('stageArea');
const gradientGrid = el('gradientGrid');
const bgNameLabel = el('bgNameLabel');
const rangeStrength = el('rangeStrength');
const rangePadding = el('rangePadding');
const rangeRadius = el('rangeRadius');
const rangeShadow = el('rangeShadow');
const valStrength = el('valStrength');
const valPadding = el('valPadding');
const valRadius = el('valRadius');
const valShadow = el('valShadow');
const toggleMacos = el('toggleMacos');
const switchMacos = el('switchMacos');
const windowTitleInput = el('windowTitleInput');
const btnUndo = el('btnUndo');
const btnRedo = el('btnRedo');
const btnClearOps = el('btnClearOps');
const btnUpload = el('btnUpload');
const fileInput = el('fileInput');
const btnCopy = el('btnCopy');
const btnShare = el('btnShare');
const btnShareLink = el('btnShareLink');
const btnDownload = el('btnDownload');
const btnResetDemo = el('btnResetDemo');
const toolHintText = el('toolHintText');
const strengthSection = el('strengthSection');
const presetPolished = el('presetPolished');
const presetRaw = el('presetRaw');
const toastContainer = el('toastContainer');
const helpContent = el('helpContent');

// Offscreen source & working canvases (workCanvas cached until redaction ops change)
const sourceCanvas = document.createElement('canvas');
const sourceCtx = sourceCanvas.getContext('2d');
const workCanvas = document.createElement('canvas');
const workCtx = workCanvas.getContext('2d');
let redactedDirty = true;

let lastPolishedPrefs = {
  padding: state.padding || DEFAULT_PREFS.padding,
  radius: state.radius || DEFAULT_PREFS.radius,
  shadow: state.shadow || DEFAULT_PREFS.shadow,
  macosFrame: state.macosFrame
};

function canShareImageFile() {
  try {
    if (typeof navigator === 'undefined' || typeof navigator.canShare !== 'function' || typeof File === 'undefined') {
      return false;
    }
    const probe = new File([new Uint8Array([137, 80, 78, 71])], 'probe.png', { type: 'image/png' });
    return navigator.canShare({ files: [probe] });
  } catch {
    return false;
  }
}

btnShare.hidden = !canShareImageFile();

let toastFadeTimer = null;
let toastHideTimer = null;
function showToast(msg, action = null) {
  if (toastFadeTimer) clearTimeout(toastFadeTimer);
  if (toastHideTimer) clearTimeout(toastHideTimer);
  toastContainer.replaceChildren();
  const node = document.createElement('div');
  node.className = 'toast';
  const span = document.createElement('span');
  span.textContent = msg;
  node.appendChild(span);
  if (action && action.label && typeof action.onClick === 'function') {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'toast-action-btn';
    btn.textContent = action.label;
    btn.addEventListener('click', () => {
      action.onClick();
      if (toastFadeTimer) clearTimeout(toastFadeTimer);
      if (toastHideTimer) clearTimeout(toastHideTimer);
      node.remove();
      try { if (toastContainer.hidePopover) toastContainer.hidePopover(); } catch {}
    });
    node.appendChild(btn);
  }
  toastContainer.appendChild(node);
  try { if (toastContainer.showPopover) toastContainer.showPopover(); } catch {}
  const duration = action ? 3600 : 1800;
  toastFadeTimer = setTimeout(() => {
    node.style.opacity = '0';
    node.style.transform = 'translateY(-6px)';
    toastHideTimer = setTimeout(() => {
      node.remove();
      try { if (toastContainer.hidePopover) toastContainer.hidePopover(); } catch {}
    }, 220);
  }, duration);
}

function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

// Re-number step badges sequentially after undo/ops edits.
function renumberSteps() {
  let n = 1;
  for (const op of state.ops) {
    if (op.type === 'step') op.stepNum = n++;
  }
}

// Built-in SaaS confidential demo screenshot (100% Canvas-rendered, zero external images).
function buildDemoScreenshot() {
  const W = 960;
  const H = 590;
  sourceCanvas.width = W;
  sourceCanvas.height = H;
  const ctx = sourceCtx;

  ctx.fillStyle = '#0D1117';
  ctx.fillRect(0, 0, W, H);

  // Left sidebar
  ctx.fillStyle = '#111622';
  ctx.fillRect(0, 0, 196, H);
  ctx.strokeStyle = 'rgba(255,255,255,0.07)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(196.5, 0);
  ctx.lineTo(196.5, H);
  ctx.stroke();

  const logoGrad = ctx.createLinearGradient(20, 22, 46, 48);
  logoGrad.addColorStop(0, '#6366F1');
  logoGrad.addColorStop(1, '#06B6D4');
  roundRectPath(ctx, 20, 22, 26, 26, 7);
  ctx.fillStyle = logoGrad;
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText('A', 28, 40);
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText('Acme Cloud', 56, 40);

  const navItems = [
    { label: 'Overview', active: true },
    { label: 'API Keys & Secrets', active: false },
    { label: 'Revenue Analytics', active: false },
    { label: 'Billing & Cards', active: false },
    { label: 'Team Members', active: false }
  ];
  navItems.forEach((item, i) => {
    const y = 76 + i * 38;
    if (item.active) {
      roundRectPath(ctx, 12, y, 172, 32, 8);
      ctx.fillStyle = 'rgba(99, 102, 241, 0.16)';
      ctx.fill();
      ctx.fillStyle = '#A5B4FC';
      ctx.font = '600 12.5px system-ui, sans-serif';
    } else {
      ctx.fillStyle = '#94A3B8';
      ctx.font = '500 12.5px system-ui, sans-serif';
    }
    ctx.fillText(item.label, 28, y + 20);
  });

  // Bottom user card
  roundRectPath(ctx, 14, H - 72, 168, 56, 10);
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.07)';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(34, H - 44, 13, 0, Math.PI * 2);
  ctx.fillStyle = '#4F46E5';
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.fillText('AC', 26, H - 40);
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '600 11.5px system-ui, sans-serif';
  ctx.fillText('Alex Chen (Admin)', 54, H - 48);
  ctx.fillStyle = '#F43F5E';
  ctx.font = '500 10.5px ui-monospace, monospace';
  ctx.fillText('alex@acme-corp.io', 54, H - 32);

  // Header
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillText('Production Revenue & API Overview', 224, 44);
  ctx.fillStyle = '#64748B';
  ctx.font = '500 12px ui-monospace, monospace';
  ctx.fillText('Workspace ID: org_948201_prod  ·  Region: ap-northeast-1', 224, 65);

  roundRectPath(ctx, W - 112, 26, 86, 26, 999);
  ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.35)';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(W - 95, 39, 4, 0, Math.PI * 2);
  ctx.fillStyle = '#10B981';
  ctx.fill();
  ctx.fillStyle = '#34D399';
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.fillText('LIVE MODE', W - 85, 43);

  // KPI cards
  const kpis = [
    { title: 'Monthly Recurring Revenue', value: '$148,920.50', delta: '+24.8%', color: '#10B981' },
    { title: 'Active Paid Teams', value: '3,842', delta: '+11.2%', color: '#6366F1' },
    { title: 'API Requests (30d)', value: '12.48M', delta: '99.98% OK', color: '#06B6D4' }
  ];
  kpis.forEach((k, idx) => {
    const x = 224 + idx * 242;
    const y = 86;
    roundRectPath(ctx, x, y, 228, 92, 12);
    ctx.fillStyle = '#151B28';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.07)';
    ctx.stroke();
    ctx.fillStyle = '#94A3B8';
    ctx.font = '500 11.5px system-ui, sans-serif';
    ctx.fillText(k.title, x + 16, y + 26);
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '700 23px system-ui, sans-serif';
    ctx.fillText(k.value, x + 16, y + 60);
    ctx.fillStyle = k.color;
    ctx.font = '600 11.5px ui-monospace, monospace';
    ctx.fillText(k.delta, x + 16, y + 80);
  });

  // Chart panel
  const cx = 224, cy = 198, cw = 368, ch = 368;
  roundRectPath(ctx, cx, cy, cw, ch, 14);
  ctx.fillStyle = '#151B28';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.07)';
  ctx.stroke();
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.fillText('MRR Growth (Q1–Q4)', cx + 18, cy + 30);
  ctx.fillStyle = '#64748B';
  ctx.font = '500 11.5px system-ui, sans-serif';
  ctx.fillText('Net revenue after payment fees', cx + 18, cy + 48);

  for (let g = 0; g < 4; g++) {
    const gy = cy + 95 + g * 60;
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.beginPath();
    ctx.moveTo(cx + 18, gy);
    ctx.lineTo(cx + cw - 18, gy);
    ctx.stroke();
  }

  const pts = [
    [cx + 26, cy + 290],
    [cx + 80, cy + 258],
    [cx + 134, cy + 268],
    [cx + 188, cy + 210],
    [cx + 242, cy + 185],
    [cx + 296, cy + 132],
    [cx + 344, cy + 104]
  ];
  const areaGrad = ctx.createLinearGradient(0, cy + 90, 0, cy + 320);
  areaGrad.addColorStop(0, 'rgba(99, 102, 241, 0.36)');
  areaGrad.addColorStop(1, 'rgba(99, 102, 241, 0.0)');
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.lineTo(pts[pts.length - 1][0], cy + 315);
  ctx.lineTo(pts[0][0], cy + 315);
  ctx.closePath();
  ctx.fillStyle = areaGrad;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.strokeStyle = '#818CF8';
  ctx.lineWidth = 3;
  ctx.stroke();

  pts.forEach(([px, py]) => {
    ctx.beginPath();
    ctx.arc(px, py, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#0D1117';
    ctx.fill();
    ctx.strokeStyle = '#A5B4FC';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  });

  const months = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  ctx.fillStyle = '#64748B';
  ctx.font = '500 11px ui-monospace, monospace';
  months.forEach((m, i) => ctx.fillText(m, pts[i][0] - 10, cy + 342));

  // Confidential secrets panel (demo placeholder data only)
  const rx = 608, ry = 198, rw = 328, rh = 368;
  roundRectPath(ctx, rx, ry, rw, rh, 14);
  ctx.fillStyle = '#151B28';
  ctx.fill();
  ctx.strokeStyle = 'rgba(244, 63, 94, 0.28)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.fillText('Production Secrets & Billing', rx + 18, ry + 30);

  roundRectPath(ctx, rx + rw - 92, ry + 14, 76, 22, 6);
  ctx.fillStyle = 'rgba(244, 63, 94, 0.16)';
  ctx.fill();
  ctx.fillStyle = '#FB7185';
  ctx.font = '700 10px ui-monospace, monospace';
  ctx.fillText('SENSITIVE', rx + rw - 82, ry + 29);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 11px system-ui, sans-serif';
  ctx.fillText('LIVE SECRET API KEY (DEMO)', rx + 18, ry + 66);
  roundRectPath(ctx, rx + 18, ry + 76, rw - 36, 40, 8);
  ctx.fillStyle = '#0B0F19';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.stroke();
  ctx.fillStyle = '#FDE047';
  ctx.font = '600 12.5px ui-monospace, monospace';
  ctx.fillText('sk-demo-9482a7f3c8e1b09d4421', rx + 28, ry + 100);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 11px system-ui, sans-serif';
  ctx.fillText('WEBHOOK SIGNING SECRET (DEMO)', rx + 18, ry + 142);
  roundRectPath(ctx, rx + 18, ry + 152, rw - 36, 40, 8);
  ctx.fillStyle = '#0B0F19';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.stroke();
  ctx.fillStyle = '#38BDF8';
  ctx.font = '600 12.5px ui-monospace, monospace';
  ctx.fillText('whsec_demo_8f91c204e7b5a11d', rx + 28, ry + 176);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 11px system-ui, sans-serif';
  ctx.fillText('BILLING CONTACT & CARD (DEMO)', rx + 18, ry + 218);
  roundRectPath(ctx, rx + 18, ry + 228, rw - 36, 74, 10);
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.07)';
  ctx.stroke();
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '600 12.5px ui-monospace, monospace';
  ctx.fillText('alex.chen@acme-corp.example', rx + 28, ry + 254);
  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 12px ui-monospace, monospace';
  ctx.fillText('VISA  4242 •••• •••• 4242  (09/28)', rx + 28, ry + 282);

  ctx.fillStyle = 'rgba(165, 180, 252, 0.78)';
  ctx.font = '500 11.5px system-ui, sans-serif';
  ctx.fillText('Tip: Drag over the yellow API key to redact →', rx + 18, ry + 340);
  redactedDirty = true;
}

// Irreversible pixel-level mosaic overwrite (no CSS filter or reversible overlay).
function applyPixelMosaic(ctx, x, y, w, h, blockSize) {
  const rx = Math.max(0, Math.floor(x));
  const ry = Math.max(0, Math.floor(y));
  const rw = Math.min(ctx.canvas.width - rx, Math.ceil(w));
  const rh = Math.min(ctx.canvas.height - ry, Math.ceil(h));
  if (rw <= 1 || rh <= 1) return;

  const imgData = ctx.getImageData(rx, ry, rw, rh);
  const data = imgData.data;
  const bs = Math.max(4, Math.round(blockSize));

  for (let by = 0; by < rh; by += bs) {
    for (let bx = 0; bx < rw; bx += bs) {
      let r = 0, g = 0, b = 0, a = 0, count = 0;
      const maxY = Math.min(by + bs, rh);
      const maxX = Math.min(bx + bs, rw);

      for (let py = by; py < maxY; py++) {
        for (let px = bx; px < maxX; px++) {
          const idx = (py * rw + px) * 4;
          r += data[idx];
          g += data[idx + 1];
          b += data[idx + 2];
          a += data[idx + 3];
          count++;
        }
      }

      const avgR = Math.round(r / count);
      const avgG = Math.round(g / count);
      const avgB = Math.round(b / count);
      const avgA = Math.round(a / count);

      for (let py = by; py < maxY; py++) {
        for (let px = bx; px < maxX; px++) {
          const idx = (py * rw + px) * 4;
          data[idx] = avgR;
          data[idx + 1] = avgG;
          data[idx + 2] = avgB;
          data[idx + 3] = avgA;
        }
      }
    }
  }
  ctx.putImageData(imgData, rx, ry);
}

// Irreversible multi-pass downsample blur (works identically in Safari, Chrome, Firefox).
function applyPixelBlur(ctx, x, y, w, h, strength) {
  const rx = Math.max(0, Math.floor(x));
  const ry = Math.max(0, Math.floor(y));
  const rw = Math.min(ctx.canvas.width - rx, Math.ceil(w));
  const rh = Math.min(ctx.canvas.height - ry, Math.ceil(h));
  if (rw <= 2 || rh <= 2) return;

  const scale = Math.max(4, Math.round(strength * 0.78));
  const smallW = Math.max(2, Math.round(rw / scale));
  const smallH = Math.max(2, Math.round(rh / scale));

  const tmp = document.createElement('canvas');
  tmp.width = smallW;
  tmp.height = smallH;
  const tctx = tmp.getContext('2d');
  tctx.imageSmoothingEnabled = true;
  tctx.drawImage(ctx.canvas, rx, ry, rw, rh, 0, 0, smallW, smallH);

  const tmp2 = document.createElement('canvas');
  tmp2.width = Math.max(2, Math.round(smallW * 0.75));
  tmp2.height = Math.max(2, Math.round(smallH * 0.75));
  const tctx2 = tmp2.getContext('2d');
  tctx2.imageSmoothingEnabled = true;
  tctx2.drawImage(tmp, 0, 0, smallW, smallH, 0, 0, tmp2.width, tmp2.height);

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(tmp2, 0, 0, tmp2.width, tmp2.height, rx, ry, rw, rh);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.fillRect(rx, ry, rw, rh);
  ctx.restore();
}

// Irreversible solid pure-black overwrite (leaks zero text shape, length, or color).
function applyPixelSolid(ctx, x, y, w, h) {
  const rx = Math.max(0, Math.floor(x));
  const ry = Math.max(0, Math.floor(y));
  const rw = Math.min(ctx.canvas.width - rx, Math.ceil(w));
  const rh = Math.min(ctx.canvas.height - ry, Math.ceil(h));
  if (rw <= 0 || rh <= 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#000000';
  ctx.fillRect(rx, ry, rw, rh);
  ctx.restore();
}

// High-contrast spotlight arrow callout (coordinates normalized to source image).
function drawArrow(ctx, x1, y1, x2, y2, isPreview = false) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 4) return;
  const angle = Math.atan2(dy, dx);
  const headLen = Math.min(26, Math.max(15, len * 0.28));
  const headAngle = Math.PI / 6.2;
  const tipX = x2;
  const tipY = y2;
  const leftX = tipX - headLen * Math.cos(angle - headAngle);
  const leftY = tipY - headLen * Math.sin(angle - headAngle);
  const rightX = tipX - headLen * Math.cos(angle + headAngle);
  const rightY = tipY - headLen * Math.sin(angle + headAngle);
  const shaftEndX = tipX - (headLen * 0.65) * Math.cos(angle);
  const shaftEndY = tipY - (headLen * 0.65) * Math.sin(angle);

  ctx.save();
  if (isPreview) {
    ctx.globalAlpha = 0.85;
  } else {
    ctx.shadowColor = 'rgba(244, 63, 94, 0.52)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 2;
  }
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 7.5;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(shaftEndX, shaftEndY);
  ctx.stroke();

  ctx.strokeStyle = '#F43F5E';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(shaftEndX, shaftEndY);
  ctx.stroke();

  ctx.fillStyle = '#F43F5E';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  ctx.lineTo(leftX, leftY);
  ctx.lineTo(rightX, rightY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// Rebuild cached redacted working canvas only when source or redaction ops change.
function rebuildRedactedLayer() {
  const imgW = sourceCanvas.width;
  const imgH = sourceCanvas.height;
  if (workCanvas.width !== imgW || workCanvas.height !== imgH) {
    workCanvas.width = imgW;
    workCanvas.height = imgH;
  } else {
    workCtx.clearRect(0, 0, imgW, imgH);
  }
  workCtx.drawImage(sourceCanvas, 0, 0);

  for (const op of state.ops) {
    if (op.type === 'mosaic') applyPixelMosaic(workCtx, op.x, op.y, op.w, op.h, op.strength);
    else if (op.type === 'blur') applyPixelBlur(workCtx, op.x, op.y, op.w, op.h, op.strength);
    else if (op.type === 'solid') applyPixelSolid(workCtx, op.x, op.y, op.w, op.h);
  }
  redactedDirty = false;
}

function render(options = { forExport: false }) {
  const imgW = sourceCanvas.width;
  const imgH = sourceCanvas.height;
  const pad = state.padding;
  const titleH = state.macosFrame ? 38 : 0;
  const cardW = imgW;
  const cardH = imgH + titleH;
  const totalW = cardW + pad * 2;
  const totalH = cardH + pad * 2;

  if (!options.forExport) {
    state.layout = { imgX: pad, imgY: pad + titleH, imgW, imgH, titleBarH: titleH };
  }

  const targetCanvas = options.forExport ? document.createElement('canvas') : mainCanvas;
  targetCanvas.width = totalW;
  targetCanvas.height = totalH;
  const ctx = targetCanvas.getContext('2d');

  // 1. Background
  const gradObj = GRADIENTS.find(g => g.id === state.gradientId) || GRADIENTS[0];
  if (gradObj.stops) {
    const rad = (gradObj.angle * Math.PI) / 180;
    const x1 = totalW / 2 - (Math.cos(rad) * totalW) / 2;
    const y1 = totalH / 2 - (Math.sin(rad) * totalH) / 2;
    const x2 = totalW / 2 + (Math.cos(rad) * totalW) / 2;
    const y2 = totalH / 2 + (Math.sin(rad) * totalH) / 2;
    const g = ctx.createLinearGradient(x1, y1, x2, y2);
    gradObj.stops.forEach((c, i) => g.addColorStop(i / (gradObj.stops.length - 1), c));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, totalW, totalH);
  } else if (!options.forExport) {
    const sq = 16;
    for (let y = 0; y < totalH; y += sq) {
      for (let x = 0; x < totalW; x += sq) {
        ctx.fillStyle = ((x / sq + y / sq) % 2 === 0) ? '#1B202E' : '#252C3D';
        ctx.fillRect(x, y, sq, sq);
      }
    }
  }

  // 2. Redacted working copy (cached true pixel overwrite)
  if (redactedDirty) rebuildRedactedLayer();

  // 3. Card shadow
  const cardX = pad;
  const cardY = pad;
  const radius = state.radius;

  if (state.shadow > 0) {
    ctx.save();
    const alpha = (state.shadow / 100) * 0.62;
    ctx.shadowColor = `rgba(0, 0, 0, ${alpha.toFixed(2)})`;
    ctx.shadowBlur = 18 + (state.shadow / 100) * 52;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 10 + (state.shadow / 100) * 26;
    roundRectPath(ctx, cardX, cardY, cardW, cardH, radius);
    ctx.fillStyle = '#0D1117';
    ctx.fill();
    ctx.restore();
  }

  // 4. Clipped window frame + redacted image
  ctx.save();
  roundRectPath(ctx, cardX, cardY, cardW, cardH, radius);
  ctx.clip();

  if (state.macosFrame) {
    const tbGrad = ctx.createLinearGradient(0, cardY, 0, cardY + titleH);
    tbGrad.addColorStop(0, '#222837');
    tbGrad.addColorStop(1, '#181D29');
    ctx.fillStyle = tbGrad;
    ctx.fillRect(cardX, cardY, cardW, titleH);

    const dotY = cardY + titleH / 2;
    ['#FF5F56', '#FFBD2E', '#27C93F'].forEach((col, i) => {
      ctx.beginPath();
      ctx.arc(cardX + 20 + i * 20, dotY, 6, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    });

    const pillW = Math.min(380, cardW - 160);
    if (pillW > 80 && state.windowTitle.trim()) {
      const pillX = cardX + (cardW - pillW) / 2;
      roundRectPath(ctx, pillX, cardY + 7, pillW, 24, 7);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.fill();
      ctx.fillStyle = '#94A3B8';
      ctx.font = '500 12px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(state.windowTitle.slice(0, 48), cardX + cardW / 2, dotY + 0.5);
      ctx.textAlign = 'start';
      ctx.textBaseline = 'alphabetic';
    }

    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(cardX, cardY + titleH - 1, cardW, 1);
  }

  ctx.drawImage(workCanvas, cardX, cardY + titleH);
  ctx.restore();

  // Glass border
  ctx.save();
  roundRectPath(ctx, cardX + 0.5, cardY + 0.5, cardW - 1, cardH - 1, radius);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  // 5. Spotlight callouts (normalized to image coordinates)
  ctx.save();
  ctx.translate(pad, pad + titleH);
  for (const op of state.ops) {
    if (op.type === 'box') {
      ctx.save();
      ctx.shadowColor = 'rgba(244, 63, 94, 0.55)';
      ctx.shadowBlur = 12;
      ctx.strokeStyle = '#F43F5E';
      ctx.lineWidth = 3.5;
      roundRectPath(ctx, op.x, op.y, op.w, op.h, 6);
      ctx.stroke();
      ctx.restore();
    } else if (op.type === 'arrow') {
      drawArrow(ctx, op.x1, op.y1, op.x2, op.y2, false);
    } else if (op.type === 'step') {
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 3;
      const r = 17;
      ctx.beginPath();
      ctx.arc(op.x, op.y, r, 0, Math.PI * 2);
      const bg = ctx.createLinearGradient(op.x - r, op.y - r, op.x + r, op.y + r);
      bg.addColorStop(0, '#F43F5E');
      bg.addColorStop(1, '#E11D48');
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 15px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(op.stepNum), op.x, op.y + 1);
      ctx.restore();
    }
  }

  // 6. Live drag preview
  if (!options.forExport && state.isDrawing && state.dragStart && state.dragCurrent) {
    ctx.save();
    if (state.tool === 'arrow') {
      drawArrow(ctx, state.dragStart.x, state.dragStart.y, state.dragCurrent.x, state.dragCurrent.y, true);
    } else {
      const x = Math.min(state.dragStart.x, state.dragCurrent.x);
      const y = Math.min(state.dragStart.y, state.dragCurrent.y);
      const w = Math.abs(state.dragCurrent.x - state.dragStart.x);
      const h = Math.abs(state.dragCurrent.y - state.dragStart.y);
      if (state.tool === 'box') {
        ctx.strokeStyle = '#F43F5E';
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 4]);
        roundRectPath(ctx, x, y, w, h, 6);
        ctx.stroke();
      } else if (state.tool === 'solid') {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.88)';
        ctx.strokeStyle = '#F8FAFC';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.fillRect(x, y, w, h);
        ctx.strokeRect(x, y, w, h);
      } else {
        ctx.fillStyle = 'rgba(99, 102, 241, 0.22)';
        ctx.strokeStyle = '#818CF8';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.fillRect(x, y, w, h);
        ctx.strokeRect(x, y, w, h);
      }
    }
    ctx.restore();
  }
  ctx.restore();

  if (!options.forExport) updateHistoryButtons();
  return targetCanvas;
}

function updateHistoryButtons() {
  btnUndo.disabled = state.undoStack.length === 0;
  btnRedo.disabled = state.redoStack.length === 0;
  btnClearOps.disabled = state.ops.length === 0;
}

// Pointer mapping normalized to source image pixels.
function getImageCoords(evt) {
  const rect = mainCanvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return { x: 0, y: 0, inside: false };
  const scaleX = mainCanvas.width / rect.width;
  const scaleY = mainCanvas.height / rect.height;
  const ix = (evt.clientX - rect.left) * scaleX - state.layout.imgX;
  const iy = (evt.clientY - rect.top) * scaleY - state.layout.imgY;
  return {
    x: Math.max(0, Math.min(state.layout.imgW, ix)),
    y: Math.max(0, Math.min(state.layout.imgH, iy)),
    inside: ix >= -8 && iy >= -8 && ix <= state.layout.imgW + 8 && iy <= state.layout.imgH + 8
  };
}

mainCanvas.addEventListener('pointerdown', e => {
  const pt = getImageCoords(e);
  if (!pt.inside) return;

  if (state.tool === 'step') {
    pushUndoSnapshot();
    const nextNum = state.ops.filter(o => o.type === 'step').length + 1;
    state.ops.push({ type: 'step', x: pt.x, y: pt.y, stepNum: nextNum });
    render();
    return;
  }

  try { mainCanvas.setPointerCapture(e.pointerId); } catch {}
  state.isDrawing = true;
  state.dragStart = { x: pt.x, y: pt.y };
  state.dragCurrent = { x: pt.x, y: pt.y };
  render();
});

mainCanvas.addEventListener('pointermove', e => {
  if (!state.isDrawing) return;
  const pt = getImageCoords(e);
  state.dragCurrent = { x: pt.x, y: pt.y };
  render();
});

function finishDrag() {
  if (!state.isDrawing) return;
  const start = state.dragStart;
  const end = state.dragCurrent;
  state.isDrawing = false;
  state.dragStart = null;
  state.dragCurrent = null;
  if (state.tool === 'arrow') {
    if (Math.hypot(end.x - start.x, end.y - start.y) >= 10) {
      pushUndoSnapshot();
      state.ops.push({ type: 'arrow', x1: start.x, y1: start.y, x2: end.x, y2: end.y });
    }
  } else {
    const x = Math.min(start.x, end.x);
    const y = Math.min(start.y, end.y);
    const w = Math.abs(end.x - start.x);
    const h = Math.abs(end.y - start.y);
    if (w >= 6 && h >= 6) {
      pushUndoSnapshot();
      state.ops.push({ type: state.tool, x, y, w, h, strength: state.strength });
      if (state.tool === 'mosaic' || state.tool === 'blur' || state.tool === 'solid') {
        redactedDirty = true;
      }
    }
  }
  render();
}

mainCanvas.addEventListener('pointerup', finishDrag);
mainCanvas.addEventListener('pointercancel', finishDrag);

function loadImageFromBlob(blob) {
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.onload = () => {
    const maxDim = 2400;
    let w = img.naturalWidth;
    let h = img.naturalHeight;
    if (w > maxDim || h > maxDim) {
      const ratio = Math.min(maxDim / w, maxDim / h);
      w = Math.round(w * ratio);
      h = Math.round(h * ratio);
    }
    sourceCanvas.width = w;
    sourceCanvas.height = h;
    sourceCtx.clearRect(0, 0, w, h);
    sourceCtx.drawImage(img, 0, 0, w, h);
    URL.revokeObjectURL(url);
    state.ops = [];
    state.undoStack = [];
    state.redoStack = [];
    state.hasCustomImage = true;
    redactedDirty = true;
    render();
    showToast(getUi().toastLoaded);
  };
  img.onerror = () => {
    URL.revokeObjectURL(url);
    showToast(getUi().toastLoadError);
  };
  img.src = url;
}

window.addEventListener('paste', e => {
  if (document.activeElement === windowTitleInput) return;
  const items = e.clipboardData && e.clipboardData.items;
  if (!items) return;
  for (const item of items) {
    if (item.type.startsWith('image/')) {
      e.preventDefault();
      const file = item.getAsFile();
      if (file) loadImageFromBlob(file);
      return;
    }
  }
});

stageArea.addEventListener('dragover', e => {
  e.preventDefault();
  stageArea.classList.add('drag-over');
});
stageArea.addEventListener('dragleave', e => {
  if (!stageArea.contains(e.relatedTarget)) stageArea.classList.remove('drag-over');
});
stageArea.addEventListener('drop', e => {
  e.preventDefault();
  stageArea.classList.remove('drag-over');
  const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
  if (!file) return;
  if (file.type.startsWith('image/')) loadImageFromBlob(file);
  else showToast(getUi().toastLoadError);
});

btnUpload.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', () => {
  if (fileInput.files && fileInput.files[0]) {
    const file = fileInput.files[0];
    if (file.type.startsWith('image/')) loadImageFromBlob(file);
    else showToast(getUi().toastLoadError);
    fileInput.value = '';
  }
});

function exportFilename() {
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  return `snappolish-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}.png`;
}

function canvasToBlob(canvas) {
  return new Promise(resolve => {
    if (canvas.toBlob) canvas.toBlob(blob => resolve(blob), 'image/png');
    else resolve(null);
  });
}

async function triggerDownload(canvas) {
  const blob = await canvasToBlob(canvas);
  const link = document.createElement('a');
  link.download = exportFilename();
  if (blob) {
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } else {
    link.href = canvas.toDataURL('image/png');
    link.click();
  }
}

btnDownload.addEventListener('click', async () => {
  const exp = render({ forExport: true });
  await triggerDownload(exp);
  showToast(getUi().toastDownloaded);
});

async function copyToClipboard() {
  const exp = render({ forExport: true });
  try {
    if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
      throw new Error('ClipboardItem unsupported');
    }
    const blob = await canvasToBlob(exp);
    if (!blob) throw new Error('toBlob failed');
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    showToast(getUi().toastCopied);
  } catch {
    await triggerDownload(exp);
    showToast(getUi().toastCopyFallback);
  }
}

btnCopy.addEventListener('click', copyToClipboard);

function fallbackCopyText(text) {
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch {}
  area.remove();
  return ok;
}

async function shareToolLink() {
  const shareUrl = PUBLIC_URL;
  try {
    if (navigator.share) {
      await navigator.share({ title: 'SnapPolish + Redact', url: shareUrl });
      return;
    }
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(shareUrl);
      showToast(getUi().toastSharedLink);
      return;
    }
    if (fallbackCopyText(shareUrl)) {
      showToast(getUi().toastSharedLink);
      return;
    }
    showToast(shareUrl);
  } catch (err) {
    if (err && err.name === 'AbortError') return;
    if (fallbackCopyText(shareUrl)) {
      showToast(getUi().toastSharedLink);
      return;
    }
    showToast(getUi().toastShareFailed);
  }
}

async function shareOutputImage() {
  try {
    const exp = render({ forExport: true });
    const blob = await canvasToBlob(exp);
    if (blob && typeof File !== 'undefined' && navigator.canShare) {
      const file = new File([blob], exportFilename(), { type: 'image/png' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({ title: 'SnapPolish + Redact', files: [file] });
        showToast(getUi().toastSharedImg);
        return;
      }
    }
    showToast(getUi().toastShareFailed);
  } catch (err) {
    if (err && err.name === 'AbortError') return;
    showToast(getUi().toastShareFailed);
  }
}

btnShare.addEventListener('click', shareOutputImage);
btnShareLink.addEventListener('click', shareToolLink);

function selectTool(toolName) {
  state.tool = toolName;
  document.querySelectorAll('.tool-btn[data-tool]').forEach(btn => {
    const active = btn.dataset.tool === toolName;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
  strengthSection.hidden = !(toolName === 'mosaic' || toolName === 'blur');
  mainCanvas.style.cursor = toolName === 'step' ? 'pointer' : 'crosshair';
  updateToolHint();
}

function updateToolHint() {
  const ui = getUi();
  const map = {
    mosaic: ui.hintMosaic,
    blur: ui.hintBlur,
    solid: ui.hintSolid,
    box: ui.hintBox,
    arrow: ui.hintArrow,
    step: ui.hintStep
  };
  toolHintText.textContent = map[state.tool];
}

document.querySelectorAll('.tool-btn[data-tool]').forEach(btn => {
  btn.addEventListener('click', () => selectTool(btn.dataset.tool));
});

function performUndo() {
  if (state.undoStack.length === 0) return;
  state.redoStack.push(cloneOps(state.ops));
  state.ops = state.undoStack.pop();
  renumberSteps();
  redactedDirty = true;
  render();
}

function performRedo() {
  if (state.redoStack.length === 0) return;
  state.undoStack.push(cloneOps(state.ops));
  state.ops = state.redoStack.pop();
  renumberSteps();
  redactedDirty = true;
  render();
}

btnUndo.addEventListener('click', performUndo);
btnRedo.addEventListener('click', performRedo);

btnClearOps.addEventListener('click', () => {
  if (state.ops.length > 0) {
    pushUndoSnapshot();
    state.ops = [];
    redactedDirty = true;
    render();
    const ui = getUi();
    showToast(ui.toastCleared, { label: ui.undo, onClick: performUndo });
  }
});

btnResetDemo.addEventListener('click', () => {
  buildDemoScreenshot();
  state.ops = [];
  state.undoStack = [];
  state.redoStack = [];
  state.hasCustomImage = false;
  render();
  showToast(getUi().toastDemoRestored);
});

function buildSwatches() {
  const ui = getUi();
  gradientGrid.replaceChildren();
  GRADIENTS.forEach(g => {
    const label = ui.gradNames[g.id] || g.id;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch' + (g.id === state.gradientId ? ' active' : '');
    btn.title = label;
    btn.setAttribute('aria-label', label);
    btn.setAttribute('aria-pressed', g.id === state.gradientId ? 'true' : 'false');
    if (g.stops) btn.style.background = `linear-gradient(${g.angle}deg, ${g.stops.join(', ')})`;
    else btn.classList.add('swatch-transparent');
    btn.addEventListener('click', () => {
      state.gradientId = g.id;
      gradientGrid.querySelectorAll('.swatch').forEach(s => {
        s.classList.remove('active');
        s.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      bgNameLabel.textContent = label;
      savePrefs();
      render();
    });
    gradientGrid.appendChild(btn);
  });
  const current = GRADIENTS.find(g => g.id === state.gradientId) || GRADIENTS[0];
  bgNameLabel.textContent = ui.gradNames[current.id] || current.id;
}

function isRawMode() {
  return state.padding === 0 && state.radius === 0 && state.shadow === 0 && !state.macosFrame;
}

function syncPresetButtons() {
  const raw = isRawMode();
  presetRaw.classList.toggle('active', raw);
  presetRaw.setAttribute('aria-pressed', raw ? 'true' : 'false');
  presetPolished.classList.toggle('active', !raw);
  presetPolished.setAttribute('aria-pressed', !raw ? 'true' : 'false');
}

function syncControlsFromState() {
  rangeStrength.value = String(state.strength);
  valStrength.textContent = `${state.strength}px`;
  rangePadding.value = String(state.padding);
  valPadding.textContent = `${state.padding}px`;
  rangeRadius.value = String(state.radius);
  valRadius.textContent = `${state.radius}px`;
  rangeShadow.value = String(state.shadow);
  valShadow.textContent = `${state.shadow}%`;
  toggleMacos.setAttribute('aria-checked', state.macosFrame ? 'true' : 'false');
  switchMacos.classList.toggle('on', state.macosFrame);
  windowTitleInput.style.display = state.macosFrame ? 'block' : 'none';
  windowTitleInput.value = state.windowTitle;
  syncPresetButtons();
}

presetPolished.addEventListener('click', () => {
  if (!isRawMode()) return;
  state.padding = lastPolishedPrefs.padding || DEFAULT_PREFS.padding;
  state.radius = lastPolishedPrefs.radius || DEFAULT_PREFS.radius;
  state.shadow = lastPolishedPrefs.shadow || DEFAULT_PREFS.shadow;
  state.macosFrame = lastPolishedPrefs.macosFrame ?? DEFAULT_PREFS.macosFrame;
  syncControlsFromState();
  savePrefs();
  render();
});

presetRaw.addEventListener('click', () => {
  if (isRawMode()) return;
  lastPolishedPrefs = {
    padding: state.padding,
    radius: state.radius,
    shadow: state.shadow,
    macosFrame: state.macosFrame
  };
  state.padding = 0;
  state.radius = 0;
  state.shadow = 0;
  state.macosFrame = false;
  syncControlsFromState();
  savePrefs();
  render();
});

rangeStrength.addEventListener('input', () => {
  state.strength = Number(rangeStrength.value);
  valStrength.textContent = `${state.strength}px`;
  savePrefs();
});

rangePadding.addEventListener('input', () => {
  state.padding = Number(rangePadding.value);
  valPadding.textContent = `${state.padding}px`;
  syncPresetButtons();
  savePrefs();
  render();
});

rangeRadius.addEventListener('input', () => {
  state.radius = Number(rangeRadius.value);
  valRadius.textContent = `${state.radius}px`;
  syncPresetButtons();
  savePrefs();
  render();
});

rangeShadow.addEventListener('input', () => {
  state.shadow = Number(rangeShadow.value);
  valShadow.textContent = `${state.shadow}%`;
  syncPresetButtons();
  savePrefs();
  render();
});

toggleMacos.addEventListener('click', () => {
  state.macosFrame = !state.macosFrame;
  toggleMacos.setAttribute('aria-checked', state.macosFrame ? 'true' : 'false');
  switchMacos.classList.toggle('on', state.macosFrame);
  windowTitleInput.style.display = state.macosFrame ? 'block' : 'none';
  syncPresetButtons();
  savePrefs();
  render();
});

windowTitleInput.addEventListener('input', () => {
  state.windowTitle = windowTitleInput.value;
  savePrefs();
  render();
});

window.addEventListener('keydown', e => {
  if (e.key === 'Escape' && state.isDrawing) {
    state.isDrawing = false;
    state.dragStart = null;
    state.dragCurrent = null;
    render();
    return;
  }
  if (dialog.open) return;
  if (document.activeElement === windowTitleInput || document.activeElement === language) return;
  const mod = e.ctrlKey || e.metaKey;
  const key = e.key.toLowerCase();
  if (mod && key === 'z' && !e.shiftKey) {
    e.preventDefault();
    performUndo();
  } else if (mod && (key === 'y' || (key === 'z' && e.shiftKey))) {
    e.preventDefault();
    performRedo();
  } else if (mod && key === 'c') {
    const sel = window.getSelection();
    if (!sel || sel.toString().length === 0) {
      e.preventDefault();
      copyToClipboard();
    }
  } else if (!mod && !e.altKey) {
    if (e.key === '?' || (e.key === '/' && e.shiftKey)) {
      e.preventDefault();
      dialog.showModal();
    } else if (e.key === '1') selectTool('mosaic');
    else if (e.key === '2') selectTool('blur');
    else if (e.key === '3') selectTool('solid');
    else if (e.key === '4') selectTool('box');
    else if (e.key === '5') selectTool('arrow');
    else if (e.key === '6') selectTool('step');
  }
});

function renderHelpSections(ui) {
  helpContent.replaceChildren();
  for (const [heading, bodyHtml] of ui.helpHtml) {
    const p = document.createElement('p');
    const title = document.createElement('strong');
    title.textContent = heading + ' ';
    p.appendChild(title);
    const span = document.createElement('span');
    span.innerHTML = bodyHtml;
    p.appendChild(span);
    helpContent.appendChild(p);
  }
}

function translate() {
  const code = currentLangCode();
  const t = messages[code];
  const ui = getUi();
  document.documentElement.lang = code;
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  document.title = ui.pageTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', t[id]);
  for (const node of document.querySelectorAll('[data-text]')) node.textContent = t[node.dataset.text];
  for (const node of document.querySelectorAll('[data-ui]')) {
    const key = node.dataset.ui;
    if (ui[key]) node.textContent = ui[key];
  }
  btnUndo.setAttribute('aria-label', ui.undo);
  btnUndo.title = `${ui.undo} (Ctrl+Z)`;
  btnRedo.setAttribute('aria-label', ui.redo);
  btnRedo.title = `${ui.redo} (Ctrl+Y)`;
  btnClearOps.setAttribute('aria-label', ui.clearOps);
  btnClearOps.title = ui.clearOps;
  btnShare.setAttribute('aria-label', ui.share);
  btnShare.title = ui.share;
  const moreAppsLink = document.querySelector('.more-apps');
  if (moreAppsLink) moreAppsLink.setAttribute('aria-label', ui.moreAppsAria);
  stageArea.setAttribute('data-drop-hint', ui.dropHint);
  renderHelpSections(ui);
  buildSwatches();
  updateToolHint();
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(LANG_KEY, choice);
    else localStorage.removeItem(LANG_KEY);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

// Expose read-only inspection helper for verification scripts without side effects.
window.__snapPolishDebug = () => ({
  release: RELEASE,
  schemaVersion: PREFS_SCHEMA_VERSION,
  ops: state.ops.length,
  undoCount: state.undoStack.length,
  redoCount: state.redoStack.length,
  tool: state.tool,
  gradientId: state.gradientId,
  padding: state.padding,
  radius: state.radius,
  shadow: state.shadow,
  macosFrame: state.macosFrame,
  canvasSize: [mainCanvas.width, mainCanvas.height]
});

// Global error recovery escape hatch (silent during normal operation).
let recoveryBanner = null;
const RECOVERY_LABELS = {
  en: ['Something unexpected happened. Your screenshot stays on this device.', 'Reset settings', 'Reload'],
  'zh-TW': ['發生未預期錯誤，截圖仍保留在本機裝置。', '重設設定', '重新載入'],
  'zh-CN': ['发生未预期错误，截图仍保留在本机设备。', '重设设置', '重新加载'],
  ja: ['予期しないエラーが発生しました。画像は端末内に保持されます。', '設定をリセット', '再読み込み'],
  ko: ['예기치 않은 오류가 발생했습니다. 스크린샷은 기기에 유지됩니다.', '설정 초기화', '새로고침']
};

function showErrorRecovery() {
  if (recoveryBanner) return;
  const code = document.documentElement.lang;
  const [msg, resetText, reloadText] = RECOVERY_LABELS[code] || RECOVERY_LABELS.en;
  const bar = document.createElement('div');
  bar.className = 'error-recovery';
  bar.setAttribute('role', 'alert');
  const note = document.createElement('span');
  note.textContent = msg;
  const actions = document.createElement('div');
  actions.className = 'error-recovery-actions';
  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.textContent = resetText;
  resetBtn.onclick = () => {
    try { localStorage.removeItem(PREFS_KEY); } catch {}
    try { localStorage.removeItem(LANG_KEY); } catch {}
    Object.assign(state, {
      gradientId: DEFAULT_PREFS.gradientId,
      strength: DEFAULT_PREFS.strength,
      padding: DEFAULT_PREFS.padding,
      radius: DEFAULT_PREFS.radius,
      shadow: DEFAULT_PREFS.shadow,
      macosFrame: DEFAULT_PREFS.macosFrame,
      windowTitle: DEFAULT_PREFS.windowTitle,
      ops: [],
      undoStack: [],
      redoStack: []
    });
    choice = null;
    buildDemoScreenshot();
    syncControlsFromState();
    translate();
    bar.remove();
    recoveryBanner = null;
  };
  const reloadBtn = document.createElement('button');
  reloadBtn.type = 'button';
  reloadBtn.textContent = reloadText;
  reloadBtn.onclick = () => {
    if (location.protocol !== 'file:') location.assign(location.href);
    else {
      bar.remove();
      recoveryBanner = null;
      render();
    }
  };
  actions.append(resetBtn, reloadBtn);
  bar.append(note, actions);
  document.body.appendChild(bar);
  recoveryBanner = bar;
}

window.onerror = () => { showErrorRecovery(); return false; };
window.addEventListener('unhandledrejection', () => { showErrorRecovery(); });

buildDemoScreenshot();
syncControlsFromState();
selectTool(state.tool);
translate();
