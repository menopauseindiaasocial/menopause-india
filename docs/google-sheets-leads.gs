/**
 * Menopause India: saves website leads to the "website leads" spreadsheet.
 *
 * This is the script bound to the spreadsheet (Extensions, Apps Script). Keep this copy identical to it.
 * To update the live script: paste, save, then Deploy > Manage deployments > edit the EXISTING
 * deployment > Version: New version > Deploy. This keeps the same URL. Never use "New deployment".
 * To roll back, edit the same deployment and select the previous version.
 *
 * Do not rename the "Responses" tab or reorder its columns.
 */
function doPost(e) {
  var data = JSON.parse(e.postData.contents);
  var columns = ['submittedAt', 'type', 'name', 'phone', 'email', 'whatsapp', 'message', 'consent', 'updates', 'guide', 'source', 'page'];
  var row = columns.map(function (c) {
    var v = data[c] === undefined || data[c] === null ? '' : String(data[c]);
    // A leading apostrophe makes Sheets store the text as typed (the apostrophe is not shown).
    // The website already adds one; this covers requests sent directly to the script.
    return /^\s*[=+\-@]/.test(v) ? "'" + v : v;
  });
  // A retry is the same submission ID AND the same details; only submittedAt may differ.
  var key = '';
  if (typeof data.submissionId === 'string' && data.submissionId) {
    key = 'lead:' + Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,
      JSON.stringify([data.submissionId].concat(row.slice(1))), Utilities.Charset.UTF_8));
  }
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var cache = CacheService.getScriptCache();
    if (key && cache.get(key)) return ContentService.createTextOutput('duplicate');
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('Responses') || ss.insertSheet('Responses');
    if (sheet.getLastRow() === 0) sheet.appendRow(columns);
    sheet.getRange(sheet.getLastRow() + 1, 1, 1, columns.length).setNumberFormat('@').setValues([row]);
    // Write before releasing the lock, or simultaneous submissions can overwrite each other.
    SpreadsheetApp.flush();
    if (key) cache.put(key, '1', 21600);
  } finally {
    lock.releaseLock();
  }
  return ContentService.createTextOutput('ok');
}
