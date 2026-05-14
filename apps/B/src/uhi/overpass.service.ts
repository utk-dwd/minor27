import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { CacheService } from './cache.service';
import { CategorizedFeatures, OsmWay, OsmNode } from './interfaces/uhi.interface';

const TTL = 30 * 60 * 1000;
const TIMEOUT = 25000;
const RADIUS_M = 500;

const HIGHWAY_FILTER = '^(primary|secondary|tertiary|residential|service)$';
const GREEN_LANDUSE = '^(grass|recreation_ground)$';
const GREEN_LEISURE = '^(park|garden|pitch)$';
const TREE = '^(tree|tree_row)$';

@Injectable()
export class OverpassService {
  private readonly logger = new Logger(OverpassService.name);

  constructor(private readonly cache: CacheService) {}

  async fetchFeatures(lat: number, lng: number): Promise<CategorizedFeatures> {
    const key = this.cache.overpassKey(lat, lng);
    const cached = this.cache.get<CategorizedFeatures>(key);
    if (cached) return cached;

    const bbox = this.bboxAround(lat, lng, RADIUS_M);

    const query = [
      '[out:json][timeout:25];',
      `(way["highway"~"${HIGHWAY_FILTER}"](${bbox});`,
      ` way["building"](${bbox});`,
      ` way["landuse"~"${GREEN_LANDUSE}"](${bbox});`,
      ` way["leisure"~"${GREEN_LEISURE}"](${bbox});`,
      ` way["natural"="wood"](${bbox});`,
      ` node["natural"~"${TREE}"](${bbox});`,
      ` way["natural"="water"](${bbox});`,
      ` way["water"](${bbox});`,
      ` way["waterway"](${bbox});`,
      ');',
      'out geom;',
    ].join('\n');

    try {
      const url = process.env.OVERPASS_URL || 'https://overpass.kumi.systems/api/interpreter';
      const { data } = await axios.post(url, `data=${encodeURIComponent(query)}`, {
        timeout: TIMEOUT,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': '*/*',
          'User-Agent': 'UHI-Prototype/1.0',
        },
      });

      const elements = data?.elements || [];
      const result = this.categorize(elements);

      this.logger.log(
        `Overpass: streets=${result.streets.length} buildings=${result.buildings.length} green=${result.green.length} water=${result.water.length}`,
      );

      this.cache.set(key, result, TTL);
      return result;
    } catch (err) {
      this.logger.warn(`Overpass failed, using empty features. ${(err as Error).message}`);
      return { streets: [], buildings: [], green: [], water: [] };
    }
  }

  private categorize(elements: any[]): CategorizedFeatures {
    const streets: OsmWay[] = [];
    const buildings: OsmWay[] = [];
    const green: (OsmWay | OsmNode)[] = [];
    const water: OsmWay[] = [];

    for (const el of elements) {
      const tags = el.tags || {};

      if (el.type === 'way') {
        if (tags.highway && /^(primary|secondary|tertiary|residential|service)$/.test(tags.highway)) {
          streets.push(el);
        } else if (tags.building) {
          buildings.push(el);
        } else if (
          (tags.landuse && /^(grass|recreation_ground)$/.test(tags.landuse)) ||
          (tags.leisure && /^(park|garden|pitch)$/.test(tags.leisure)) ||
          tags.natural === 'wood'
        ) {
          green.push(el);
        } else if (tags.natural === 'water' || tags.water || tags.waterway) {
          water.push(el);
        }
      } else if (el.type === 'node') {
        if (tags.natural && /^(tree|tree_row)$/.test(tags.natural)) {
          green.push(el);
        }
      }
    }

    return { streets, buildings, green, water };
  }

  private bboxAround(lat: number, lng: number, radiusM: number): string {
    const dLat = radiusM / 111320;
    const dLng = radiusM / (111320 * Math.cos((lat * Math.PI) / 180));
    const s = (v: number) => v.toFixed(5);
    return `${s(lat - dLat)},${s(lng - dLng)},${s(lat + dLat)},${s(lng + dLng)}`;
  }
}
