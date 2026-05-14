import { Module } from '@nestjs/common';
import { UhiController } from './uhi.controller';
import { UhiService } from './uhi.service';
import { WeatherService } from './weather.service';
import { OverpassService } from './overpass.service';
import { ImdService } from './imd.service';
import { DeepseekService } from './deepseek.service';
import { CacheService } from './cache.service';

@Module({
  controllers: [UhiController],
  providers: [UhiService, WeatherService, OverpassService, ImdService, DeepseekService, CacheService],
})
export class UhiModule {}
