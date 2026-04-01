/**
 * heatmap.service.ts - Heatmap Data Generation Service
 *
 * Generates a grid of heatmap points around a center coordinate.
 * Uses real weather data from WeatherService as the base temperature,
 * then applies urban heat island variation to create realistic spread.
 */

import { Injectable } from '@nestjs/common';
import { WeatherService } from '../weather/weather.service';
import { HeatmapPoint } from '../common/interfaces/weather.interface';
import { addTemperatureVariation } from '../common/utils/temperature.util';

const GRID_SIZE = 7;
const STEP_KM = 1.5;

@Injectable()
export class HeatmapService {
  constructor(private readonly weatherService: WeatherService) {}

  async generateHeatmap(
    lat: number,
    lon: number,
    radiusKm: number = 10,
  ): Promise<HeatmapPoint[]> {
    const weather = await this.weatherService.getCurrentWeather(lat, lon);
    const baseTemp = weather.temperature;

    const points: HeatmapPoint[] = [];
    const half = Math.floor(GRID_SIZE / 2);

    for (let i = -half; i <= half; i++) {
      for (let j = -half; j <= half; j++) {
        const pointLat = lat + (i * STEP_KM) / 111;
        const pointLon = lon + (j * STEP_KM) / (111 * Math.cos((lat * Math.PI) / 180));
        const distanceFromCenter = Math.sqrt(i * i + j * j) * STEP_KM;

        const temperature = addTemperatureVariation(baseTemp, distanceFromCenter);
        const intensity = Math.min(1, Math.max(0, (temperature - baseTemp + 5) / 10));

        points.push({
          lat: Math.round(pointLat * 10000) / 10000,
          lon: Math.round(pointLon * 10000) / 10000,
          intensity: Math.round(intensity * 100) / 100,
          temperature,
        });
      }
    }

    return points;
  }
}
