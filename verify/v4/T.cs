using FlightSim.Core;
public static class T
{
    public static void E1(ref float throttle, float delta) { throttle += delta; }
    public static void MissingRef() { float t = 0.5f; E1(t, 0.25f); }
    public static void E2(float sink, out string grade) { if (sink < 2.0f) { grade = "Nice"; return; } }
    public static void E3(in AircraftState s) { s.Throttle = 0.9f; }
}
