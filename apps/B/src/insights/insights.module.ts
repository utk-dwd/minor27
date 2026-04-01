/**
 * insights.module.ts - Insights Feature Module
 *
 * Encapsulates AI-driven insights generation.
 * Imports WeatherModule and HeatmapModule for data access.
 */

import { Module } from '@nestjs/common';
import { InsightsController } from './insights.controller';
import { InsightsService } from './insights.service';
import { WeatherModule } from '../weather/weather.module';
import { HeatmapModule } from '../heatmap/heatmap.module';

@Module({
  imports: [WeatherModule, HeatmapModule],
  controllers: [InsightsController],
  providers: [InsightsService],
})
export class InsightsModule {}
