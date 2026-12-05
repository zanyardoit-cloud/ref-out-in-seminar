namespace FlightSim.Core;

/// <summary>Full aircraft state — deliberately large (88 bytes, per Marshal.SizeOf) so `in` has a reason to exist.</summary>
public struct AircraftState
{
    // position / motion (SI, y-up)
    public double X, Y;
    public double Distance;      // metres flown
    public double MaxAlt;
    public float Vx, Vy;         // m/s
    public float Pitch;          // rad, + = nose up
    public float Throttle;       // 0..1
    // mass properties
    public float Mass;           // kg
    public float WingArea;       // m^2
    public float MaxThrust;      // N
    public float Fuel;           // kg
    // telemetry the instruments read every frame
    public float AoA;            // rad, last computed
    public float Vs;             // smoothed vertical speed m/s
    public float Rpm;
    public float EngineTemp;     // deg C
    public float GLoad;
}

public readonly struct Wind
{
    public Wind(float vx, float vy) { Vx = vx; Vy = vy; }
    public float Vx { get; }
    public float Vy { get; }
}

public readonly struct Forces
{
    public Forces(float lift, float drag, float thrust) { Lift = lift; Drag = drag; Thrust = thrust; }
    public float Lift { get; }
    public float Drag { get; }
    public float Thrust { get; }
}