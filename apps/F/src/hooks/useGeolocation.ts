/**
 * hooks/useGeolocation.ts - Browser Geolocation Hook
 *
 * Detects the user's current location via the browser Geolocation API.
 * Returns lat/lon or falls back to Vijay Nagar, Indore (India).
 * Exposes setLocation for programmatic location updates from
 * search or map click events.
 */

import { useState, useEffect, useCallback } from 'react';
import { GeoLocation } from '../types';

const DEFAULT_LOCATION: GeoLocation = {
  lat: 23.1815,
  lon: 75.7768,
  name: 'Vijay Nagar',
};

export function useGeolocation() {
  const [location, setLocationState] = useState<GeoLocation>(DEFAULT_LOCATION);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!navigator.geolocation) {
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocationState({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          name: 'Your Location',
        });
        setLoading(false);
      },
      () => {
        setLoading(false);
      },
      { timeout: 5000 },
    );
  }, []);

  const setLocation = useCallback((loc: GeoLocation) => {
    setLocationState(loc);
  }, []);

  return { location, setLocation, loading, defaultLocation: DEFAULT_LOCATION };
}
