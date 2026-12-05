namespace FlightSim.Core;

/// <summary>
/// The three parameter forms under test, side by side in one hot loop:
///   ComputeForces(in ...)  — reads the 88-byte state, cannot write it
///   Integrate(ref ...)     — writes the caller's real state
///   GetInstruments(out ...) — produces 8 results the caller must receive
/// </summary>
public static class FlightModel
{
    const float Rho = 1.225f;      // air density kg/m^3
    const float G = 9.81f;
    const float Cl0 = 0.12f;
    const float ClAlpha = 5.0f;    // per rad
    const float Cd0 = 0.025f;
    const float KInduced = 0.055f;

    /// <summary>in: read-only view of the big struct — no copy, no accidental writes (CS8332).</summary>
    public static void ComputeForces(in AircraftState s, in Wind w, out float lift, out float drag, out float thrust)
    {
        float rvx = s.Vx - w.Vx;
        float rvy = s.Vy - w.Vy;
        float q = 0.5f * Rho * (rvx * rvx + rvy * rvy);

        float aoa = s.Pitch - MathF.Atan2(rvy, rvx);
        float cl = Math.Clamp(Cl0 + ClAlpha * aoa, -1.4f, 1.4f);
        float cd = Cd0 + KInduced * cl * cl;

        lift = q * s.WingArea * cl;
        drag = q * s.WingArea * cd;
        thrust = s.Throttle * s.MaxThrust;
    }

    /// <summary>ref: mutates the caller's actual state — the plane only moves because of this.</summary>
    public static void Integrate(ref AircraftState s, in Forces f, in Wind w, float dt)
    {
        float rvx = s.Vx - w.Vx;
        float rvy = s.Vy - w.Vy;
        float speed = MathF.Sqrt(rvx * rvx + rvy * rvy);
        float theta = speed > 0.5f ? MathF.Atan2(rvy, rvx) : s.Pitch;
        float st = MathF.Sin(theta), ct = MathF.Cos(theta);

        // thrust along nose, lift ⊥ airflow, drag ∥ -airflow, gravity down
        float ax = (f.Thrust * MathF.Cos(s.Pitch) - f.Lift * st - f.Drag * ct) / s.Mass;
        float ay = (f.Thrust * MathF.Sin(s.Pitch) + f.Lift * ct - f.Drag * st) / s.Mass - G;

        s.Vx += ax * dt;
        s.Vy += ay * dt;
        s.X += s.Vx * dt;
        s.Y += s.Vy * dt;

        if (s.Y <= 0)
        {
            s.Y = 0;
            if (s.Vy < 0) s.Vy = 0;
            s.Vx *= MathF.Max(0f, 1f - 0.35f * dt);          // rolling friction
            if (s.Throttle < 0.05f && MathF.Abs(s.Vx) < 0.4f) s.Vx = 0;
            s.Pitch = Math.Clamp(s.Pitch, -0.03f, 0.30f);     // wheel stops the nose
        }

        // telemetry
        s.AoA = s.Pitch - theta;
        if (s.AoA > MathF.PI / 2) s.AoA -= MathF.PI;      // parked into a tailwind reads 180° — fold it
        else if (s.AoA < -MathF.PI / 2) s.AoA += MathF.PI;
        s.Vs += (s.Vy - s.Vs) * MathF.Min(1f, 4f * dt);
        s.Rpm += ((700f + s.Throttle * 5300f) - s.Rpm) * MathF.Min(1f, 3f * dt);
        s.EngineTemp += ((90f + s.Throttle * 430f) - s.EngineTemp) * MathF.Min(1f, 0.6f * dt);
        s.GLoad += (f.Lift / (s.Mass * G) - s.GLoad) * MathF.Min(1f, 6f * dt);
        s.Fuel = MathF.Max(0f, s.Fuel - s.Throttle * 0.12f * dt);

        double d = Math.Sqrt(s.Vx * s.Vx + s.Vy * s.Vy) * dt;
        s.Distance += d;
        if (s.Y > s.MaxAlt) s.MaxAlt = s.Y;
    }

    /// <summary>out: eight readings produced by one call — the caller must accept every one.</summary>
    public static void GetInstruments(in AircraftState s,
        out float altM, out float spdKmh, out float vsMs, out float thrPct,
        out float fuelKg, out float gLoad, out float rpm, out float tempC)
    {
        altM = (float)s.Y;
        spdKmh = MathF.Sqrt(s.Vx * s.Vx + s.Vy * s.Vy) * 3.6f;
        vsMs = s.Vs;
        thrPct = s.Throttle * 100f;
        fuelKg = s.Fuel;
        gLoad = s.GLoad;
        rpm = s.Rpm;
        tempC = s.EngineTemp;
    }

    // ---- the copy demo (V key) ----
    public static void BurnFuelByValue(AircraftState s) { s.Fuel -= 25f; s.Y += 5; }   // edits a COPY only
    public static void BurnFuel(ref AircraftState s) { s.Fuel -= 25f; s.Y += 5; }       // edits the real state
}
