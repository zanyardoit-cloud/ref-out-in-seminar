# DESIGN.md — tokens, grid, wireframes, motion rules

## Concept
One flight, four ways to hand over the controls. The deck looks like the Flight Line cockpit:
dark instrument panel, amber = "you are here", mode colors never change meaning.

## Tokens (CSS variables)
Night (default):
  --night #101318  --panel #1A1D22  --line #2C313A  --text #EEF0F2  --muted #9AA3AE
  --amber #E5A04B  (accent: current step / line / PC marker. NEVER a mode.)
  modes: --value #9A9A94  --ref #E0605B  --out #5FB07A  --in #5B9BD0
Day (key T):
  --night #F8F6F1  --panel #FFFFFF  --line #D8D5CC  --text #2A2A28  --muted #6B6B66
  --amber #B0722A (darkened for contrast on paper)
  modes (original print values): --value #6B6B66  --ref #A33B3B  --out #4F6F52  --in #3E5C76

Type: B612 (body/headlines), B612 Mono (code/readouts), IBM Plex Sans Arabic (glosses, RTL, isolate).
Sizes @1920x1080: headline 96-128px, body 40px, code 34px, min anywhere 28px. Gloss 30px.
Line length <= 70 chars. Safe margin 96px.

## Layout grid
1920x1080 stage, 96px margins, 12-col grid (144px cols). Letterboxed scale via transform.
Two zones: header band (title + runway progress), content zone (one hero visual + <= 12 words).

## Mode identity (SVG icons, 2px stroke, used everywhere)
value: photocopier + sheet coming out — نسخة مصوّرة
ref:   bank passbook — دفتر الحساب الأصلي
out:   blank form with empty fields — استمارة تُملأ
in:    book behind glass — كتاب للقراءة فقط

## Wireframes (ASCII)
S1 cold open:
  [ title 96px ][sub]            [4 mode icons row, light up]
  ---- runway bar starts ----
S2 hook:
  typed line: int.TryParse("750", out int score)
  packets fly: CALLER -> CALLEE (dots), counter "thousands / second"
S3 four ways: 2x2 mode cards (icon + metaphor + gloss + struct chip)
S4-7 Memory Stage (signature):
  [ code panel w/ amber PC marker ][ memory stage SVG ]
  [ counter chip: "88 bytes copied" / "8 bytes passed" ]
  steps: 1 setup, 2 action, 3 result — arrow keys step
S8 split: two code blocks + Predict-first (318/293/268) reveal
S9 crash reports: 3 mini-IDE blocks, squiggle draws, fix types in
S10 decision cockpit: 3 yes/no questions -> mode lights + corrected table
S11 live demo: big cheat sheet + ALT-TAB cue + backup video/minilab
S12 landing quiz: 5 questions, instant feedback, score; last = Fuel
S13 debrief: 4 locked color cards + QR + Questions?

## Motion rules
- Animate transform / opacity / clip-path only. Web Animations API, seekable.
- Every animation shows a state change: copy made, value flips, chip travels, write bounces.
- No fade-up on every element. One boldness per slide: the Memory Stage.
- prefers-reduced-motion: instant state changes + short cross-fades.
- Timeline controller per slide: step forward/back (arrows), R replay, all states idempotent.

## Anti-AI-template rules
No cream+serif default look. No identical rounded cards w/ same shadow. No tracked all-caps
eyebrows on every title. No single accented word in a headline. No numbered badges unless a
true sequence (quiz questions qualify; slides do not).