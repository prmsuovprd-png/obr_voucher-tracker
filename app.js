/**
 * app.js — Application entry point & initialization
 * OBR & Voucher Tracker — PRMSU Budget Office
 */

'use strict';

/**
 * Bootstrap the application.
 * Runs after all other scripts have loaded.
 */
(function init() {
  // 1. Verify localStorage is available
  checkDB();

  // 2. Load demo data on first run
  seedIfEmpty();

  // 3. Update the sidebar record count badge
  updateNavCount();

  // 4. Render the dashboard (default page)
  refreshDashboard();

  // 5. Set today's date in the new-entry form
  const dateIn = document.getElementById('f-date-in');
  const date   = document.getElementById('f-date');
  if (dateIn) dateIn.value = today();
  if (date)   date.value   = today();

  console.info('[OBR Tracker] Initialized successfully.');
})();
