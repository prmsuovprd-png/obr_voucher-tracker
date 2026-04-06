/**
 * tracker.js — Paper Tracker: search & timeline view
 * OBR & Voucher Tracker — PRMSU Budget Office
 */

'use strict';

// Action → pipeline stage index
const ACTION_STAGE = {
  PENDING:     0,
  OUP:         1,
  ACCOUNTING:  2,
  APPROVED:    2,
  RELEASED:    3,
  DISAPPROVED: 0,
  RETURNED:    0,
};

// ─── Render Active Documents List ─────────────────────────────
function renderTrackerList() {
  const db     = getDB();
  const active = db.filter(r => r.action !== 'RELEASED' && r.action !== 'DISAPPROVED');
  const el     = document.getElementById('track-list');

  if (!active.length) {
    el.innerHTML = '<p class="text-muted" style="font-size:13px;padding:10px 0">No active documents in the system.</p>';
    return;
  }

  el.innerHTML = active.slice(0, 12).map(r => `
    <div class="tal-item">
      <div style="flex:1;min-width:0">
        <div class="tal-payee">${escHtml(r.payee)}</div>
        <div class="tal-sub">${r.obrNo || 'No OBR No.'} · ${r.dateIn || ''}</div>
      </div>
      <div style="font-size:12px;color:var(--muted);margin-right:8px">
        ${locationLabel(r.location)}
      </div>
      <div>${statusPill(r.action)}</div>
    </div>
  `).join('');
}

// ─── Track a Paper ─────────────────────────────────────────────
function trackPaper() {
  const q = document.getElementById('track-input')?.value.trim().toLowerCase();
  if (!q) return;

  const db = getDB();
  const r  = db.find(x =>
    (x.obrNo      || '').toLowerCase().includes(q) ||
    (x.payee      || '').toLowerCase().includes(q) ||
    (x.dvNo       || '').toLowerCase().includes(q)
  );

  document.getElementById('track-all').classList.add('hidden');
  const el = document.getElementById('track-result');

  // ── Not Found ──
  if (!r) {
    el.classList.remove('hidden');
    el.innerHTML = `
      <div class="track-result" style="text-align:center;padding:32px">
        <div style="font-size:38px;margin-bottom:10px">🔍</div>
        <p style="font-weight:600;color:var(--text)">No document found</p>
        <p style="font-size:12px;color:var(--muted);margin-top:4px">
          No match for "<strong>${escHtml(q)}</strong>"
        </p>
      </div>
    `;
    return;
  }

  // ── Found — Build Timeline ──
  const currentStage = ACTION_STAGE[r.action] ?? 0;

  const stages = [
    {
      label: 'Budget Office',
      sub:   r.dateIn
        ? `Date In: ${r.dateIn}${r.timeIn ? ' at ' + r.timeIn : ''}`
        : 'Received at Budget Office',
      icon: '🏛',
    },
    {
      label: 'OUP',
      sub:   r.oupDate ? `Forwarded: ${r.oupDate}` : 'Pending / Forwarded to OUP',
      icon:  '🏠',
    },
    {
      label: 'Accounting',
      sub:   r.dvNo ? `DV No: ${r.dvNo}` : 'Under accounting review',
      icon:  '📋',
    },
    {
      label: 'Released',
      sub:   r.dateReleased ? `Released: ${r.dateReleased}` : 'Awaiting release',
      icon:  '✅',
    },
  ];

  el.classList.remove('hidden');
  el.innerHTML = `
    <div class="track-result">
      <div class="tr-meta">
        <div>
          <div class="tr-payee">${escHtml(r.payee)}</div>
          <div class="tr-details">
            ${r.obrNo || 'No OBR No.'} · ${fmtPHP(r.amount)} · ${r.chargeTo || '—'}
          </div>
          <div style="margin-top:8px">${statusPill(r.action)}</div>
        </div>
        <div class="tr-loc-chip">📍 ${locationLabel(r.location)}</div>
      </div>

      <div class="timeline">
        ${stages.map((s, i) => {
          const dotCls  = i < currentStage ? 'done'    : (i === currentStage ? 'current' : 'pending');
          const lineCls = i < currentStage ? 'done'    : '';
          const dotNum  = i < currentStage ? '✓'       : (i + 1);
          return `
            <div class="tl-step">
              <div class="tl-col">
                <div class="tl-dot ${dotCls}">${dotNum}</div>
                ${i < stages.length - 1 ? `<div class="tl-line ${lineCls}"></div>` : ''}
              </div>
              <div class="tl-content">
                <div class="tl-stage-name">${s.icon} ${s.label}</div>
                <div class="tl-stage-info">${s.sub}</div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

// ─── Clear Tracker ─────────────────────────────────────────────
function clearTracker() {
  const input = document.getElementById('track-input');
  if (input) input.value = '';

  const result = document.getElementById('track-result');
  result.classList.add('hidden');
  result.innerHTML = '';

  document.getElementById('track-all').classList.remove('hidden');
  renderTrackerList();
}
