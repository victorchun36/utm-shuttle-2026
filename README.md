# UTM Shuttle Bus · 2026/2027

Interactive campus shuttle map, live trip planner, and timetable for Universiti Teknologi Malaysia (UTM) Johor Bahru — built as a fast, zero-dependency static web app on GitHub Pages.

**Live App:** https://victorchun36.github.io/utm-shuttle-2026/

## Features

- **Interactive Route Map** — Smooth pan/zoom map with a lightweight campus basemap (`map-campus-lite.webp`) that upgrades automatically to HD (`map-campus.webp`) on zoom, paired with crisp SVG route tracks and stop pins for weekday routes (**A–H**, including `E (N24)` and `E (D05)`) and weekend **Route E**.
- **Campus Search & GPS Trip Planner** — Search across 68 campus bus stops, faculties, colleges, and landmarks (or tap quick-access chips) for live walk + direct or 1-transfer shuttle guidance, animated ridden-segment direction flow, and relative departure countdowns.
- **Day-Aware Timetable Drawer** — Pull-up bottom sheet that automatically matches the current day (`Mon·Wed·Fri`, `Tue·Thu`, `Sat·Sun`), accounts for the Friday `12:40–14:00` break and night-only `CP` trips, and highlights last/next departures alongside full upcoming bus schedules.
- **Official Schedule Posters** — Lazy-loaded WebP carousel of official UTM Fleet posters, opening directly to today's schedule.
- **Quick Feedback** — Compact **Give Feedback** modal (`👍` / `👎` + optional comment) connected to Google Sheets via Google Apps Script.
- **Add to Home Screen Ready** — Single-page static bundle with precompiled CSS (no runtime CDN) and `manifest.webmanifest` + app icons for mobile installation.
- **Offline-Ready** — `sw.js` precaches the app shell (HTML, CSS, basemaps, posters) on first visit, serves repeat opens straight from the cache, and keeps the timetable, map and trip planner working without a network connection.

## Project Structure

```text
├── index.html             # Single-page app (markup, inline critical styles, map SVG, routing & schedule engine)
├── sw.js                  # Service worker: offline app-shell cache
├── assets/
│   ├── app.css            # Prebuilt minified Tailwind CSS
│   ├── map-campus-lite.webp
│   ├── map-campus.webp    # On-demand HD campus basemap
│   ├── map-outer.webp     # Surrounding basemap
│   └── poster-*.webp      # Lazy-loaded official schedule posters (mwf, tt, wknd)
├── src/input.css          # Tailwind CSS entry point
├── tailwind.config.js     # Tailwind content scan + JS class safelist
└── manifest.webmanifest   # Web app manifest & icons metadata
```

## Development & Build

Serve the root folder with any static HTTP server (e.g. `npx serve .` or VS Code Live Server).

Tailwind CSS classes are compiled ahead of time into `assets/app.css`. After adding or changing Tailwind classes in `index.html`, rebuild and commit `assets/app.css` together with `index.html`:

```sh
npm install          # once (installs pinned Tailwind CLI 3.4.17)
npm run build:css    # runs: tailwindcss -i src/input.css -o assets/app.css --minify
```

Classes referenced only inside JavaScript strings are listed in `tailwind.config.js` → `safelist`.

### Offline Cache

`sw.js` precaches the shell listed in its `SHELL` array on install and serves cache-first; entries older than `MAX_AGE_MS` refresh in the background on the next visit. After changing any precached file (`index.html`, `assets/*`, icons, manifest), bump `CACHE` in `sw.js` (`utm-shuttle-v1` → `utm-shuttle-v2`) so returning visitors drop the old cache — otherwise they keep the previous shell until the background refresh catches up.

### Feedback Endpoint (Optional for Forks)

User feedback posts JSON (`text/plain;charset=utf-8` to avoid CORS preflight) to `FEEDBACK_ENDPOINT` in `index.html`.

<details>
<summary>Google Apps Script snippet (Google Sheets backend)</summary>

1. Create a Google Sheet and open **Extensions → Apps Script**.
2. Paste and save:

```javascript
function safeCell(val) {
  const s = String(val ?? "");
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const data = JSON.parse((e.postData && e.postData.contents) || "{}");
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["Timestamp", "Vote", "Comment", "Route", "Mode", "Destination", "Viewport", "Page URL"]);
    }
    sheet.appendRow([
      new Date(),
      safeCell(data.vote),
      safeCell(data.comment),
      safeCell(data.route),
      safeCell(data.mode),
      safeCell(data.dest),
      safeCell(data.viewport),
      safeCell(data.pageUrl)
    ]);
    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
```

3. Click **Deploy → New deployment → Web app** (**Execute as:** `Me`, **Who has access:** `Anyone`) and set the generated `/exec` URL as `FEEDBACK_ENDPOINT` in `index.html`.

</details>

## Disclaimer

This is an independent, unofficial reference tool and is not affiliated with Universiti Teknologi Malaysia (UTM) or UTM Fleet. Routes and schedules may change without notice — always refer to official [UTM Fleet](https://dvcdev.utm.my/utm-fleet/) and [UTM Shuttle Timetable](https://dvcdev.utm.my/utm-fleet/shuttle-time-table/) announcements.

## License

MIT — see [LICENSE](LICENSE).
