/**
 * weather.module.ts - Weather Feature Module
 *
 * Encapsulates weather-related controller and service.
 * Exports WeatherService for use by other modules.
 */

import { Module } from '@nestjs/common';
import { WeatherController } from './weather.controller';
import { WeatherService } from './weather.service';

@Module({
  controllers: [WeatherController],
  providers: [WeatherService],
  exports: [WeatherService],
})
export class WeatherModule {}
