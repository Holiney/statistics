/**
 * Work Statistics — webhook for the "Den Bell" spreadsheet.
 *
 * Task 1 (personnel + cars) → tab "Aantal": one row per date, columns 220…520 + AUTO's (values are overwritten)
 * Task 2 (bikes)            → tab "Fietsen": one row per date, one column per bike type (values are overwritten)
 * Task 3 (economaat)        → tab "Economaatkast-<year>": weekly block × room column × EK row (values are ADDED)
 * Every submission is also logged to the tab "App log" (Date | Task | Zone | Type | Count | Sent at | ID),
 * and a repeated submission id is ignored, so a retry never counts twice.
 */

const TOKEN = 'ws-denbell-7c41e9';
const SHEET_ID = '1wJ1t2uzTQ3OYJ2CNw-fJcje3lPDvxZ0k2ZcIE0JZhhI'; // таблиця «Den Bell»

const TAB_PERSONNEL = 'Aantal';
const TAB_BIKES = 'Fietsen';
const TAB_ECONOMAAT_PREFIX = 'Economaatkast';
const TAB_LOG = 'App log';

const BIKE_TYPES = ['Kinderzitje', 'Buitenformaat', 'Op te hangen', 'Op te laden', 'Steps', 'Standaardfietsen', 'MPA', 'MV', '6A'];

function doGet() {
  return json_({ ok: true, service: 'work-statistics', time: new Date().toISOString() });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (data.token !== TOKEN) return json_({ ok: false, error: 'Невірний токен' });
    if (!data.task || !Array.isArray(data.entries)) return json_({ ok: false, error: 'Невірний формат даних' });

    const ss = SpreadsheetApp.openById(SHEET_ID);
    const log = getLogSheet_(ss);
    if (data.id && isDuplicate_(log, data.id)) return json_({ ok: true, duplicate: true, written: [] });

    const day = parseDay_(data.date);
    const entries = data.entries.filter(function (x) { return x && x.type && Number(x.count) !== 0 && isFinite(Number(x.count)); });
    if (!entries.length) return json_({ ok: false, error: 'Немає значень для запису' });

    let result;
    if (data.task === 'Task 1') result = writePersonnel_(ss, day, entries);
    else if (data.task === 'Task 2') result = writeBikes_(ss, day, entries);
    else if (data.task === 'Task 3') result = writeEconomaat_(ss, day, String(data.zone || ''), entries);
    else return json_({ ok: false, error: 'Невідомий таск: ' + data.task });

    writeLog_(log, data, day, entries);
    SpreadsheetApp.flush();
    const res = { ok: result.skipped.length === 0, written: result.written, skipped: result.skipped };
    if (result.skipped.length) res.error = 'Не знайдено в таблиці: ' + result.skipped.join(', ');
    return json_(res);
  } catch (err) {
    return json_({ ok: false, error: String((err && err.message) || err) });
  } finally {
    lock.releaseLock();
  }
}

/* ---------- Task 1: Aantal ---------- */
function writePersonnel_(ss, day, entries) {
  const sh = ss.getSheetByName(TAB_PERSONNEL);
  if (!sh) throw new Error('Вкладку "' + TAB_PERSONNEL + '" не знайдено');
  const tz = ss.getSpreadsheetTimeZone();
  const headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0];
  const row = findOrAddDateRow_(sh, day, tz);
  const written = [], skipped = [];

  entries.forEach(function (en) {
    let col = -1;
    if (String(en.type).toLowerCase() === 'cars' || /parking|auto/i.test(String(en.zone))) {
      col = headers.findIndex(function (h) { return /auto/i.test(h); });
    } else {
      const num = digits_(en.zone);
      col = headers.findIndex(function (h, i) { return i > 0 && digits_(h) === num; });
    }
    if (col < 0) { skipped.push(en.zone || en.type); return; }
    sh.getRange(row, col + 1).setValue(Number(en.count));
    written.push(TAB_PERSONNEL + '!' + a1_(row, col + 1));
  });
  return { written: written, skipped: skipped };
}

/* ---------- Task 2: Fietsen ---------- */
function writeBikes_(ss, day, entries) {
  let sh = ss.getSheetByName(TAB_BIKES);
  if (!sh) {
    sh = ss.insertSheet(TAB_BIKES);
    sh.getRange(1, 1, 1, BIKE_TYPES.length + 1).setValues([['Datum'].concat(BIKE_TYPES)]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  const tz = ss.getSpreadsheetTimeZone();
  let headers = sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getDisplayValues()[0];
  const row = findOrAddDateRow_(sh, day, tz);
  const written = [];

  entries.forEach(function (en) {
    const key = norm_(en.type);
    let col = headers.findIndex(function (h) { return norm_(h) === key; });
    if (col < 0) {
      col = headers.length;
      sh.getRange(1, col + 1).setValue(en.type).setFontWeight('bold');
      headers = headers.concat([en.type]);
    }
    sh.getRange(row, col + 1).setValue(Number(en.count));
    written.push(TAB_BIKES + '!' + a1_(row, col + 1));
  });
  return { written: written, skipped: [] };
}

/* ---------- Task 3: Economaatkast ---------- */
function writeEconomaat_(ss, day, room, entries) {
  const sh = findEconomaatSheet_(ss, day.y);
  if (!sh) throw new Error('Вкладку "' + TAB_ECONOMAAT_PREFIX + '-' + day.y + '" не знайдено');
  const lastCol = sh.getLastColumn();
  const lastRow = sh.getLastRow();
  const top = sh.getRange(1, 1, 2, lastCol).getDisplayValues();
  const labels = sh.getRange(1, 1, lastRow, 1).getDisplayValues().map(function (r) { return norm_(r[0]); });

  // Week blocks in row 1: "Week 1; 05/01-09/01"
  const blocks = [];
  top[0].forEach(function (txt, i) {
    const m = /(\d{1,2})\/(\d{1,2})\s*-\s*(\d{1,2})\/(\d{1,2})/.exec(txt);
    if (m) blocks.push({ col: i, start: Date.UTC(day.y, +m[2] - 1, +m[1]), end: Date.UTC(day.y, +m[4] - 1, +m[3]), label: txt });
  });
  const t = Date.UTC(day.y, day.m - 1, day.d);
  const DAY = 86400000;
  // Mon–Fri blocks; a Saturday/Sunday counts for the week that just ended / starts next
  const bi = blocks.findIndex(function (b) { return t >= b.start - 1 * DAY && t <= b.end + 1 * DAY; });
  if (bi < 0) throw new Error('Тиждень для дати ' + fmtDay_(day) + ' не знайдено у вкладці ' + sh.getName());
  const from = blocks[bi].col;
  const to = bi + 1 < blocks.length ? blocks[bi + 1].col : lastCol;

  const roomNum = digits_(room);
  let col = -1;
  for (let c = from; c < to; c++) if (digits_(top[1][c]) === roomNum) { col = c; break; }
  if (col < 0) throw new Error('Кімнату ' + room + ' не знайдено в "' + blocks[bi].label + '"');

  const written = [], skipped = [];
  entries.forEach(function (en) {
    const r = labels.indexOf(norm_(en.type));
    if (r < 2) { skipped.push(en.type); return; }
    const cell = sh.getRange(r + 1, col + 1);
    const cur = Number(cell.getValue());
    cell.setValue((isFinite(cur) ? cur : 0) + Number(en.count));
    written.push(sh.getName() + '!' + a1_(r + 1, col + 1));
  });
  return { written: written, skipped: skipped };
}

function findEconomaatSheet_(ss, year) {
  const sheets = ss.getSheets().filter(function (s) { return s.getName().indexOf(TAB_ECONOMAAT_PREFIX) === 0; });
  return sheets.filter(function (s) { return s.getName().indexOf(String(year)) >= 0; })[0] || sheets[0] || null;
}

/* ---------- Log ---------- */
function getLogSheet_(ss) {
  let sh = ss.getSheetByName(TAB_LOG);
  if (!sh) {
    sh = ss.insertSheet(TAB_LOG);
    sh.getRange(1, 1, 1, 7).setValues([['Date', 'Task', 'Zone', 'Type', 'Count', 'Sent at', 'ID']]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function isDuplicate_(log, id) {
  return !!log.getRange('G:G').createTextFinder(String(id)).matchEntireCell(true).findNext();
}

function writeLog_(log, data, day, entries) {
  const sent = new Date();
  const rows = entries.map(function (en) {
    return [fmtDay_(day), data.task, data.zone || en.zone || '', en.type, Number(en.count), sent, data.id || ''];
  });
  log.getRange(log.getLastRow() + 1, 1, rows.length, 7).setValues(rows);
}

/* ---------- helpers ---------- */
function findOrAddDateRow_(sh, day, tz) {
  const key = fmtDay_(day);
  const n = Math.max(sh.getLastRow(), 1);
  const vals = sh.getRange(1, 1, n, 1).getValues();
  for (let i = 1; i < vals.length; i++) {
    const v = vals[i][0];
    let k = '';
    if (v instanceof Date) k = Utilities.formatDate(v, tz, 'dd.MM.yyyy');
    else if (v !== '' && v !== null) k = String(v).trim().replace(/[\/-]/g, '.');
    if (k === key) return i + 1;
  }
  const row = n + 1;
  sh.getRange(row, 1).setNumberFormat('@').setValue(key);
  return row;
}

function parseDay_(s) {
  const m = /(\d{4})-(\d{2})-(\d{2})/.exec(String(s || ''));
  if (m) return { y: +m[1], m: +m[2], d: +m[3] };
  const now = new Date();
  return { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() };
}
function fmtDay_(d) { return pad_(d.d) + '.' + pad_(d.m) + '.' + d.y; }
function pad_(n) { return (n < 10 ? '0' : '') + n; }
function digits_(s) { const m = String(s || '').match(/\d+/); return m ? parseInt(m[0], 10) : NaN; }
function norm_(s) { return String(s || '').replace(/\s+/g, '').toUpperCase(); }
function a1_(r, c) { let s = ''; while (c > 0) { const k = (c - 1) % 26; s = String.fromCharCode(65 + k) + s; c = Math.floor((c - 1) / 26); } return s + r; }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
