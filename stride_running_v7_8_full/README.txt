STRIDE V7.8 — Website/PWA only, Full Street Map after saving

PLATFORM
- STRIDE is a static website/PWA for Safari and other modern browsers. Publish the root files to GitHub Pages and add the site to the iPhone Home Screen if desired.
- There is no Capacitor, Swift, Xcode, MapKit, App Store or native iOS build requirement. Native iOS source and dependencies have been removed from this project.
- The same origin localStorage keys are retained (`stride-runlog-v1` and `stride-active-run-v1`) so existing browser data remains available.

MAP
- After a GPS run is saved, STRIDE loads MapLibre GL JS 6.20.0 from the public unpkg CDN and the OpenFreeMap Dark vector style from `https://tiles.openfreemap.org/styles/dark`.
- The map displays the saved GPS route, start marker and finish marker on top of street names, roads and place labels. The map is created only on the Run Complete screen; no map library or tiles are loaded during an active run.
- MapLibre's attribution control displays map source credits. The map data is from OpenStreetMap and the style/tiles are served by OpenFreeMap/OpenMapTiles.
- If the CDN, WebGL or OpenFreeMap is unavailable, STRIDE falls back to drawing the saved GPS trace on a local canvas. The route coordinates are already saved with the run record, so the fallback needs no network.
- OpenFreeMap's public instance currently advertises no API key, registration, map-view limit or request limit. It is a community-funded best-effort public service with no SLA; public availability can change. Map tiles require an internet connection and may use mobile data. MapLibre GL JS is BSD-3-Clause licensed.
- No commercial map subscription, account or API key is required by this configuration. This is free to use under the current public service terms, not a contractual uptime guarantee.

RUNNING / GPS
- GPS uses the browser Geolocation API and requires HTTPS plus location permission.
- Keep Safari/PWA open with the screen awake while running. iOS may suspend GPS updates and JavaScript when the page is locked or moved to the background; distance, stage transitions and spoken updates are not guaranteed while suspended.
- Browser speech uses the Web Speech API and an available English (Australia) system voice where provided by the browser/device.
- Runs store GPS route points in local browser storage after a successful save. Existing runs without route points continue to display their metrics without an empty map.

APP FEATURES
- Home weekly strip, Today's Plan and weekly progress.
- Full month Calendar with Today, Week Plan and selected-day workout dosage.
- Fixed 38-session Return to Running plan and separate extra Easy Run / Interval Training builders.
- Distance and Timed modes, rounds, run/rest targets, warm-up and cool-down.
- Apple-inspired scroll-wheel controls for distance, time, rounds, warm-up and cool-down. Time uses separate minute and second wheels; the controls update the same saved workout values as before. Workout number fields use iPhone-style native wheel selectors (metre, minute, second and round pickers).
- Minimal run screen, swipe-left lap confirmation, pause/resume and long-press Finish & Save.
- Run History, manual run entry, Progress, AI Coach, browser voice guidance and JSON backup export.

GITHUB PAGES
Upload the following three files to the repository root: `index.html`, `manifest.webmanifest`, `sw.js`. No build command or npm install is required. `app.js` is the extracted source copy for easier editing; the live page runs its embedded JavaScript in `index.html`.

BACKUP
Export a JSON backup before clearing Safari website data or changing devices. Local data is not automatically synced between devices.
