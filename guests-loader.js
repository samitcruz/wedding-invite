/* Shared guest list helpers for index.html and admin.html.
   Prefer a published Guests Google Sheet CSV; fall back to guests.js. */
(function (global) {
  const KEY_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  const SKIP_TITLES = new Set(['mr', 'mrs', 'ms', 'miss', 'dr', 'dear', 'atse', 'ato']);

  function slugify(name) {
    return String(name || '')
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, ' ')
      .trim()
      .split(/[\s-]+/)
      .filter((w) => w && !SKIP_TITLES.has(w))
      .join('-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  }

  function isValidKey(key) {
    return KEY_RE.test(String(key || ''));
  }

  function parseCsvRows(text) {
    const rows = [];
    let row = [];
    let cell = '';
    let i = 0;
    let inQuotes = false;
    const src = String(text || '').replace(/^\uFEFF/, '');
    while (i < src.length) {
      const ch = src[i];
      if (inQuotes) {
        if (ch === '"') {
          if (src[i + 1] === '"') {
            cell += '"';
            i += 2;
            continue;
          }
          inQuotes = false;
          i += 1;
          continue;
        }
        cell += ch;
        i += 1;
        continue;
      }
      if (ch === '"') {
        inQuotes = true;
        i += 1;
        continue;
      }
      if (ch === ',') {
        row.push(cell);
        cell = '';
        i += 1;
        continue;
      }
      if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && src[i + 1] === '\n') i += 1;
        row.push(cell);
        rows.push(row);
        row = [];
        cell = '';
        i += 1;
        continue;
      }
      cell += ch;
      i += 1;
    }
    if (cell.length || row.length) {
      row.push(cell);
      rows.push(row);
    }
    return rows.filter((r) => r.some((c) => String(c).trim() !== ''));
  }

  function normalizeGuest(en, am) {
    const english = String(en || '').trim();
    const amharic = String(am || '').trim() || english;
    return { en: english, am: amharic };
  }

  function parseGuestsCsv(text) {
    const rows = parseCsvRows(text);
    if (!rows.length) return {};
    const header = rows[0].map((h) => String(h).trim().toLowerCase());
    const keyIdx = header.indexOf('key');
    const enIdx = header.indexOf('name_en') !== -1 ? header.indexOf('name_en') : header.indexOf('en');
    const amIdx = header.indexOf('name_am') !== -1 ? header.indexOf('name_am') : header.indexOf('am');
    if (keyIdx === -1 || enIdx === -1) {
      throw new Error('CSV must have header columns: key, name_en, name_am');
    }
    const guests = {};
    for (let r = 1; r < rows.length; r += 1) {
      const cols = rows[r];
      const key = String(cols[keyIdx] || '').trim().toLowerCase();
      const en = cols[enIdx];
      const am = amIdx === -1 ? '' : cols[amIdx];
      if (!key && !String(en || '').trim()) continue;
      if (!isValidKey(key) || !String(en || '').trim()) continue;
      guests[key] = normalizeGuest(en, am);
    }
    return guests;
  }

  function toCsv(rows) {
    const esc = (v) => {
      const s = String(v ?? '');
      return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    return rows.map((r) => r.map(esc).join(',')).join('\r\n') + '\r\n';
  }

  function guestsToCsv(guests) {
    const rows = [['key', 'name_en', 'name_am']];
    Object.entries(guests || {}).forEach(([key, g]) => {
      rows.push([key, g.en || '', g.am || '']);
    });
    return toCsv(rows);
  }

  function downloadText(filename, text, type) {
    const blob = new Blob([text], { type: type || 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function loadGuests({ csvUrl, fallback } = {}) {
    const base = fallback && typeof fallback === 'object' ? { ...fallback } : {};
    const url = String(csvUrl || '').trim();
    if (!url) {
      return { guests: base, source: 'fallback', error: null };
    }
    try {
      const sep = url.includes('?') ? '&' : '?';
      const res = await fetch(`${url}${sep}t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error(`CSV fetch failed (${res.status})`);
      const text = await res.text();
      const guests = parseGuestsCsv(text);
      if (!Object.keys(guests).length) {
        return { guests: base, source: 'fallback', error: 'Published Guests CSV was empty' };
      }
      // CSV wins on key clashes; guests.js fallback fills any keys missing from the Sheet.
      return { guests: { ...base, ...guests }, source: 'csv', error: null };
    } catch (err) {
      return {
        guests: base,
        source: 'fallback',
        error: err && err.message ? err.message : 'Could not load Guests CSV',
      };
    }
  }

  global.WeddingGuests = {
    KEY_RE,
    slugify,
    isValidKey,
    parseCsvRows,
    parseGuestsCsv,
    normalizeGuest,
    toCsv,
    guestsToCsv,
    downloadText,
    loadGuests,
  };
})(window);
