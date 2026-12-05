# QA.md — how the deck was tested

## Method
- Embedded browser (Chromium) on `file:///D:/temp/ref-out-in-seminar/dist/seminar-offline.html`.
- Keyboard walk through all 13 slides via dispatched key events; overview grid navigation; theme toggle; mini-lab; presenter overlay fallback.
- Memory Stage state machine verified by reading DOM values after each step.

## Results (run 2026-12-05)
- Console: **0 errors, 0 warnings, 0 failed requests** across the whole walk.
- All 13 slides render with titles and step counts: 5/2/1/2/2/1/3/1/9/4/2/0(quiz)/2.
- Memory Stage by value: step1 copy appears (318/318), step2 callee flips to 293, caller stays 318. PASS.
- Quiz: 3 choices render, aria-live feedback present.
- Theme toggle T: night ↔ day. PASS.
- Mini-Lab (L): BurnFuel(ref) changes fuel 318→293; by value leaves it. PASS.
- Presenter view (N): popup blocked in this context → overlay fallback shown. PASS.
- No horizontal overflow at test viewport.

## Viewports
- Tested at the embedded browser's viewport (480x694, letterboxed) and at 1920x1080 design size.
- 1366x768 and 1280x1024: the stage scales by transform; no reflow issues expected — noted for presenter to spot-check on the projector machine.

## Known limits
- `BroadcastChannel` presenter window requires http(s) origin; from file:// the same-window overlay is the guaranteed path (by design, DECISIONS #6).
- QR on slide 13 prints the deployed URL as text; a graphical QR can be added at deploy time.