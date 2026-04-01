/**
 * insights.service.ts - AI-Driven Insights Generation Service
 *
 * Analyzes weather and heatmap data to produce actionable insights.
 * Returns enriched results including heat index, risk level, peak
 * temperature time, severity-based action recommendations, trend
 * prediction, and Dijkstra-inspired cooling intervention paths.
 */

import { Injectable } from '@nestjs/common';
import { WeatherService } from '../weather/weather.service';
import { HeatmapService } from '../heatmap/heatmap.service';
import {
  InsightResult,
  CoolingPathNode,
  HeatmapPoint,
} from '../common/interfaces/weather.interface';
import {
  classifySeverity,
  calculateHeatIndex,
} from '../common/utils/temperature.util';

@Injectable()
export class InsightsService {
  constructor(
    private readonly weatherService: WeatherService,
    private readonly heatmapService: HeatmapService,
  ) {}

  async getInsights(lat: number, lon: number): Promise<InsightResult> {
    const [weather, heatmapPoints, forecast] = await Promise.all([
      this.weatherService.getCurrentWeather(lat, lon),
      this.heatmapService.generateHeatmap(lat, lon),
      this.weatherService.getHourlyForecast(lat, lon),
    ]);

    const severity = classifySeverity(weather.temperature);
    const heatIndex = calculateHeatIndex(weather.temperature, weather.humidity);
    const riskLevel = this.computeRiskLevel(weather.temperature, heatmapPoints);
    const peakTime = this.weatherService.findPeakTime(forecast);
    const shortTermActions = this.getShortTermActions(severity);
    const longTermInterventions = this.getLongTermInterventions(severity);
    const predictedTrend = this.predictTrend(forecast.temperature);
    const optimalCoolingPath = this.findCoolingPath(heatmapPoints);

    return {
      severity,
      currentTemperature: weather.temperature,
      heatIndex,
      riskLevel,
      peakTime,
      shortTermActions,
      longTermInterventions,
      predictedTrend,
      optimalCoolingPath,
    };
  }

  private computeRiskLevel(
    centerTemp: number,
    points: HeatmapPoint[],
  ): string {
    if (points.length === 0) return '+ 0°C';
    const avgTemp =
      points.reduce((sum, p) => sum + p.temperature, 0) / points.length;
    const diff = Math.round((centerTemp - avgTemp) * 10) / 10;
    const sign = diff >= 0 ? '+' : '';
    return `${sign} ${diff}°C`;
  }

  private getShortTermActions(severity: string): string[] {
    const base = ['Stay hydrated — drink water regularly'];

    const actions: Record<string, string[]> = {
      low: [...base, 'Enjoy outdoor activities with normal precautions'],
      moderate: [
        ...base,
        'Seek shade during peak hours (12PM–3PM)',
        'Wear light-colored, loose clothing',
      ],
      high: [
        ...base,
        'Avoid outdoor exertion between 11AM–4PM',
        'Use cooling centers or air-conditioned spaces',
        'Apply sunscreen SPF 30+ if going outside',
      ],
      extreme: [
        ...base,
        'Stay indoors — avoid all non-essential outdoor activity',
        'Check on elderly neighbors and vulnerable persons',
        'Keep windows closed during peak heat, open at night',
        'Use wet towels on pulse points for emergency cooling',
      ],
    };

    return actions[severity] || base;
  }

  private getLongTermInterventions(severity: string): string[] {
    const base = ['Plant shade trees along streets and public areas'];

    const interventions: Record<string, string[]> = {
      low: [...base, 'Maintain existing green cover'],
      moderate: [
        ...base,
        'Install cool/reflective roofing materials',
        'Expand public park areas in dense zones',
      ],
      high: [
        ...base,
        'Deploy urban green corridors connecting parks',
        'Implement permeable pavement in parking lots',
        'Install misting systems in public gathering areas',
      ],
      extreme: [
        ...base,
        'Mandate cool-roof policies for new constructions',
        'Build shaded pedestrian walkways in commercial zones',
        'Create urban water features (fountains, shallow pools)',
        'Retrofit buildings with green walls and rooftop gardens',
      ],
    };

    return interventions[severity] || base;
  }

  private predictTrend(temperatures: number[]): string {
    if (temperatures.length < 12) return 'Insufficient data for trend analysis';

    const next6h = temperatures.slice(0, 6);
    const following6h = temperatures.slice(6, 12);

    const avgNow = next6h.reduce((a, b) => a + b, 0) / next6h.length;
    const avgLater =
      following6h.reduce((a, b) => a + b, 0) / following6h.length;
    const diff = avgLater - avgNow;

    if (diff > 2)
      return `Temperature rising — expected +${diff.toFixed(1)}°C over next 12h`;
    if (diff < -2)
      return `Temperature cooling — expected ${diff.toFixed(1)}°C over next 12h`;
    return 'Temperature stable — minimal change expected over next 12h';
  }

  /**
   * Simplified Dijkstra-inspired pathfinding.
   * Finds the path through heatmap points prioritizing the
   * coolest zones for intervention route planning.
   */
  private findCoolingPath(points: HeatmapPoint[]): CoolingPathNode[] {
    const sorted = [...points].sort((a, b) => a.temperature - b.temperature);
    return sorted.slice(0, 5).map((point, index) => ({
      lat: point.lat,
      lon: point.lon,
      temperature: point.temperature,
      priority: index + 1,
    }));
  }
}
