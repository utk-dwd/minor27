/**
 * weather-query.dto.ts - Weather Query Data Transfer Object
 *
 * Validates incoming request parameters for weather endpoints.
 * Ensures latitude and longitude are valid numbers.
 */

import { IsNumber, IsOptional, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class WeatherQueryDto {
  @Type(() => Number)
  @IsNumber()
  @Min(-90)
  @Max(90)
  lat: number;

  @Type(() => Number)
  @IsNumber()
  @Min(-180)
  @Max(180)
  lon: number;

  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  @Min(1)
  @Max(50)
  radius?: number = 10;
}
