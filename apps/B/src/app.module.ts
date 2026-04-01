/**
 * app.module.ts - Root Application Module
 *
 * Registers all feature modules (Weather, Heatmap, Insights)
 * and loads environment configuration globally.
 */

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { WeatherModule } from './weather/weather.module';
import { HeatmapModule } from './heatmap/heatmap.module';
import { InsightsModule } from './insights/insights.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    WeatherModule,
    HeatmapModule,
    InsightsModule,
  ],
})
export class AppModule {}
