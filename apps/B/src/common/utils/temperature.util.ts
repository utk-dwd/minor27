/**
 * temperature.util.ts - Temperature Utility Functions
 *
 * Provides helper functions for temperature classification,
 * severity assessment, and unit conversion used across modules.
 */

export function classifySeverity(
  temperature: number,
): 'low' | 'moderate' | 'high' | 'extreme' {
  if (temperature >= 45) return 'extreme';
  if (temperature >= 38) return 'high';
  if (temperature >= 30) return 'moderate';
  return 'low';
}

export function celsiusToFahrenheit(celsius: number): number {
  return (celsius * 9) / 5 + 32;
}

export function calculateHeatIndex(
  temperature: number,
  humidity: number,
): number {
  // Simplified heat index calculation (Steadman's formula)
  if (temperature < 27) return temperature;

  const hi =
    -8.785 +
    1.611 * temperature +
    2.339 * humidity -
    0.146 * temperature * humidity -
    0.013 * temperature * temperature -
    0.016 * humidity * humidity +
    0.002 * temperature * temperature * humidity +
    0.001 * temperature * humidity * humidity -
    0.000004 * temperature * temperature * humidity * humidity;

  return Math.round(hi * 10) / 10;
}

export function addTemperatureVariation(
  baseTemp: number,
  distanceKm: number,
): number {
  // Simulate urban heat island: center is hotter, edges are cooler
  const urbanEffect = Math.max(0, 3 - distanceKm * 0.8);
  const randomVariation = (Math.random() - 0.5) * 2;
  return Math.round((baseTemp + urbanEffect + randomVariation) * 10) / 10;
}
