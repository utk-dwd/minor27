/**
 * weather.controller.ts - Weather API Endpoints
 *
 * Exposes GET /weather/current, GET /weather/forecast, and
 * GET /weather/historical endpoints. Accepts lat/lon query
 * params, delegates to WeatherService.
 */

import { Controller, Get, Query } from '@nestjs/common';
import { WeatherService } from './weather.service';
import { WeatherQueryDto } from './dto/weather-query.dto';

@Controller('weather')
export class WeatherController {
  constructor(private readonly weatherService: WeatherService) {}

  @Get('current')
  getCurrent(@Query() query: WeatherQueryDto) {
    return this.weatherService.getCurrentWeather(query.lat, query.lon);
  }

  @Get('forecast')
  getForecast(@Query() query: WeatherQueryDto) {
    return this.weatherService.getHourlyForecast(query.lat, query.lon);
  }

  @Get('historical')
  getHistorical(@Query() query: WeatherQueryDto) {
    return this.weatherService.getHistoricalAnnual(query.lat, query.lon);
  }
}
