/**
 * charts.js — Dashboard charts: bar chart & donut pie
 * OBR & Voucher Tracker — PRMSU Budget Office
 */

'use strict';

// Colors per status for the pie chart
const PIE_COLORS = {
  PENDING:     '#c8750a',
  OUP:         '#6c3fc9',
  ACCOUNTING:  '#1a6cf0',
  RELEASED:    '#137a3e',
  APPROVED:    '#0c8b72',
  DISAPPROVED: '#c62828',
  RETURNED:    '#c45a0a',
};

// ─── Refresh Full Dashboard ────────────────────────────────────
function refreshDashboard() {
  const db  = getDB();
  const now = new Date();

  updateNavCount();

  // Date label
  const dateEl = document.getElementById('dash-date');
  if (dateEl) {
    dateEl.textContent = now.toLocaleDateString('en-PH', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    });
  }

  // Year chip & form label
  const yr = now.getFullYear();
  const yearChip = document.getElementById('year-chip');
  if (yearChip) yearChip.textContent = '📅 Year ' + yr;
  const formYr = document.getElementById('form-year-label');
  if (formYr) formYr.textContent = 'Year ' + yr;

  // Pipeline counts
  const bo  = db.filter(r => r.action === 'PENDING').length;
  const oup = db.filter(r => r.action === 'OUP').length;
  const acc = db.filter(r => r.action === 'ACCOUNTING' || r.action === 'APPROVED').length;
  const rel = db.filter(r => r.action === 'RELEASED').length;

  setPipeCount('pipe-bo',  bo);
  setPipeCount('pipe-oup', oup);
  setPipeCount('pipe-acc', acc);
  setPipeCount('pipe-rel', rel);

  // KPI cards
  const total  = db.length;
  const amount = db.reduce((s, r) => s + Number(r.amount || 0), 0);
  const pend   = db.filter(r => r.action !== 'RELEASED' && r.action !== 'DISAPPROVED').length;

  setText('kpi-total',    total);
  setText('kpi-amount',   fmtPHP(amount));
  setText('kpi-released', rel);
  setText('kpi-pending',  pend);

  // Office cards
  setText('oc-bo',  bo);
  setText('oc-oup', oup);
  setText('oc-acc', acc);

  // Charts
  renderChargeBars(db);
  renderPie(db);
}

// ─── Helpers ───────────────────────────────────────────────────
function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

function setPipeCount(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val + ' paper' + (val !== 1 ? 's' : '');
}

// ─── Bar Chart — By Charge Code ────────────────────────────────
function renderChargeBars(db) {
  const el = document.getElementById('charge-bars');
  if (!el) return;

  // Aggregate by charge code
  const map = {};
  db.forEach(r => {
    const k = (r.chargeTo || 'N/A').trim();
    map[k] = (map[k] || 0) + Number(r.amount || 0);
  });

  const sorted = Object.entries(map)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  if (!sorted.length) {
    el.innerHTML = `
      <div class="empty-state" style="padding:28px">
        <div class="es-icon">📊</div>
        <p>No data yet</p>
      </div>`;
    return;
  }

  const max = sorted[0][1] || 1;
  el.innerHTML = sorted.map(([k, v]) => `
    <div class="bar-row">
      <div class="bar-label" title="${escHtml(k)}">${escHtml(k)}</div>
      <div class="bar-track">
        <div class="bar-fill" style="width:${Math.round((v / max) * 100)}%"></div>
      </div>
      <div class="bar-val">${fmtPHP(v)}</div>
    </div>
  `).join('');
}

// ─── Donut Pie Chart — Status Breakdown ───────────────────────
function renderPie(db) {
  const canvas = document.getElementById('pie-canvas');
  const legend = document.getElementById('pie-legend');
  if (!canvas || !legend) return;

  // Aggregate by action
  const map = {};
  db.forEach(r => {
    const k = r.action || 'PENDING';
    map[k] = (map[k] || 0) + 1;
  });

  const ctx     = canvas.getContext('2d');
  const total   = Object.values(map).reduce((a, b) => a + b, 0);
  const entries = Object.entries(map);

  ctx.clearRect(0, 0, 110, 110);

  if (!total) {
    // Empty circle placeholder
    ctx.fillStyle = '#e1e7ef';
    ctx.beginPath();
    ctx.arc(55, 55, 48, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Draw slices
    let start = -Math.PI / 2;
    entries.forEach(([k, v]) => {
      const slice = (v / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(55, 55);
      ctx.arc(55, 55, 48, start, start + slice);
      ctx.closePath();
      ctx.fillStyle = PIE_COLORS[k] || '#94a3b8';
      ctx.fill();
      start += slice;
    });

    // Donut hole
    ctx.beginPath();
    ctx.arc(55, 55, 26, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();

    // Center total count
    ctx.fillStyle    = '#1a2332';
    ctx.font         = '700 14px JetBrains Mono, monospace';
    ctx.textAlign    = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(total, 55, 55);
  }

  // Legend
  legend.innerHTML = entries.length
    ? entries.map(([k, v]) => `
        <div class="pie-item">
          <div class="pie-dot" style="background:${PIE_COLORS[k] || '#94a3b8'}"></div>
          <span>${k}</span>
          <span class="pie-pct">${Math.round((v / total) * 100)}%</span>
        </div>
      `).join('')
    : '<p class="text-muted" style="font-size:12px">No data yet</p>';
}
