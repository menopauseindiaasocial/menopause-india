/**
 * Saves the /assessment check into a Google Sheet.
 *
 * Two tabs are created automatically:
 *   "Leads"  one row per woman who finished and agreed to be contacted (name, WhatsApp, city, answers, result)
 *   "Steps"  anonymous funnel counts (which screen was reached, and the utm source). No answers, no contact details.
 *
 * Setup (about 5 minutes, in the Google account that should own the leads):
 * 1. Create a new Google Sheet. Extensions → Apps Script. Replace the code with this file and Save.
 * 2. Deploy → New deployment → type: Web app. Execute as: Me. Who has access: Anyone. Deploy and authorise.
 * 3. Copy the web app URL (it ends in /exec) into SHEET_URL at the top of the script in
 *    public/assessment/index.html, then redeploy the site.
 * To change this script later: Deploy → Manage deployments → edit the existing one → Version: New version,
 * so the URL stays the same.
 */
var LEAD_COLUMNS = ['time', 'name', 'wa', 'city', 'age', 'periods', 'symptoms', 'impact', 'told_before', 'result',
  'utm_source', 'utm_medium', 'utm_campaign', 'referrer', 'consent', 'visit'];
var STEP_COLUMNS = ['time', 'step', 'utm_source', 'utm_medium', 'utm_campaign', 'visit'];

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var p = e.parameter || {};
    var isLead = p.type === 'lead';
    if (!isLead && p.type !== 'step') return json({ ok: false });
    if (isLead && !/^[6-9]\d{9}$/.test(p.wa || '')) return json({ ok: false });

    var columns = isLead ? LEAD_COLUMNS : STEP_COLUMNS;
    var name = isLead ? 'Leads' : 'Steps';
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(name) || ss.insertSheet(name);
    if (sheet.getLastRow() === 0) sheet.appendRow(columns);

    sheet.appendRow(columns.map(function (c) {
      if (c === 'time') return new Date();
      var v = String(p[c] || '').slice(0, 500);
      // Stop a value that starts with = + - @ from being run as a formula.
      return /^[=+\-@]/.test(v) ? "'" + v : v;
    }));
    return json({ ok: true });
  } catch (err) {
    return json({ ok: false });
  } finally {
    lock.releaseLock();
  }
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
