# PLAN.md — ref/out/in seminar web deck

## Phase 0 — Recon (done 2026-12-05)
- node v24.16.0, npm 11.13.0, git OK, gh logged in (zanyardoit-cloud), network OK.
- dotnet SDK 8.0.428 available at %LOCALAPPDATA%\Microsoft\dotnet.
- Game source: C:\Users\fdagf\OneDrive\Documents\Default Project\FlightSim-Seminar (read-only for this task).
  Real code already verified in prior work: AircraftState = 88 bytes (Marshal.SizeOf + Unsafe.SizeOf),
  BurnFuel demo run: 318 -> 293, 62 -> 67; throttle 0.55+0.25 -> 0.80; landing grade Nice landing/250.
  Compiler errors CS1620, CS0177, CS8332 captured verbatim from dotnet build output.

## Decisions (see DECISIONS.md)
- Build in D:\temp\ref-out-in-seminar, deploy via GitHub Pages to zanyardoit-cloud.
- Verify snippets in /verify with dotnet; failing snippets must fail with the shown code.
- Single-file offline build: dist/seminar-offline.html with fonts + JS + SVG inlined.
- No benchmark figures anywhere. Only live arithmetic (bytes copied = size x calls).

## Phases
1. PLAN.md (this file). DONE
2. DESIGN.md with tokens, grid, wireframes, motion rules. self-critique.
3. Engine: stage scaling, router+steps, keyboard map, themes (night/day), overview, presenter view, reduced-motion.
4. Slides 1-13 + components: Memory Stage, Step Debugger, Predict-first, Crash Reports, Decision cockpit, Mini-Lab, runway bar.
5. Words: Arabic glosses, Iraqi-Arabic speaker notes (Say/Do/Time/If asked), QA.md (12+ questions), README.md.
6. QA: esbuild bundle, open from file://, keyboard walk, 3 viewport sizes via embedded browser, zero console errors, contact sheet.
7. Build: dist/ + seminar-offline.html + seminar.pdf (print via browser print).
8. Deploy: gh repo ref-out-in-seminar, GitHub Pages, load live URL.

## Deliverables
src/ dist/ assets/ verify/ DESIGN.md PLAN.md DECISIONS.md PROGRESS.md QA.md QA-REPORT.md README.md DEPLOY.md