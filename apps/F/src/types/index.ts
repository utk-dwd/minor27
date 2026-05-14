export interface UhiGridCell {
  lat: number;
  lng: number;
  uhi: number;
  adjustedTemp: number;
}

export interface GridBbox {
  south: number;
  west: number;
  north: number;
  east: number;
}

export interface GridResponse {
  gridSize: number;
  bbox: GridBbox;
  baseTemp: number;
  heatIndex: number;
  cells: UhiGridCell[];
}

export interface Intervention {
  action: string;
  cost: string;
  reduction: string;
}

export interface AIAnalysis {
  area: string;
  severity: 'Low' | 'Moderate' | 'High' | 'Extreme';
  riskLevel: string;
  peakTime: string;
  interventions: Intervention[];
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

export interface SearchResult {
  lat: string;
  lon: string;
  display_name: string;
  boundingbox: string[];
}
