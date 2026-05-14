import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { CacheService } from './cache.service';
import { lookupDistrictId } from './district-mapping';

const IMD_BASE = 'https://api.imd.gov.in/api/v1';
const TTL = 30 * 60 * 1000;

interface SunMoonData {
  sunrise: string;
  sunset: string;
}

interface DistrictWarning {
  heatWarning: string | null;
  warningColor: string | null;
}

export interface ImdResult {
  sunMoon: SunMoonData | null;
  districtWarning: DistrictWarning | null;
}

const WARNING_COLORS: Record<string, string> = {
  '1': '#7cfc00',
  '2': '#ffff00',
  '3': '#ffa500',
  '4': '#FF0000',
};

const HEAT_CODES: Record<string, string> = {
  '9': 'Heat Wave',
  '10': 'Hot Day',
  '11': 'Warm Night',
};

@Injectable()
export class ImdService {
  private readonly logger = new Logger(ImdService.name);

  constructor(private readonly cache: CacheService) {}

  async fetchImdData(lat: number, lng: number): Promise<ImdResult> {
    const key = `imd:${Math.round(lat * 1000) / 1000}:${Math.round(lng * 1000) / 1000}`;
    const cached = this.cache.get<ImdResult>(key);
    if (cached) return cached;

    const [sunMoon, districtWarning] = await Promise.allSettled([
      this.getSunMoon(lat, lng),
      this.getDistrictWarnings(lat, lng),
    ]);

    const result: ImdResult = {
      sunMoon: sunMoon.status === 'fulfilled' ? sunMoon.value : null,
      districtWarning:
        districtWarning.status === 'fulfilled' ? districtWarning.value : null,
    };

    this.cache.set(key, result, TTL);
    return result;
  }

  private async getSunMoon(lat: number, lng: number): Promise<SunMoonData | null> {
    const apiKey = process.env.IMD_API_KEY;
    if (!apiKey) {
      this.logger.warn('No IMD_API_KEY set, skipping sun/moon');
      return null;
    }

    try {
      const { data } = await axios.get(`${IMD_BASE}/sunmoon`, {
        params: { lat, lon: lng },
        headers: { 'x-api-key': apiKey },
        timeout: 10000,
      });

      if (data?.data?.[0]) {
        return {
          sunrise: data.data[0].sunrise,
          sunset: data.data[0].sunset,
        };
      }
      return null;
    } catch (err) {
      this.logger.warn(`IMD sun/moon failed: ${(err as Error).message}`);
      return null;
    }
  }

  private async getDistrictWarnings(
    lat: number,
    lng: number,
  ): Promise<DistrictWarning | null> {
    const apiKey = process.env.IMD_API_KEY;
    if (!apiKey) {
      this.logger.warn('No IMD_API_KEY set, skipping district warnings');
      return null;
    }

    try {
      const districtName = await this.getDistrictName(lat, lng);
      if (!districtName) return null;

      const districtId = lookupDistrictId(districtName);
      if (!districtId) {
        this.logger.warn(`No IMD district ID found for "${districtName}"`);
        return null;
      }

      const { data } = await axios.get(`${IMD_BASE}/districtwarning`, {
        params: { id: districtId },
        headers: { 'x-api-key': apiKey },
        timeout: 10000,
      });

      const warning = Array.isArray(data) ? data[0] : data;
      if (!warning) return null;

      const day1Warnings = (warning.Day_1 || '').toString();
      const day1Color = warning.Day1_Color?.toString();

      const heatMatch = Object.entries(HEAT_CODES).find(([code]) =>
        day1Warnings.includes(code),
      );

      if (heatMatch) {
        return {
          heatWarning: `Day 1: ${heatMatch[1]}`,
          warningColor: WARNING_COLORS[day1Color || ''] || null,
        };
      }

      if (day1Color && WARNING_COLORS[day1Color]) {
        return {
          heatWarning: `Day 1 warning level ${day1Color}`,
          warningColor: WARNING_COLORS[day1Color],
        };
      }

      return { heatWarning: 'No heat-related warning', warningColor: WARNING_COLORS['1'] };
    } catch (err) {
      this.logger.warn(`IMD district warnings failed: ${(err as Error).message}`);
      return null;
    }
  }

  private async getDistrictName(
    lat: number,
    lng: number,
  ): Promise<string | null> {
    try {
      const { data } = await axios.get(
        'https://nominatim.openstreetmap.org/reverse',
        {
          params: { lat, lon: lng, format: 'json' },
          timeout: 5000,
          headers: { 'User-Agent': 'UHI-Prototype/1.0' },
        },
      );

      const addr = data?.address || {};
      return (
        addr.state_district ||
        addr.county ||
        addr.district ||
        addr.city ||
        addr.town ||
        null
      );
    } catch (err) {
      this.logger.warn(`Nominatim district lookup failed: ${(err as Error).message}`);
      return null;
    }
  }
}
