# STRIDE Design System

Source: UI/UX Pro Max design skill, product/reasoning/color/style data reviewed 2026-11-30.

## Product and style
- Product: running and cycling GPS companion.
- Style: Dark Mode (OLED) with restrained Minimalism & Swiss Style layout.
- Interaction: mobile-first, single primary action per run state, progressive disclosure for dosage.

## Palette
- Background: `#080A0D`
- Surface: `#12161C`
- Elevated surface: `#1C222A`
- Border: `#2B333E`
- Primary text: `#F4F6F8`
- Secondary text: `#A1AAB5`
- Primary accent / CTA: `#FF7A3D` (energetic orange)
- Map accent: `#69B7E3` (ice blue)
- Success: `#42C58A`
- Warning: `#F2BD55`
- Error: `#FF625A`

## Typography and layout
- Use the browser's system UI font stack.
- Keep labels short and avoid duplicate explanatory copy.
- Distance is the primary in-run metric; elapsed time and current pace are secondary.
- Minimum interactive target: 44px; retain at least 8px spacing between touch targets.
- Respect safe areas and reduced-motion preferences.

## Run interaction
- Idle: workout type + Start Run.
- Active: distance, elapsed time, current pace, current stage, Pause.
- Paused: Resume + press-and-hold Finish & Save with visible progress.
- Secondary metrics, route preview and voice controls do not occupy the in-run screen.

## Completed-run map
- A full street map is created only after a GPS run is saved.
- Use MapLibre GL JS and OpenFreeMap Dark with an orange route line, green start marker and orange finish marker.
- Fit map bounds to the saved route and retain map-source attribution.
- If the map engine, WebGL or tile provider fails, show the saved GPS trace on a local Canvas instead.

## Calendar interaction
- Week Plan lists only scheduled workouts.
- Tapping a workout opens its dosage and independent plan deletion action.
- Run records remain separate and independently deletable.
