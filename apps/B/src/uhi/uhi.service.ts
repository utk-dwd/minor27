import { Injectable } from '@nestjs/common';
import { WeatherService } from './weather.service';
import { OverpassService } from './overpass.service';
import { ImdService } from './imd.service';
import { generateGrid } from './grid.util';
import { GridResponse, InsightResponse, UhiContext } from './interfaces/uhi.interface';
import { DeepseekService } from './deepseek.service';

@Injectable()
export class UhiService {
  constructor(
    private readonly weatherService: WeatherService,
    private readonly overpassService: OverpassService,
    private readonly imdService: ImdService,
    private readonly deepseekService: DeepseekService,
  ) {}

  async getGrid(lat: number, lng: number): Promise<GridResponse> {
    const [weather, features] = await Promise.all([
      this.weatherService.getWeather(lat, lng),
      this.overpassService.fetchFeatures(lat, lng),
    ]);

    const { cells, bbox } = generateGrid(lat, lng, features, weather.temp);

    return {
      gridSize: 20,
      bbox,
      baseTemp: weather.temp,
      heatIndex: weather.heatIndex,
      cells,
    };
  }

  async getInsights(lat: number, lng: number): Promise<InsightResponse> {
    const [weather, features, imdData] = await Promise.all([
      this.weatherService.getWeather(lat, lng),
      this.overpassService.fetchFeatures(lat, lng),
      this.imdService.fetchImdData(lat, lng),
    ]);

    const { cells } = generateGrid(lat, lng, features, weather.temp);

    const uhis = cells.map((c) => c.uhi);
    const uhiMin = Math.min(...uhis);
    const uhiMax = Math.max(...uhis);
    const uhiAvg = uhis.reduce((s, v) => s + v, 0) / uhis.length;
    const hotCellPct = cells.filter((c) => c.uhi > 0.7).length / cells.length;

    const context: UhiContext = {
      baseTemp: weather.temp,
      heatIndex: weather.heatIndex,
      streetCount: features.streets.length,
      buildingCount: features.buildings.length,
      greenCount: features.green.length,
      waterCount: features.water.length,
      uhiMin: Math.round(uhiMin * 1000) / 1000,
      uhiMax: Math.round(uhiMax * 1000) / 1000,
      uhiAvg: Math.round(uhiAvg * 1000) / 1000,
      hotCellPct: Math.round(hotCellPct * 1000) / 1000,
      gridSize: 20,
      bboxKm: 1,
      imd: imdData
        ? {
            sunrise: imdData.sunMoon?.sunrise ?? null,
            sunset: imdData.sunMoon?.sunset ?? null,
            heatWarning: imdData.districtWarning?.heatWarning ?? null,
            warningColor: imdData.districtWarning?.warningColor ?? null,
          }
        : null,
    };

    const analysis = await this.deepseekService.analyze(context);
    return { analysis, meta: context };
  }
}
