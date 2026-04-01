/**
 * insights.controller.ts - Insights API Endpoint
 *
 * Exposes GET /insights endpoint that returns AI-driven analysis
 * including severity, actions, trend predictions, and cooling paths.
 */

import { Controller, Get, Query } from '@nestjs/common';
import { InsightsService } from './insights.service';
import { WeatherQueryDto } from '../weather/dto/weather-query.dto';

@Controller('insights')
export class InsightsController {
  constructor(private readonly insightsService: InsightsService) {}

  @Get()
  getInsights(@Query() query: WeatherQueryDto) {
    return this.insightsService.getInsights(query.lat, query.lon);
  }
}
