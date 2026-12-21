# UTM Shuttle Bus · 2026/2027

A Moovit for the UTM campus shuttle — pick a destination, get the steps to get there. Static web app for Universiti Teknologi Malaysia (UTM), Johor Bahru.

**Live:** https://victorchun36.github.io/utm-shuttle-2026/

![Demo: typing a destination shows walk → board → alight steps and highlights the ride on the map](docs/demo.gif)

## Problem & Purpose statement

UTM's shuttle timetable is organised around buses, not journeys: three route sets across the week (Mon·Wed·Fri, Tue·Thu, weekends with only Route E), departure times that shift by day, Friday-only cancellations, a Friday 12:40–14:00 break, night-only trips. Before boarding one bus, a student has to work out which route, on which day, from which stop, at which time — and that much friction quietly puts a service they are entitled to out of reach.

This app asks the question students actually have — **how do I get there?** — and answers with concrete steps: walk to this stop, board this route at this time, alight here, walk the rest — on one bus or with one transfer. The full routes, timetables and official posters are still here, one layer down, whenever someone wants to check.

## Features

- **Trip planner** — search 68 stops, faculties, colleges and landmarks, or use your GPS location. Ranks up to three walk + bus options (direct or one transfer) with live departure countdowns, and highlights the leg you ride on the map.
- **Route map** — pan/zoom campus map with SVG route tracks and stop pins. Weekday routes A–H (route E runs as two variants, `E (N24)` and `E (D05)`) plus weekend Route E.
- **Day-aware timetable** — pull-up drawer matched to the current day, handling the Friday 12:40–14:00 break and night-only trips; next and last departures at a glance, full schedule below.
- **Official posters** — lazy-loaded carousel of UTM Fleet schedule posters, opening on today's sheet.
- **Offline and installable** — a service worker precaches the app shell, so repeat opens load from cache and the map, timetable and planner keep working without a network. Manifest and icons support Add to Home Screen.
- **Feedback** — thumbs up/down with an optional comment, collected in Google Sheets via Google Apps Script.

## How it works

1. **Pick a destination** — search 68 stops, faculties, colleges and landmarks, or tap a quick-access chip.
2. **Match today's service** — find the stops nearest to you and to the destination, keep the routes that run today (Mon·Wed·Fri, Tue·Thu or weekend, with the Friday break and night-only trips applied), and build the fastest direct or one-transfer trip from the next real departure.
3. **Show the steps** — walk → board → alight → walk, drawn on the map; routes, timetables and official posters stay one layer down for anyone who wants to check.

The route graph, schedule and planner are plain JavaScript inside `index.html` — it all runs client-side.

## Project structure

```text
index.html            App: markup, inline styles, map SVG, routing and schedule logic
sw.js                 Service worker — offline app-shell cache
assets/               Prebuilt CSS, MapLibre basemap tiles + fonts, schedule posters
docs/demo.gif         Demo recording used in this README
src/input.css         Tailwind entry point
tailwind.config.js    Tailwind content paths and safelist for JS-referenced classes
manifest.webmanifest  Web app metadata and icons
```

## Development

No build step is needed to run the app — serve the folder with any static server:

```sh
npx serve .
```

Tailwind CSS is compiled ahead of time into `assets/app.css`. After adding or changing Tailwind classes in `index.html`, rebuild and commit both files:

```sh
npm install          # once — installs Tailwind CSS 3.4.17
npm run build:css
```

- After changing any precached file (`index.html`, `assets/*`, icons, manifest), bump `CACHE` in `sw.js` so returning visitors drop the old shell.
- When forking, replace `FEEDBACK_ENDPOINT` in `index.html` (Google Apps Script `/exec` URL) with your own endpoint.

## Data notes

- Mon/Wed/Fri and weekend departures are transcribed from the official UTM Fleet timetable; Tue/Thu times are derived from the official Selasa & Khamis poster (30-minute trips), not from the weekday timetable.
- The basemap is vector tiles generated from OpenStreetMap data (© OpenStreetMap contributors, ODbL) and drawn with MapLibre GL JS; route tracks, stops and labels are still the app's own SVG overlay.
- Schedules change by semester. If the app and an official notice disagree, the official notice wins — [UTM Fleet](https://dvcdev.utm.my/utm-fleet/) · [Shuttle timetable](https://dvcdev.utm.my/utm-fleet/shuttle-time-table/).

## Disclaimer

Independent, unofficial project — not affiliated with UTM or UTM Fleet.

## License

MIT — see [LICENSE](LICENSE).
