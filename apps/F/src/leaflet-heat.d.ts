/**
 * leaflet-heat.d.ts - Type Declaration for leaflet.heat Plugin
 *
 * Provides minimal TypeScript declarations so the heatLayer
 * function can be used without type errors.
 */

import 'leaflet';

declare module 'leaflet' {
  function heatLayer(
    latlngs: [number, number, number][],
    options?: Record<string, any>,
  ): any;
}
