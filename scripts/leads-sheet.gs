/**
 * Adds every form request from the website as one row to this Google Sheet.
 *
 * Lives inside the sheet "Website requests": Extensions > Apps Script. Deploy as
 * a web app that runs as the owner of the sheet, open to anyone, and put the
 * address in Vercel as LEAD_SHEET_URL. The address can only add rows: nobody can
 * read the sheet with it. The website side is src/lib/leads.ts.
 */
const COLUMNS = [
  ['Received', (d) => Utilities.formatDate(new Date(), 'Europe/Amsterdam', 'yyyy-MM-dd HH:mm')],
  ['Form', (d) => d.interest],
  ['First name', (d) => d.firstName],
  ['Last name', (d) => d.lastName],
  ['Company', (d) => d.company],
  ['Email', (d) => d.email],
  ['Phone', (d) => d.phone],
  ['Budget', (d) => d.budget],
  ['Message', (d) => d.message],
  ['Found us via', (d) => d.source],
  ['Newsletter', (d) => (d.newsletter ? 'yes' : 'no')],
  ['Page', (d) => d.page],
  ['Status', () => 'New'],
];

function doPost(e) {
  const answer = (ok) => ContentService.createTextOutput(JSON.stringify({ ok })).setMimeType(ContentService.MimeType.JSON);
  const lock = LockService.getScriptLock();
  try {
    const d = JSON.parse(e.postData.contents);
    if (!d.id || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email || '')) return answer(false);
    lock.waitLock(15000);
    // The website tries again when Google is slow: never add the same request twice.
    const cache = CacheService.getScriptCache();
    if (cache.get(d.id)) return answer(true);
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Requests');
    const row = COLUMNS.map(([, value]) => text(value(d)));
    sheet.getRange(sheet.getLastRow() + 1, 1, 1, row.length).setValues([row]);
    SpreadsheetApp.flush();
    cache.put(d.id, '1', 21600);
    return answer(true);
  } catch (err) {
    console.error(err);
    return answer(false);
  } finally {
    lock.releaseLock();
  }
}

// Always plain text: "+31 6..." stays a phone number, and nobody can send a formula.
function text(v) {
  const s = String(v == null ? '' : v).slice(0, 5000);
  return s ? "'" + s : '';
}
