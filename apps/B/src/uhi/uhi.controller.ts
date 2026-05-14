import { Controller, Get, Query } from '@nestjs/common';
import { UhiService } from './uhi.service';
import { GridQueryDto, InsightsQueryDto } from './dto/uhi-query.dto';

@Controller('uhi')
export class UhiController {
  constructor(private readonly uhiService: UhiService) {}

  @Get('grid')
  getGrid(@Query() query: GridQueryDto) {
    return this.uhiService.getGrid(query.lat, query.lng);
  }

  @Get('insights')
  getInsights(@Query() query: InsightsQueryDto) {
    return this.uhiService.getInsights(query.lat, query.lng);
  }
}
