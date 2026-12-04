# Mikiyas & Meseret — Wedding Invitation

A static, bilingual (Amharic / English) wedding invitation. RSVPs go to a Google Form → Sheet. Guest names for personal links live in a **Guests** Sheet tab (published as CSV). No custom server or API.

## Files

| Path | Purpose |
|------|---------|
| `index.html` | The invitation |
| `admin.html` | Host page: responses, add guests, bulk import, copy links |
| `guests.js` | Offline fallback guest list (used if CSV is not configured) |
| `guests-loader.js` | Loads / parses the published Guests CSV |
| `templates/guests-sample.csv` | Excel-friendly sample for bulk import |
| `assets/couple.jpg` | Main portrait in the arch |
| `assets/rings.jpg` | Small round photo near the end of the card |

## Run locally

```bash
npx serve .
```

Open the printed URL (for example `http://localhost:3000`). Serve over HTTP (not `file://`) so scripts and images load.

- Invite: `/`
- Admin: `/admin`

## RSVPs

- Guests tap **Yes** or **No**, optionally with a comment. Each tap adds a row to the [response sheet](https://docs.google.com/spreadsheets/d/1pwcrID5qWw7ddbv5e1mVM2z9_AreA6qhi2cu0u0exXE/edit) via the [Google Form](https://forms.gle/BKginCs3QNCDagKE8).
- Personal-link guests appear as `Name [link-key]`. Plain-link guests can type a name (optional).
- If someone answers twice, the latest timestamp is their current answer.

## Guests list (non-tech)

### One-time setup

1. Open the [wedding spreadsheet](https://docs.google.com/spreadsheets/d/1pwcrID5qWw7ddbv5e1mVM2z9_AreA6qhi2cu0u0exXE/edit).
2. Add a tab named **Guests** with this header row:

   `key,name_en,name_am`

3. Add rows (see `templates/guests-sample.csv` for examples).
4. **File → Share → Publish to web** → choose the **Guests** tab → **Comma-separated values (.csv)** → **Publish**.
5. Copy the CSV link into `CONFIG.guestsCsvUrl` in `index.html` **and** the same value in `admin.html` (`GUESTS_CSV_URL`).

**Privacy:** the published CSV is readable by anyone with the URL. Put only greeting names there — no phones or private notes.

Until the CSV URL is set (or if fetch fails), the site uses `guests.js`.

### Day-to-day on `/admin`

1. **Personal invite links** — refresh the list from the Sheet, then **Copy link** for each guest.
2. **Add guest** — fill English name (required), Amharic (optional), key (auto-suggested). Then **Copy row for Sheets** (paste into the Guests tab) or **Download 1-row CSV**, and copy the invite link.
3. **Bulk import** — download the sample CSV (opens in Excel), fill rows, upload `.csv` / `.xlsx`, check the preview, **Download cleaned CSV**, then in Google Sheets: open **Guests** → **File → Import → Upload → Append to current sheet**.

Keys must be lowercase letters, numbers, and hyphens only (example: `abebe-kebede`).

## Replace photos

Overwrite `assets/couple.jpg` or `assets/rings.jpg` with new JPEGs of the same name.

## Other settings

`CONFIG` in `index.html` holds WhatsApp, Telegram, church time, dress code, enquiry contact, Google Form IDs, and `guestsCsvUrl`.

## Deploy

Static files only — deploy the repository root to Vercel with no build step.
