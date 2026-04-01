/**
 * weather.interface.ts - Shared Weather Type Definitions
 *
 * Defines TypeScript interfaces used across weather, heatmap,
 * and insights modules for type safety. Covers current weather,
 * forecasts, historical annual means, heatmap points, and
 * the enriched insight result with peakTime/heatIndex/riskLevel.
 */

export interface WeatherData {
  latitude: number;
  longitude: number;
  temperature: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
  time: string;
}

export interface HeatmapPoint {
  lat: number;
  lon: number;
  intensity: number;
  temperature: number;
}

export interface HourlyForecast {
  time: string[];
  temperature: number[];
  humidity: number[];
  windSpeed: number[];
}

export interface AnnualMean {
  year: number;
  value: number;
}

export interface InsightResult {
  severity: 'low' | 'moderate' | 'high' | 'extreme';
  currentTemperature: number;
  heatIndex: number;
  riskLevel: string;
  peakTime: string;
  shortTermActions: string[];
  longTermInterventions: string[];
  predictedTrend: string;
  optimalCoolingPath: CoolingPathNode[];
}

export interface CoolingPathNode {
  lat: number;
  lon: number;
  temperature: number;
  priority: number;
}
