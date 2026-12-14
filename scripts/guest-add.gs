/**
 * Apps Script web app: append or update rows on the Guests sheet.
 * Deploy: Deploy → New deployment → Web app
 *   Execute as: Me
 *   Who has access: Anyone
 * Paste the Web app URL into admin.html as GUEST_ADD_URL.
 *
 * POST params: key, name_en, name_am
 * Returns: ok | updated | missing | bad-key | no-sheet | error:...
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var params = (e && e.parameter) || {};
    var key = String(params.key || '').trim().toLowerCase();
    var en = String(params.name_en || '').trim();
    var am = String(params.name_am || '').trim();
    if (!key || !en) return ContentService.createTextOutput('missing');
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(key)) {
      return ContentService.createTextOutput('bad-key');
    }
    var sheet = SpreadsheetApp
      .openById('1pwcrID5qWw7ddbv5e1mVM2z9_AreA6qhi2cu0u0exXE')
      .getSheetByName('Guests');
    if (!sheet) return ContentService.createTextOutput('no-sheet');
    var data = sheet.getDataRange().getValues();
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][0] || '').trim().toLowerCase() === key) {
        sheet.getRange(i + 1, 1, i + 1, 3).setValues([[key, en, am || en]]);
        return ContentService.createTextOutput('updated');
      }
    }
    sheet.appendRow([key, en, am || en]);
    return ContentService.createTextOutput('ok');
  } catch (err) {
    return ContentService.createTextOutput(
      'error:' + (err && err.message ? err.message : err)
    );
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService.createTextOutput('guest-add ready');
}

/** Run once in the editor to grant Spreadsheet access. */
function authorize() {
  SpreadsheetApp
    .openById('1pwcrID5qWw7ddbv5e1mVM2z9_AreA6qhi2cu0u0exXE')
    .getSheetByName('Guests');
}
