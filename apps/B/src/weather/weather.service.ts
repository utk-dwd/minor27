/**
 * weather.service.ts - Weather Data Fetching Service
 *
 * Fetches current weather, hourly forecast, and historical annual
 * mean temperatures from Open-Meteo API (free, no key required).
 * Also provides helper methods to compute peak temperature time
 * from the hourly forecast data.
 */

import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import axios from 'axios';
import {
  WeatherData,
  HourlyForecast,
  AnnualMean,
} from '../common/interfaces/weather.interface';

const OPEN_METEO_FORECAST = 'https://api.open-meteo.com/v1/forecast';
const OPEN_METEO_ARCHIVE = 'https://archive-api.open-meteo.com/v1/archive';

@Injectable()
export class WeatherService {
  async getCurrentWeather(lat: number, lon: number): Promise<WeatherData> {
    try {
      const { data } = await axios.get(OPEN_METEO_FORECAST, {
        params: {
          latitude: lat,
          longitude: lon,
          current_weather: true,
          hourly: 'temperature_2m,relative_humidity_2m,wind_speed_10m',
          timezone: 'auto',
        },
      });

      const current = data.current_weather;

      return {
        latitude: data.latitude,
        longitude: data.longitude,
        temperature: current.temperature,
        humidity: data.hourly.relative_humidity_2m[0] ?? 50,
        windSpeed: current.windspeed,
        weatherCode: current.weathercode,
        time: current.time,
      };
    } catch {
      throw new HttpException(
        'Failed to fetch weather data from Open-Meteo',
        HttpStatus.BAD_GATEWAY,
      );
    }
  }

  async getHourlyForecast(lat: number, lon: number): Promise<HourlyForecast> {
    try {
      const { data } = await axios.get(OPEN_METEO_FORECAST, {
        params: {
          latitude: lat,
          longitude: lon,
          hourly: 'temperature_2m,relative_humidity_2m,wind_speed_10m',
          forecast_days: 2,
          timezone: 'auto',
        },
      });

      return {
        time: data.hourly.time,
        temperature: data.hourly.temperature_2m,
        humidity: data.hourly.relative_humidity_2m,
        windSpeed: data.hourly.wind_speed_10m,
      };
    } catch {
      throw new HttpException(
        'Failed to fetch hourly forecast',
        HttpStatus.BAD_GATEWAY,
      );
    }
  }

  async getHistoricalAnnual(lat: number, lon: number): Promise<AnnualMean[]> {
    const currentYear = new Date().getFullYear();
    const startYear = currentYear - 10;
    const endDate = `${currentYear - 1}-12-31`;
    const startDate = `${startYear}-01-01`;

    try {
      const { data } = await axios.get(OPEN_METEO_ARCHIVE, {
        params: {
          latitude: lat,
          longitude: lon,
          start_date: startDate,
          end_date: endDate,
          daily: 'temperature_2m_mean',
          timezone: 'auto',
        },
      });

      const dailyTemps: number[] = data.daily.temperature_2m_mean;
      const dailyTimes: string[] = data.daily.time;

      const yearlyTotals: Record<number, { sum: number; count: number }> = {};

      for (let i = 0; i < dailyTimes.length; i++) {
        if (dailyTemps[i] === null || dailyTemps[i] === undefined) continue;
        const year = parseInt(dailyTimes[i].substring(0, 4), 10);
        if (!yearlyTotals[year]) yearlyTotals[year] = { sum: 0, count: 0 };
        yearlyTotals[year].sum += dailyTemps[i];
        yearlyTotals[year].count++;
      }

      const overallSum = Object.values(yearlyTotals).reduce((s, y) => s + y.sum / y.count, 0);
      const overallMean = overallSum / Object.keys(yearlyTotals).length;

      return Object.entries(yearlyTotals)
        .map(([year, { sum, count }]) => ({
          year: parseInt(year, 10),
          value: Math.round(((sum / count) - overallMean) * 100) / 100,
        }))
        .sort((a, b) => a.year - b.year);
    } catch {
      throw new HttpException(
        'Failed to fetch historical data',
        HttpStatus.BAD_GATEWAY,
      );
    }
  }

  findPeakTime(forecast: HourlyForecast): string {
    const todayStr = new Date().toISOString().split('T')[0];
    let maxTemp = -Infinity;
    let peakIdx = 0;

    for (let i = 0; i < forecast.time.length; i++) {
      if (!forecast.time[i].startsWith(todayStr)) continue;
      if (forecast.temperature[i] > maxTemp) {
        maxTemp = forecast.temperature[i];
        peakIdx = i;
      }
    }

    const peakDate = new Date(forecast.time[peakIdx]);
    return peakDate.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  }
}
