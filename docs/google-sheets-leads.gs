/**
 * Free lead capture into a Google Sheet (the site's original lead destination).
 *
 * Version 2, compatible with version 1:
 *  - Same tabs (one per form type: "phone", "newsletter") and the same first 10 columns, so existing
 *    rows, formulas and filters keep working.
 *  - New columns (source, region, submissionId, leadType) are appended to the right of the header
 *    the first time a lead arrives; nothing is moved or deleted.
 *  - A retry of the same submission (same submissionId) is ignored, so a lead is never added twice.
 *  - Values starting with = + - or @ are stored as text, never run as formulas. The website API already
 *    does this; the script repeats it because the web app URL accepts requests from anyone who has it.
 *
 * Setup / update (client action, in the Google account that owns the leads Sheet):
 * 1. Open the leads Sheet → Extensions → Apps Script. Replace the code with this file and Save.
 * 2. Deploy → Manage deployments → edit the existing Web app deployment → Version: New version → Deploy.
 *    Editing the existing deployment keeps the same web app URL, so nothing else changes.
 *    (First-time setup instead: Deploy → New deployment → Web app, Execute as: Me, Who has access: Anyone.)
 * 3. The web app URL goes in the Vercel environment variable FORMS_SHEET_URL (server-side only;
 *    it is never sent to the browser).
 */
var BASE_COLUMNS = ['submittedAt', 'name', 'phone', 'email', 'whatsapp', 'consent', 'updates', 'guide', 'message', 'page'];
var NEW_COLUMNS = ['source', 'region', 'submissionId', 'leadType'];

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var data = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(data.type) || ss.insertSheet(data.type);

    if (sheet.getLastRow() === 0) sheet.appendRow(BASE_COLUMNS.concat(NEW_COLUMNS));
    var header = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    NEW_COLUMNS.forEach(function (c) {
      if (header.indexOf(c) === -1) {
        sheet.getRange(1, header.length + 1).setValue(c);
        header.push(c);
      }
    });

    var idCol = header.indexOf('submissionId') + 1;
    if (data.submissionId && sheet.getLastRow() > 1) {
      var found = sheet.getRange(2, idCol, sheet.getLastRow() - 1, 1).createTextFinder(String(data.submissionId)).matchEntireCell(true).findNext();
      if (found) return ContentService.createTextOutput('duplicate');
    }

    sheet.appendRow(header.map(function (c) { return asText(data[c]); }));
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}

// A leading apostrophe makes Sheets store the value as plain text. Already-prefixed values are unchanged.
function asText(value) {
  if (value === undefined || value === null) return '';
  var text = String(value);
  return /^\s*[=+\-@]/.test(text) ? "'" + text : text;
}
