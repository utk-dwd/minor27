/**
 * App.tsx - Root Dashboard Layout with View Navigation
 *
 * Orchestrates the entire dashboard: Header (navigation + search),
 * LeftSidebar, and the main content area which switches between
 * four views: HeatMap (map + right sidebar), Urgency List,
 * About, and Resources. GSAP crossfade animation on view changes.
 * All data is live from the backend API.
 */

import { useState, useCallback, useRef } from 'react';
import gsap from 'gsap';
import { Header } from './components/Header';
import { LeftSidebar } from './components/LeftSidebar';
import { MapView } from './components/MapView';
import { MapOverlayPanels } from './components/MapOverlayPanels';
import { RightSidebar } from './components/RightSidebar';
import { PageUrgencyList } from './components/PageUrgencyList';
import { PageAbout } from './components/PageAbout';
import { PageResources } from './components/PageResources';
import { LoadingSpinner } from './components/LoadingSpinner';
import { useGeolocation } from './hooks/useGeolocation';
import { useWeatherData } from './hooks/useWeatherData';
import { GeoLocation, ViewName } from './types';
import './App.css';

export default function App() {
  const { location, setLocation, defaultLocation } = useGeolocation();
  const data = useWeatherData(location.lat, location.lon);
  const [activeView, setActiveView] = useState<ViewName>('heatmap');
  const mainRef = useRef<HTMLDivElement>(null);

  const handleNavigate = useCallback(
    (view: ViewName) => {
      if (view === activeView) return;

      if (mainRef.current) {
        gsap.to(mainRef.current, {
          opacity: 0,
          duration: 0.2,
          ease: 'power2.in',
          onComplete: () => {
            setActiveView(view);
            gsap.to(mainRef.current, {
              opacity: 1,
              duration: 0.3,
              ease: 'power2.out',
            });
          },
        });
      } else {
        setActiveView(view);
      }
    },
    [activeView],
  );

  const handleLocationFound = useCallback(
    (loc: GeoLocation) => {
      setLocation(loc);
    },
    [setLocation],
  );

  const handleMapClick = useCallback(
    (lat: number, lon: number) => {
      setLocation({ lat, lon, name: `${lat.toFixed(4)}, ${lon.toFixed(4)}` });
    },
    [setLocation],
  );

  const handleRecenter = useCallback(() => {
    setLocation(defaultLocation);
  }, [setLocation, defaultLocation]);

  const displayName = data.localityName || location.name;

  return (
    <div className="dashboard">
      <Header
        activeView={activeView}
        onNavigate={handleNavigate}
        onLocationFound={handleLocationFound}
      />

      <div className="dashboard-body">
        <LeftSidebar onRecenter={handleRecenter} />

        <div className="dashboard-main" ref={mainRef}>
          {activeView === 'heatmap' && (
            <>
              <div className="heatmap-layout">
                <main className="heatmap-center">
                  <MapOverlayPanels
                    insights={data.insights}
                    localityName={displayName}
                    loading={data.loading}
                  />
                  <MapView
                    lat={location.lat}
                    lon={location.lon}
                    heatmapPoints={data.heatmap}
                    onMapClick={handleMapClick}
                    onRecenter={handleRecenter}
                  />

                  {data.loading && (
                    <div className="map-loading-overlay">
                      <LoadingSpinner size="large" label="Fetching heat data..." />
                    </div>
                  )}
                </main>

                <RightSidebar
                  insights={data.insights}
                  historical={data.historical}
                  localityName={displayName}
                  loading={data.loading}
                />
              </div>

              {data.error && <div className="error-banner">{data.error}</div>}
            </>
          )}

          {activeView === 'urgency' && (
            <PageUrgencyList
              heatmapPoints={data.heatmap}
              loading={data.loading}
              localityName={displayName}
            />
          )}

          {activeView === 'about' && <PageAbout />}

          {activeView === 'resources' && <PageResources />}
        </div>
      </div>
    </div>
  );
}
