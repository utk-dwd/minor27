import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { CacheService } from './cache.service';
import { WeatherResponse } from './interfaces/uhi.interface';

const OWM_URL = 'https://api.openweathermap.org/data/2.5/weather';
const TTL = 10 * 60 * 1000;

@Injectable()
export class WeatherService {
  constructor(private readonly cache: CacheService) {}

  async getWeather(lat: number, lng: number): Promise<WeatherResponse> {
    const key = this.cache.weatherKey(lat, lng);
    const cached = this.cache.get<WeatherResponse>(key);
    if (cached) return cached;

    const apiKey = process.env.OWM_API_KEY;
    const { data } = await axios.get(OWM_URL, {
      params: { lat, lon: lng, units: 'metric', appid: apiKey },
    });

    const temp = data.main.temp;
    const humidity = data.main.humidity;
    const heatIndex = this.steadmanHeatIndex(temp, humidity);

    const result: WeatherResponse = { temp, humidity, heatIndex };
    this.cache.set(key, result, TTL);
    return result;
  }

  private steadmanHeatIndex(t: number, rh: number): number {
    if (t < 27) return t;
    const hi =
      -8.785 +
      1.611 * t +
      2.339 * rh -
      0.146 * t * rh -
      0.013 * t * t -
      0.016 * rh * rh +
      0.002 * t * t * rh +
      0.001 * t * rh * rh -
      0.000004 * t * t * rh * rh;
    return Math.round(hi * 10) / 10;
  }
}
