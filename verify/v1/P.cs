using System; using System.Runtime.CompilerServices; using System.Runtime.InteropServices; using FlightSim.Core;
Console.WriteLine($"Marshal={Marshal.SizeOf<AircraftState>()} Unsafe={Unsafe.SizeOf<AircraftState>()}");
