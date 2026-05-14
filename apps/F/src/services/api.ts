const BASE = '/api';

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function fetchGrid(lat: number, lng: number) {
  return fetchJson<import('../types').GridResponse>(
    `${BASE}/uhi/grid?lat=${lat}&lng=${lng}`,
  );
}

export async function fetchInsights(lat: number, lng: number) {
  return fetchJson<import('../types').InsightResponse>(
    `${BASE}/uhi/insights?lat=${lat}&lng=${lng}`,
  );
}

export async function searchPlace(query: string) {
  const res = await fetch(
    `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&countrycodes=IN&limit=5`,
  );
  if (!res.ok) throw new Error('Search failed');
  return res.json() as Promise<import('../types').SearchResult[]>;
}

export async function reverseGeocode(lat: number, lng: number): Promise<string> {
  const res = await fetch(
    `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
  );
  if (!res.ok) return '';
  const data = await res.json();
  const addr = data.address || {};
  return addr.city || addr.town || addr.village || addr.suburb || addr.neighbourhood || '';
}
