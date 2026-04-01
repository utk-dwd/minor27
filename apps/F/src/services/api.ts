/**
 * services/api.ts - Backend API Client
 *
 * Centralized HTTP client for all backend communication.
 * Provides functions for weather, heatmap, insights, forecast,
 * and historical data. Also includes Nominatim reverse geocoding
 * for resolving coordinates to place names.
 */

import {
  WeatherData,
  HeatmapPoint,
  InsightResult,
  HourlyForecast,
  AnnualMean,
} from '../types';

const BASE = '/api';

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export function fetchWeather(lat: number, lon: number): Promise<WeatherData> {
  return fetchJson(`${BASE}/weather/current?lat=${lat}&lon=${lon}`);
}

export function fetchHeatmap(lat: number, lon: number): Promise<HeatmapPoint[]> {
  return fetchJson(`${BASE}/heatmap?lat=${lat}&lon=${lon}`);
}

export function fetchInsights(lat: number, lon: number): Promise<InsightResult> {
  return fetchJson(`${BASE}/insights?lat=${lat}&lon=${lon}`);
}

export function fetchForecast(lat: number, lon: number): Promise<HourlyForecast> {
  return fetchJson(`${BASE}/weather/forecast?lat=${lat}&lon=${lon}`);
}

export function fetchHistorical(lat: number, lon: number): Promise<AnnualMean[]> {
  return fetchJson(`${BASE}/weather/historical?lat=${lat}&lon=${lon}`);
}

export async function reverseGeocode(
  lat: number,
  lon: number,
): Promise<string> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`,
    );
    const data = await res.json();
    if (data.address) {
      return (
        data.address.suburb ||
        data.address.neighbourhood ||
        data.address.city ||
        data.address.town ||
        data.address.village ||
        data.display_name.split(',')[0]
      );
    }
    return `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
  } catch {
    return `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
  }
}

export async function forwardGeocode(
  query: string,
): Promise<{ lat: number; lon: number; name: string } | null> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1`,
    );
    const data = await res.json();
    if (data.length > 0) {
      return {
        lat: parseFloat(data[0].lat),
        lon: parseFloat(data[0].lon),
        name: data[0].display_name.split(',')[0],
      };
    }
    return null;
  } catch {
    return null;
  }
}
