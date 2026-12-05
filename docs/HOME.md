# ref / out / in — seminar web deck

Live presentation: **ref / out / in — Passing Data Efficiently in C#** (case study: Flight Line).
13 slides, ~18 minutes, dark cockpit theme with a Day theme (T), speaker notes in Iraqi Arabic,
a Memory Stage that animates the four parameter modes, a landing quiz, and a Mini-Lab fallback.

## Run it
- **Offline:** double-click `dist/seminar-offline.html` (one file, fonts + JS inlined, zero network).
- **Site:** open `dist/index.html` or the deployed URL below.

## Keys
| key | action |
|---|---|
| → ↓ Space PgDn Enter | next step / slide |
| ← ↑ PgUp | back |
| Home / End | first / last slide |
| G | overview grid |
| F | fullscreen |
| B | black screen |
| T | day / night theme |
| R | replay current slide |
| L | Mini-Lab (fallback demo) |
| N | presenter view (second window; overlay from file://) |
| ? | help · Esc closes overlays |

Slide number is kept in the URL hash (`#5`).

## Content source
All code and numbers come from the real game project (`Core/FlightModel.cs`, `Core/AircraftState.cs`)
and were verified by compiling/running them in `verify/`: 88 bytes, 318→293, 62→67, throttle 0.80,
and the exact CS1620 / CS0177 / CS8332 texts. See `QA-REPORT.md`.

## Live URL
https://zanyardoit-cloud.github.io/ref-out-in-seminar/

## Files
- `src/` source (index.html, deck.css, deck.js)
- `dist/` static site + `seminar-offline.html`
- `verify/` the C# snippets that were compiled and run
- `DESIGN.md` `PLAN.md` `DECISIONS.md` `PROGRESS.md` `QA.md` `QA-REPORT.md` `README.md`