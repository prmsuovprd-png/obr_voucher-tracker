/**
 * ui.js — Navigation, toast, confirm dialog, shared UI helpers
 * OBR & Voucher Tracker — PRMSU Budget Office
 */

'use strict';

// ─── Page Navigation ───────────────────────────────────────────
const PAGES = ['dashboard', 'new-entry', 'records', 'tracker'];

const PAGE_TITLES = {
  'dashboard':  '📊 Dashboard',
  'new-entry':  '📝 New Entry',
  'records':    '📋 Records',
  'tracker':    '📍 Paper Tracker',
};

/**
 * Switch to the given page id.
 * @param {string} id - one of PAGES
 */
function showPage(id) {
  PAGES.forEach(p => {
    document.getElementById('page-' + p).classList.add('hidden');
    const nav = document.getElementById('nav-' + p);
    if (nav) nav.classList.remove('active');
  });

  document.getElementById('page-' + id).classList.remove('hidden');
  document.getElementById('topbar-title').textContent = PAGE_TITLES[id] || id;

  const nav = document.getElementById('nav-' + id);
  if (nav) nav.classList.add('active');

  if (id === 'dashboard') refreshDashboard();
  if (id === 'records')   renderRecords();
  if (id === 'tracker')   renderTrackerList();

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ─── Nav Badge ─────────────────────────────────────────────────
function updateNavCount() {
  document.getElementById('nav-count').textContent = getDB().length;
}

// ─── Toast ─────────────────────────────────────────────────────
let _toastTimer = null;

/**
 * Show a toast notification.
 * @param {string} msg
 * @param {'success'|'error'|'info'} type
 */
function showToast(msg, type = 'success') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = 'toast show ' + type;
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => { el.className = 'toast'; }, 3200);
}

// ─── Confirm Dialog ────────────────────────────────────────────
let _confirmResolve = null;

/**
 * Show an animated confirm dialog. Returns a Promise<boolean>.
 * @param {string} title
 * @param {string} msg
 * @param {string} icon
 * @param {string} okLabel
 * @param {string} okClass  - CSS class for the OK button
 */
function showConfirm(title, msg, icon = '⚠️', okLabel = 'Delete', okClass = 'btn-danger') {
  document.getElementById('confirm-icon').textContent  = icon;
  document.getElementById('confirm-title').textContent = title;
  document.getElementById('confirm-msg').textContent   = msg;

  const okBtn = document.getElementById('confirm-ok');
  okBtn.textContent = okLabel;
  okBtn.className   = 'btn ' + okClass;

  document.getElementById('confirm-overlay').classList.remove('hidden');

  return new Promise(resolve => { _confirmResolve = resolve; });
}

/** Resolve the confirm dialog */
function confirmResolve(val) {
  document.getElementById('confirm-overlay').classList.add('hidden');
  if (_confirmResolve) {
    _confirmResolve(val);
    _confirmResolve = null;
  }
}

// ─── Modal ──────────────────────────────────────────────────────
/**
 * Close the record detail modal.
 * If called from an overlay click, only close when the overlay itself is clicked.
 * @param {MouseEvent|undefined} e
 */
function closeModal(e) {
  if (e && e.target !== document.getElementById('modal-overlay')) return;
  document.getElementById('modal-overlay').classList.add('hidden');
}

// ─── Shared Helpers ────────────────────────────────────────────

/** Escape HTML special characters */
function escHtml(str) {
  return (str || '').replace(/&/g, '&amp;')
                    .replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;');
}

/** Format a number as Philippine Peso */
function fmtPHP(n) {
  return '₱' + Number(n || 0).toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/** Return today's date as YYYY-MM-DD */
function today() {
  return new Date().toISOString().split('T')[0];
}

/** Clean up a location string to plain text */
function locationLabel(loc) {
  return (loc || 'Budget Office').replace(/[^\x00-\x7F]/g, '').trim() || 'Budget Office';
}

// ─── Status Pill ───────────────────────────────────────────────
const STATUS_MAP = {
  'PENDING':     { cls: 'p-pending',     label: 'Pending' },
  'OUP':         { cls: 'p-oup',         label: 'OUP' },
  'ACCOUNTING':  { cls: 'p-accounting',  label: 'Accounting' },
  'RELEASED':    { cls: 'p-released',    label: 'Released' },
  'APPROVED':    { cls: 'p-approved',    label: 'Approved' },
  'DISAPPROVED': { cls: 'p-disapproved', label: 'Disapproved' },
  'RETURNED':    { cls: 'p-returned',    label: 'Returned' },
};

/**
 * Generate an HTML status pill string.
 * @param {string} action
 * @returns {string}
 */
function statusPill(action) {
  const s = STATUS_MAP[action] || { cls: 'p-pending', label: action || '—' };
  return `<span class="pill ${s.cls}">${s.label}</span>`;
}
