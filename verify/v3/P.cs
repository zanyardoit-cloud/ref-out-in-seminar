using System;
float throttle = 0.55f;
throttle = Math.Clamp(throttle + 0.25f, 0f, 1f);
Console.WriteLine($"throttle -> {throttle:F2}");
