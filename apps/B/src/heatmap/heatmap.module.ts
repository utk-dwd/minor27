/**
 * heatmap.module.ts - Heatmap Feature Module
 *
 * Encapsulates heatmap generation logic.
 * Imports WeatherModule to access real weather data for heatmap points.
 */

import { Module } from '@nestjs/common';
import { HeatmapController } from './heatmap.controller';
import { HeatmapService } from './heatmap.service';
import { WeatherModule } from '../weather/weather.module';

@Module({
  imports: [WeatherModule],
  controllers: [HeatmapController],
  providers: [HeatmapService],
  exports: [HeatmapService],
})
export class HeatmapModule {}
