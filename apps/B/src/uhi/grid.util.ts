import { UhiGridCell } from './interfaces/uhi.interface';
import { CategorizedFeatures, OsmWay, OsmNode } from './interfaces/uhi.interface';

const GRID = 20;
const RADIUS_M = 500;

const W_S = 1.0;
const W_B = 0.5;
const W_G = 1.5;
const W_W = 2.0;
const MAX_DELTA = 5;

interface Bbox {
  south: number;
  west: number;
  north: number;
  east: number;
}

function cellCenter(row: number, col: number, bbox: Bbox): { lat: number; lng: number } {
  const latStep = (bbox.north - bbox.south) / GRID;
  const lngStep = (bbox.east - bbox.west) / GRID;
  return {
    lat: bbox.south + (row + 0.5) * latStep,
    lng: bbox.west + (col + 0.5) * lngStep,
  };
}

function cellBbox(row: number, col: number, bbox: Bbox): Bbox {
  const latStep = (bbox.north - bbox.south) / GRID;
  const lngStep = (bbox.east - bbox.west) / GRID;
  return {
    south: bbox.south + row * latStep,
    west: bbox.west + col * lngStep,
    north: bbox.south + (row + 1) * latStep,
    east: bbox.west + (col + 1) * lngStep,
  };
}

function centroidInBbox(el: { center?: { lat: number; lon: number }; geometry?: { lat: number; lon: number }[] }, cBbox: Bbox): boolean {
  let lat: number;
  let lng: number;

  if (el.center) {
    lat = el.center.lat;
    lng = el.center.lon;
  } else if (el.geometry && el.geometry.length > 0) {
    const sumLat = el.geometry.reduce((s, p) => s + p.lat, 0);
    const sumLng = el.geometry.reduce((s, p) => s + p.lon, 0);
    lat = sumLat / el.geometry.length;
    lng = sumLng / el.geometry.length;
  } else {
    return false;
  }

  return lat >= cBbox.south && lat <= cBbox.north && lng >= cBbox.west && lng <= cBbox.east;
}

function nodeInBbox(node: OsmNode, cBbox: Bbox): boolean {
  return node.lat >= cBbox.south && node.lat <= cBbox.north
    && node.lon >= cBbox.west && node.lon <= cBbox.east;
}

export function generateGrid(
  centerLat: number,
  centerLng: number,
  features: CategorizedFeatures,
  baseTemp: number,
): { cells: UhiGridCell[]; bbox: Bbox } {
  const dLat = RADIUS_M / 111320;
  const dLng = RADIUS_M / (111320 * Math.cos((centerLat * Math.PI) / 180));

  const bbox: Bbox = {
    south: centerLat - dLat,
    west: centerLng - dLng,
    north: centerLat + dLat,
    east: centerLng + dLng,
  };

  const cellAreaM2 = ((RADIUS_M * 2) / GRID) ** 2;

  const streetCounts = Array.from({ length: GRID }, () => new Array(GRID).fill(0));
  const buildingCounts = Array.from({ length: GRID }, () => new Array(GRID).fill(0));
  const greenCounts = Array.from({ length: GRID }, () => new Array(GRID).fill(0));
  const waterCounts = Array.from({ length: GRID }, () => new Array(GRID).fill(0));

  for (let row = 0; row < GRID; row++) {
    for (let col = 0; col < GRID; col++) {
      const cb = cellBbox(row, col, bbox);

      for (const w of features.streets) {
        if (centroidInBbox(w, cb)) streetCounts[row][col]++;
      }
      for (const w of features.buildings) {
        if (centroidInBbox(w, cb)) buildingCounts[row][col]++;
      }
      for (const el of features.green) {
        if (el.type === 'node') {
          if (nodeInBbox(el as OsmNode, cb)) greenCounts[row][col]++;
        } else {
          if (centroidInBbox(el, cb)) greenCounts[row][col]++;
        }
      }
      for (const w of features.water) {
        if (centroidInBbox(w, cb)) waterCounts[row][col]++;
      }
    }
  }

  const uhiRaw: number[][] = Array.from({ length: GRID }, () => new Array(GRID).fill(0));

  for (let row = 0; row < GRID; row++) {
    for (let col = 0; col < GRID; col++) {
      uhiRaw[row][col] =
        W_S * streetCounts[row][col] / cellAreaM2 +
        W_B * buildingCounts[row][col] / cellAreaM2 -
        W_G * greenCounts[row][col] / cellAreaM2 -
        W_W * waterCounts[row][col] / cellAreaM2;
    }
  }

  const allRaw = uhiRaw.flat();
  const rawMin = Math.min(...allRaw);
  const rawMax = Math.max(...allRaw);
  const range = rawMax - rawMin || 1;

  const cells: UhiGridCell[] = [];

  for (let row = 0; row < GRID; row++) {
    for (let col = 0; col < GRID; col++) {
      const raw = uhiRaw[row][col];
      const uhi = (raw - rawMin) / range;
      const adjustedTemp = baseTemp + uhi * MAX_DELTA;
      const { lat, lng } = cellCenter(row, col, bbox);

      cells.push({
        lat: Math.round(lat * 100000) / 100000,
        lng: Math.round(lng * 100000) / 100000,
        uhi: Math.round(uhi * 1000) / 1000,
        adjustedTemp: Math.round(adjustedTemp * 10) / 10,
      });
    }
  }

  return { cells, bbox };
}
