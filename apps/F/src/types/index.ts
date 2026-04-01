/**
 * types/index.ts - Shared TypeScript Type Definitions
 *
 * Defines all interfaces used across the frontend application
 * for weather data, heatmap points, insight results, forecast,
 * historical annual means, and geolocation state.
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

export interface CoolingPathNode {
  lat: number;
  lon: number;
  temperature: number;
  priority: number;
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

export interface GeoLocation {
  lat: number;
  lon: number;
  name: string;
}

export type ViewName = 'heatmap' | 'urgency' | 'about' | 'resources';
