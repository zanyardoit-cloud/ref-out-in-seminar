# DECISIONS.md — every ambiguous choice made on the fly, with the reason

1. **Theme default: Night.** The game is dark; a bright deck in a dark demo room is worse than the reverse. Day theme on `T` with the original print palette.
2. **Slides: 13** per the storyboard (the old deck had 12; the hook slide and landing quiz split content).
3. **Code font size on stage: 34px** (spec minimum 28px) — code lines were cut to <= 62 chars so one line never wraps.
4. **Memory Stage is SVG, not canvas**: steps must be seekable forward/backward; SVG nodes map 1:1 to timeline states and stay crisp at any scale.
5. **Quiz answers use aria-live, not alerts.**
6. **Presenter view via BroadcastChannel; fallback overlay** when the popup is blocked (file:// blocks BroadcastChannel in some browsers, so the overlay is the guaranteed path offline).
7. **PDF export**: generated with headless Chromium print (all steps revealed) — if the sandbox blocks it, ship the print stylesheet and note it in QA-REPORT.md.
8. **Arabic glosses**: one line, muted, `unicode-bidi: isolate`, IBM Plex Sans Arabic, only on slides 1, 3, 4-7 (mode slides), 12.
9. **Struct explanation (fix #1)**: added as a spoken line + a visible chip on slide 3 and a Q&A entry; not a whole new slide, the storyboard is fixed at 13.
10. **Comparison table (fix #2)** replaced with the corrected columns; "88 B vs 8 B" arithmetic shown live on slide 7 with a calls-per-frame slider (pure multiplication, no timings).