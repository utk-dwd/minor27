/**
 * hooks/useWeatherData.ts - Complete Data Fetching Hook
 *
 * Fetches weather, heatmap, insights, forecast, and historical
 * data from the backend whenever the target location changes.
 * Manages loading and error state for the entire data pipeline.
 * Also performs reverse geocoding to resolve the locality name.
 */

import { useState, useEffect, useRef } from 'react';
import {
  WeatherData,
  HeatmapPoint,
  InsightResult,
  HourlyForecast,
  AnnualMean,
} from '../types';
import {
  fetchWeather,
  fetchHeatmap,
  fetchInsights,
  fetchForecast,
  fetchHistorical,
  reverseGeocode,
} from '../services/api';

export interface DashboardState {
  weather: WeatherData | null;
  heatmap: HeatmapPoint[];
  insights: InsightResult | null;
  forecast: HourlyForecast | null;
  historical: AnnualMean[];
  localityName: string;
  loading: boolean;
  error: string | null;
}

export function useWeatherData(lat: number, lon: number) {
  const [state, setState] = useState<DashboardState>({
    weather: null,
    heatmap: [],
    insights: null,
    forecast: null,
    historical: [],
    localityName: '',
    loading: false,
    error: null,
  });

  const requestRef = useRef(0);

  useEffect(() => {
    const requestId = ++requestRef.current;

    async function load() {
      setState((prev) => ({ ...prev, loading: true, error: null }));

      try {
        const [weather, heatmap, insights, forecast, historical, localityName] =
          await Promise.all([
            fetchWeather(lat, lon),
            fetchHeatmap(lat, lon),
            fetchInsights(lat, lon),
            fetchForecast(lat, lon),
            fetchHistorical(lat, lon).catch(() => []),
            reverseGeocode(lat, lon),
          ]);

        if (requestId !== requestRef.current) return;

        setState({
          weather,
          heatmap,
          insights,
          forecast,
          historical,
          localityName,
          loading: false,
          error: null,
        });
      } catch (err) {
        if (requestId !== requestRef.current) return;
        setState((prev) => ({
          ...prev,
          loading: false,
          error: err instanceof Error ? err.message : 'Failed to load data',
        }));
      }
    }

    load();
  }, [lat, lon]);

  return state;
}
