/**
 * export.js — CSV and Excel export
 * OBR & Voucher Tracker — PRMSU Budget Office
 */

'use strict';

// ─── CSV Export ────────────────────────────────────────────────
function exportCSV() {
  const db = getDB();
  if (!db.length) { showToast('⚠️ No records to export', 'error'); return; }

  const headers = [
    '#', 'Date In', 'OBR/BUR No.', 'Payee', 'Amount',
    'Charge To', 'Particulars', 'DV No.', 'Status', 'Location', 'Created',
  ];

  const rows = db.map((r, i) => [
    i + 1,
    r.dateIn      || '',
    r.obrNo       || '',
    r.payee       || '',
    r.amount      || 0,
    r.chargeTo    || '',
    (r.particulars || '').replace(/,/g, ';').replace(/\n/g, ' '),
    r.dvNo        || '',
    r.action      || '',
    locationLabel(r.location),
    new Date(r.createdAt).toLocaleDateString('en-PH'),
  ]);

  const csv =
    [headers, ...rows]
      .map(row => row.map(v => `"${v}"`).join(','))
      .join('\n');

  // UTF-8 BOM so Excel opens it correctly
  dlFile(
    'OBR_Voucher_Export_' + new Date().getFullYear() + '.csv',
    'text/csv;charset=utf-8;',
    '\uFEFF' + csv
  );
  showToast('📄 CSV exported!', 'success');
}

// ─── Excel Export (.xls HTML table trick) ─────────────────────
function exportExcel() {
  const db = getDB();
  if (!db.length) { showToast('⚠️ No records to export', 'error'); return; }

  const esc = s => (s || '').toString()
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  let html = `
    <table>
      <thead>
        <tr>
          <th>#</th><th>Date In</th><th>OBR/BUR No.</th><th>Payee</th>
          <th>Amount</th><th>Charge To</th><th>Particulars</th>
          <th>DV No.</th><th>Status</th><th>Location</th>
        </tr>
      </thead>
      <tbody>
  `;

  db.forEach((r, i) => {
    html += `
      <tr>
        <td>${i + 1}</td>
        <td>${esc(r.dateIn)}</td>
        <td>${esc(r.obrNo)}</td>
        <td>${esc(r.payee)}</td>
        <td>${r.amount || 0}</td>
        <td>${esc(r.chargeTo)}</td>
        <td>${esc(r.particulars)}</td>
        <td>${esc(r.dvNo)}</td>
        <td>${esc(r.action)}</td>
        <td>${esc(locationLabel(r.location))}</td>
      </tr>
    `;
  });

  html += '</tbody></table>';

  dlFile(
    'OBR_Voucher_' + new Date().getFullYear() + '.xls',
    'application/vnd.ms-excel',
    html
  );
  showToast('📊 Excel exported!', 'success');
}

// ─── Download Helper ───────────────────────────────────────────
function dlFile(name, type, content) {
  const blob = new Blob([content], { type });
  const a    = document.createElement('a');
  a.href     = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
