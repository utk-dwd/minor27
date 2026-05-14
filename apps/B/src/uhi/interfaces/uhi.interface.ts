export interface CacheEntry<T = unknown> {
  data: T;
  expiresAt: number;
}

export interface WeatherResponse {
  temp: number;
  humidity: number;
  heatIndex: number;
}

export interface OsmWay {
  id: number;
  type: 'way';
  tags: Record<string, string>;
  geometry: { lat: number; lon: number }[];
  center?: { lat: number; lon: number };
}

export interface OsmNode {
  id: number;
  type: 'node';
  lat: number;
  lon: number;
  tags: Record<string, string>;
}

export type OsmElement = OsmWay | OsmNode;

export interface OsmResponse {
  elements: (OsmWay | OsmNode)[];
}

export interface CategorizedFeatures {
  streets: OsmWay[];
  buildings: OsmWay[];
  green: (OsmWay | OsmNode)[];
  water: OsmWay[];
}

export interface UhiGridCell {
  lat: number;
  lng: number;
  uhi: number;
  adjustedTemp: number;
}

export interface GridResponse {
  gridSize: number;
  bbox: {
    south: number;
    west: number;
    north: number;
    east: number;
  };
  baseTemp: number;
  heatIndex: number;
  cells: UhiGridCell[];
}

export interface AIAnalysis {
  area: string;
  severity: 'Low' | 'Moderate' | 'High' | 'Extreme';
  riskLevel: string;
  peakTime: string;
  interventions: {
    action: string;
    cost: string;
    reduction: string;
  }[];
  flora: string[];
}

export interface ImdContext {
  sunrise: string | null;
  sunset: string | null;
  heatWarning: string | null;
  warningColor: string | null;
}

export interface UhiContext {
  baseTemp: number;
  heatIndex: number;
  streetCount: number;
  buildingCount: number;
  greenCount: number;
  waterCount: number;
  uhiMin: number;
  uhiMax: number;
  uhiAvg: number;
  hotCellPct: number;
  gridSize: number;
  bboxKm: number;
  imd: ImdContext | null;
}

export interface InsightResponse {
  analysis: AIAnalysis;
  meta: UhiContext;
}
