import { Injectable } from '@nestjs/common';
import { CacheEntry } from './interfaces/uhi.interface';

@Injectable()
export class CacheService {
  private store = new Map<string, CacheEntry>();

  get<T>(key: string): T | null {
    const entry = this.store.get(key) as CacheEntry<T> | undefined;
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return entry.data;
  }

  set<T>(key: string, data: T, ttlMs: number): void {
    this.store.set(key, { data, expiresAt: Date.now() + ttlMs });
  }

  weatherKey(lat: number, lng: number): string {
    const rLat = Math.round(lat * 1000) / 1000;
    const rLng = Math.round(lng * 1000) / 1000;
    return `weather:${rLat}:${rLng}`;
  }

  overpassKey(lat: number, lng: number): string {
    const rLat = Math.round(lat * 1000) / 1000;
    const rLng = Math.round(lng * 1000) / 1000;
    return `overpass:${rLat}:${rLng}`;
  }
}
