/**
 * form.js — New Entry form: save, clear, edit, update
 * OBR & Voucher Tracker — PRMSU Budget Office
 */

'use strict';

// Holds the id of the record currently being edited (null = new entry)
let _editId = null;

// ─── Field IDs ─────────────────────────────────────────────────
const FORM_FIELDS = [
  'f-date', 'f-date-in', 'f-time-in', 'f-obr-no',
  'f-payee', 'f-amount', 'f-charge-to', 'f-received-by',
  'f-particulars', 'f-date-released', 'f-time-out', 'f-dv-no',
  'f-dv-payee', 'f-dv-amount', 'f-dv-charge', 'f-dv-particulars',
  'f-oup-received', 'f-oup-date', 'f-oup-time', 'f-received-initial',
];

// ─── Helpers ───────────────────────────────────────────────────
function getField(id)      { return document.getElementById(id); }
function getVal(id)        { return (getField(id)?.value || '').trim(); }
function setVal(id, val)   { const el = getField(id); if (el && val != null) el.value = val; }

/**
 * Derive the canonical location string from the selected action.
 */
function resolveLocation(action, rawLocation) {
  if (action === 'RELEASED')                           return 'Released';
  if (action === 'OUP')                                return 'OUP';
  if (action === 'ACCOUNTING' || action === 'APPROVED') return 'Accounting Office';
  return rawLocation || 'Budget Office';
}

// ─── Clear Form ────────────────────────────────────────────────
function clearForm() {
  FORM_FIELDS.forEach(id => setVal(id, ''));
  setVal('f-date-in', today());
  setVal('f-date',    today());
  setVal('f-location', 'Budget Office');
  setVal('f-action',   'PENDING');

  // Reset button to "Save Entry" mode
  _editId = null;
  const btn = document.getElementById('btn-save');
  if (btn) { btn.textContent = '✅ Save Entry'; btn.onclick = saveEntry; }

  showToast('Form cleared', 'info');
}

// ─── Save New Entry ────────────────────────────────────────────
function saveEntry() {
  // Validation
  const dateIn = getVal('f-date-in');
  const payee  = getVal('f-payee');
  const amount = parseFloat(getField('f-amount')?.value);
  const parts  = getVal('f-particulars');

  if (!dateIn)               { showToast('⚠️ Date In is required', 'error'); return; }
  if (!payee)                { showToast('⚠️ Payee is required', 'error'); return; }
  if (isNaN(amount) || amount <= 0) { showToast('⚠️ Enter a valid amount', 'error'); return; }
  if (!parts)                { showToast('⚠️ Particulars is required', 'error'); return; }

  const action   = getVal('f-action') || 'PENDING';
  const location = resolveLocation(action, getVal('f-location'));

  const record = buildRecord(action, location);
  record.id        = genId();
  record.createdAt = new Date().toISOString();
  record.year      = new Date().getFullYear();

  const db = getDB();
  db.unshift(record);
  saveDB(db);
  updateNavCount();

  showToast('✅ Entry saved successfully!', 'success');
  clearForm();
  showPage('records');
}

// ─── Edit Existing Record ──────────────────────────────────────
function editRecord(id) {
  const r = getDB().find(x => x.id === id);
  if (!r) return;

  _editId = id;
  showPage('new-entry');

  setVal('f-date',            r.date);
  setVal('f-date-in',         r.dateIn);
  setVal('f-time-in',         r.timeIn);
  setVal('f-obr-no',          r.obrNo);
  setVal('f-payee',           r.payee);
  setVal('f-amount',          r.amount);
  setVal('f-charge-to',       r.chargeTo);
  setVal('f-received-by',     r.receivedBy);
  setVal('f-particulars',     r.particulars);
  setVal('f-date-released',   r.dateReleased);
  setVal('f-time-out',        r.timeOut);
  setVal('f-dv-no',           r.dvNo);
  setVal('f-dv-payee',        r.dvPayee);
  setVal('f-dv-amount',       r.dvAmount);
  setVal('f-dv-charge',       r.dvCharge);
  setVal('f-dv-particulars',  r.dvParticulars);
  setVal('f-oup-received',    r.oupReceived);
  setVal('f-oup-date',        r.oupDate);
  setVal('f-oup-time',        r.oupTime);
  setVal('f-received-initial',r.receivedInitial);
  setVal('f-location',        locationLabel(r.location));
  setVal('f-action',          r.action);

  // Switch button to "Update Entry" mode
  const btn = document.getElementById('btn-save');
  if (btn) { btn.textContent = '💾 Update Entry'; btn.onclick = updateEntry; }

  showToast('Editing: ' + r.payee, 'info');
}

// ─── Update Existing Record ────────────────────────────────────
function updateEntry() {
  if (!_editId) { saveEntry(); return; }

  const db  = getDB();
  const idx = db.findIndex(r => r.id === _editId);
  if (idx < 0) { showToast('Record not found', 'error'); return; }

  const payee  = getVal('f-payee');
  const amount = parseFloat(getField('f-amount')?.value);
  if (!payee)                { showToast('⚠️ Payee is required', 'error'); return; }
  if (isNaN(amount) || amount <= 0) { showToast('⚠️ Enter a valid amount', 'error'); return; }

  const action   = getVal('f-action') || 'PENDING';
  const location = resolveLocation(action, getVal('f-location'));

  Object.assign(db[idx], buildRecord(action, location));
  saveDB(db);

  _editId = null;
  const btn = document.getElementById('btn-save');
  if (btn) { btn.textContent = '✅ Save Entry'; btn.onclick = saveEntry; }

  showToast('💾 Record updated!', 'success');
  clearForm();
  showPage('records');
}

// ─── Build Record Object from Form ────────────────────────────
function buildRecord(action, location) {
  return {
    date:            getVal('f-date'),
    dateIn:          getVal('f-date-in'),
    timeIn:          getVal('f-time-in'),
    obrNo:           getVal('f-obr-no'),
    payee:           getVal('f-payee'),
    amount:          parseFloat(getField('f-amount')?.value) || 0,
    chargeTo:        getVal('f-charge-to'),
    receivedBy:      getVal('f-received-by'),
    particulars:     getVal('f-particulars'),
    dateReleased:    getVal('f-date-released'),
    timeOut:         getVal('f-time-out'),
    dvNo:            getVal('f-dv-no'),
    dvPayee:         getVal('f-dv-payee'),
    dvAmount:        parseFloat(getField('f-dv-amount')?.value) || 0,
    dvCharge:        getVal('f-dv-charge'),
    dvParticulars:   getVal('f-dv-particulars'),
    oupReceived:     getVal('f-oup-received'),
    oupDate:         getVal('f-oup-date'),
    oupTime:         getVal('f-oup-time'),
    receivedInitial: getVal('f-received-initial'),
    action,
    location,
  };
}
