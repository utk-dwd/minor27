/**
 * heatmap.controller.ts - Heatmap API Endpoint
 *
 * Exposes GET /heatmap endpoint that returns an array of
 * heatmap data points for rendering on the frontend map.
 */

import { Controller, Get, Query } from '@nestjs/common';
import { HeatmapService } from './heatmap.service';
import { WeatherQueryDto } from '../weather/dto/weather-query.dto';

@Controller('heatmap')
export class HeatmapController {
  constructor(private readonly heatmapService: HeatmapService) {}

  @Get()
  getHeatmap(@Query() query: WeatherQueryDto) {
    return this.heatmapService.generateHeatmap(query.lat, query.lon, query.radius);
  }
}
