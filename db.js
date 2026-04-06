/**
 * db.js — LocalStorage database layer
 * OBR & Voucher Tracker — PRMSU Budget Office
 */

'use strict';

const DB_KEY = 'prmsu_obr_v3';

/** Return all records from localStorage */
function getDB() {
  try {
    return JSON.parse(localStorage.getItem(DB_KEY) || '[]');
  } catch (e) {
    console.error('getDB error:', e);
    return [];
  }
}

/** Persist the full records array */
function saveDB(data) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    console.error('saveDB error:', e);
    return false;
  }
}

/** Generate a unique ID */
function genId() {
  return 'r_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
}

/** Check localStorage availability and update the UI indicator */
function checkDB() {
  const dot  = document.getElementById('db-dot');
  const text = document.getElementById('db-status-text');
  try {
    const test = '__prmsu_test__';
    localStorage.setItem(test, '1');
    localStorage.removeItem(test);
    dot.classList.remove('error');
    text.textContent = 'LocalStorage OK';
  } catch (e) {
    dot.classList.add('error');
    text.textContent = 'Storage Error!';
  }
}

/** Seed demo data if the database is empty */
function seedIfEmpty() {
  if (getDB().length > 0) return;

  const yr   = new Date().getFullYear();
  const seed = [
    {
      id: genId(), createdAt: new Date().toISOString(), year: yr,
      dateIn: `${yr}-01-07`, obrNo: `163-${yr}-01-001`,
      payee: 'Juan dela Cruz', amount: 15000, chargeTo: 'GASS',
      particulars: 'Obligation for reimbursement of travel expenses to Manila for workshop attendance.',
      dvNo: `IGF${yr}-01-037`, action: 'RELEASED', location: 'Released',
      timeIn: '08:30', timeOut: '16:00', oupDate: `${yr}-01-08`,
      oupReceived: 'MRS', dvPayee: 'Juan dela Cruz', dvAmount: 15000, dvCharge: 'GASS',
    },
    {
      id: genId(), createdAt: new Date().toISOString(), year: yr,
      dateIn: `${yr}-01-10`, obrNo: `163-${yr}-01-002`,
      payee: 'Maria Santos', amount: 8500, chargeTo: 'MFO3',
      particulars: 'Reimbursement for procurement of office supplies — Q1.',
      dvNo: `IGF${yr}-01-038`, action: 'ACCOUNTING', location: 'Accounting Office',
      timeIn: '09:15', oupDate: `${yr}-01-11`,
      dvPayee: 'Maria Santos', dvAmount: 8500, dvCharge: 'MFO3',
    },
    {
      id: genId(), createdAt: new Date().toISOString(), year: yr,
      dateIn: `${yr}-01-15`, obrNo: `163-${yr}-01-003`,
      payee: 'Pedro Reyes', amount: 22000, chargeTo: 'MFO1',
      particulars: 'Payment for printing and reproduction services — academic materials.',
      action: 'OUP', location: 'OUP', timeIn: '10:00',
    },
    {
      id: genId(), createdAt: new Date().toISOString(), year: yr,
      dateIn: `${yr}-01-20`, obrNo: `163-${yr}-01-004`,
      payee: 'Ana Lim', amount: 5200, chargeTo: 'GASS',
      particulars: 'Honorarium for resource speaker — leadership seminar.',
      action: 'PENDING', location: 'Budget Office', timeIn: '13:30',
    },
    {
      id: genId(), createdAt: new Date().toISOString(), year: yr,
      dateIn: `${yr}-02-03`, obrNo: `163-${yr}-02-001`,
      payee: 'Carlos Mendoza', amount: 45000, chargeTo: 'MFO2',
      particulars: 'Equipment purchase — computer laboratory upgrade.',
      dvNo: `IGF${yr}-02-010`, action: 'RELEASED', location: 'Released',
    },
    {
      id: genId(), createdAt: new Date().toISOString(), year: yr,
      dateIn: `${yr}-02-10`, obrNo: `163-${yr}-02-002`,
      payee: 'Luisa Gomez', amount: 3800, chargeTo: 'GASS',
      particulars: 'Reimbursement for gasoline and transportation expenses.',
      action: 'PENDING', location: 'Budget Office',
    },
    {
      id: genId(), createdAt: new Date().toISOString(), year: yr,
      dateIn: `${yr}-03-01`, obrNo: `163-${yr}-03-001`,
      payee: 'Roberto Tan', amount: 67500, chargeTo: 'MFO1',
      particulars: 'Contract of Service — IT consultant for network infrastructure.',
      action: 'APPROVED', location: 'Accounting Office',
    },
    {
      id: genId(), createdAt: new Date().toISOString(), year: yr,
      dateIn: `${yr}-03-12`, obrNo: `163-${yr}-03-002`,
      payee: 'Carla Bautista', amount: 12000, chargeTo: 'MFO3',
      particulars: 'Reimbursement — research dissemination conference.',
      action: 'RETURNED', location: 'Budget Office',
    },
  ];

  saveDB(seed);
}
