using FlightSim.Core;
var demo = new AircraftState { Fuel = 318f, Y = 62 };
FlightModel.BurnFuelByValue(demo);
Console.WriteLine($"after by value: Fuel={demo.Fuel} Y={demo.Y}");
FlightModel.BurnFuel(ref demo);
Console.WriteLine($"after ref:      Fuel={demo.Fuel} Y={demo.Y}");
