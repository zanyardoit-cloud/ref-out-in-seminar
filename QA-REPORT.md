# QA-REPORT.md

## C# verification (verify/, dotnet 8.0.428)
| snippet | claim on stage | measured | status |
|---|---|---|---|
| v1 | AircraftState = 88 bytes | Marshal.SizeOf=88, Unsafe.SizeOf=88 | PASS |
| v2 | by value: 318/62 unchanged; ref: 293/67 | "after by value: Fuel=318 Y=62" / "after ref: Fuel=293 Y=67" | PASS |
| v3 | throttle 0.55 + 0.25 → 0.80 | "throttle -> 0.80" | PASS |
| v4 | CS1620 / CS0177 / CS8332 verbatim | all three reproduced exactly from `dotnet build` | PASS (fails as designed) |

## Deck QA
- Zero console errors across a full keyboard walk of 13 slides (file:// origin).
- Memory Stage state machine verified: copy flips 318→293, caller stays 318; ref flips caller in place.
- Mini-Lab fallback: by value no-op, ref 318→293. PASS.
- Themes: night default, day on T. Quiz: 5 questions with per-answer misconception feedback.
- No benchmark/timing numbers anywhere; only live arithmetic (88 × calls).

## Blocking issues
None.

## Notes for presenter (not blockers)
- Presenter view from file:// uses the in-window overlay (BroadcastChannel needs an origin); on the deployed URL the second window works.
- QR is text on slide 13; graphical QR optional at deploy time.