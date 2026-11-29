# STRIDE V7.8 — Wheel Picker update / Website-only debug report

## Result

**81 / 81 browser interaction and regression assertions passed.** No uncaught JavaScript errors and no browser console errors were observed. The test run includes Easy Run and Interval Training in distance and timed modes using the new wheel controls.

## Apple-style numeric wheel controls

- Replaced editable number/text inputs in the Easy Run and Interval Training setup screens with vertical scroll wheels inspired by Apple's `WheelPickerStyle` interaction.
- The selected value is highlighted in the centre, with adjacent values above and below; users can scroll, tap a visible value, or use keyboard arrow/page keys.
- Distance values: 50 m increments, from 50 m to 30,000 m.
- Timed targets: two wheels for minutes and seconds (`mm:ss`), with minutes from 0–180 and seconds from 0–59.
- Warm-up and cool-down: 0–60 minutes. Interval rounds: 1–50.
- Hidden form inputs remain the source of truth and continue to feed the existing plan creation logic. Existing localStorage keys and saved workout data structures are unchanged.
- Wheel positions are initialized after the selected setup section is visible, so the current saved/default value appears in the centre rather than at the top of the list.
- No Apple SDK, SwiftUI dependency, native iOS code or external wheel library is added. STRIDE remains a browser/PWA project.

## Platform / PWA continuity

- STRIDE remains a static website/PWA for Safari and other modern browsers.
- No Capacitor, Swift, Xcode, MapKit or App Store build requirement.
- Existing localStorage keys remain unchanged: `stride-runlog-v1` and `stride-active-run-v1`.
- The service worker cache name was advanced to `stride-running-v7-8` so an updated deployment replaces the prior app shell.

## Existing feature regression coverage

- Five-tab navigation; 38 fixed Return to Running sessions; nine imported Strava records.
- Home weekly strip, full Calendar, Today, Week Plan and selected-workout dosage.
- Manual run entry, Run History, record deletion, Progress charts, AI Coach, browser speech and JSON export.
- Easy Run Distance/Timed and Interval Training Distance/Timed creation using scroll-wheel values.
- Warm-up, rounds, run/rest targets, cool-down and final-round rest skipping.
- Swipe-left next-lap confirmation, cancel/confirm behaviour and lap records.
- GPS simulation, distance/time/pace metrics, pause/resume and long-press Finish & Save.
- Saved GPS coordinates, completion metrics, MapLibre success contract, GeoJSON route layers, bounds fitting, marker layers and map teardown.
- MapLibre/WebGL failure fallback to the local route trace.
- Active-run reload recovery as paused; map remains hidden during the active run.
- Responsive checks at 320×700, 375×812, 390×844, 430×932 and 844×390.

## Test limitation

The tests ran in headless Chromium at mobile-sized viewports. The wheel interactions and data flow passed automated tests, and the setup screen was visually inspected. A final hands-on test in iPhone Safari is still recommended for native touch feel and scroll inertia. The map provider and CDN were not live-tested because the environment has no outbound network access; the existing MapLibre mock and fallback tests remain as documented in V7.7.
