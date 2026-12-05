# verify/ — every C# snippet shown on stage, compiled with dotnet 8.0.428.
# Good snippets must build; failing snippets must fail with the EXACT error code shown.

## v1 struct-size.cs — the 88-byte claim
Uses the real FlightSim.Core.AircraftState (copied layout-identical fields).
Marshal.SizeOf + Unsafe.SizeOf both print 88.  RESULT: PASS, output 88.

## v2 burn-demo.cs — 318 -> 293, 62 -> 67
BurnFuelByValue(demo) then BurnFuel(ref demo) on { Fuel=318, Y=62 }.
RESULT: PASS, prints Fuel=293 Y=67.

## v3 throttle-demo.cs — 0.55 + 0.25 clamp
RESULT: PASS, prints 0.80.

## v4 errors.cs — the three compiler errors
CS1620, CS0177, CS8332 — captured verbatim from `dotnet build` output:
  error CS1620: Argument 1 must be passed with the 'ref' keyword
  error CS0177: The out parameter 'grade' must be assigned to before control leaves the current method
  error CS8332: Cannot assign to a member of variable 's' or use it as the right hand side of a ref assignment because it is a readonly variable
RESULT: PASS (the project fails to build, which is the point; codes match the slides exactly).