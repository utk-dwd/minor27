import { useState } from 'react';
import { useUhiData } from './hooks/useUhiData';
import { reverseGeocode } from './services/api';
import SearchBar from './components/SearchBar';
import MapView from './components/MapView';
import InsightsPanel from './components/InsightsPanel';
import './App.css';

const DEFAULT = { lat: 22.7196, lng: 75.8577, name: 'Indore' };

export default function App() {
  const [loc, setLoc] = useState(DEFAULT);
  const [panelOpen, setPanelOpen] = useState(true);
  const [localityName, setLocalityName] = useState('Indore');

  const { cells, bbox, baseTemp, heatIndex, insights, gridLoading, insightsLoading, error, reload } = useUhiData(
    loc.lat,
    loc.lng,
  );

  const handleSearchSelect = async (lat: number, lng: number, displayName: string) => {
    setLoc({ lat, lng, name: displayName.split(',')[0] });
    const name = await reverseGeocode(lat, lng);
    setLocalityName(name || displayName.split(',')[0]);
  };

  return (
    <div className="app-root">
      <div className="map-area">
        <MapView lat={loc.lat} lng={loc.lng} cells={cells} bbox={bbox} />
        <div className="map-header">
          <span className="map-title">
            Urban Heat Island &middot; {localityName || loc.name}
            {baseTemp !== null && (
              <span style={{ fontWeight: 400, fontSize: 12, opacity: 0.7, marginLeft: 8 }}>
                {baseTemp}°C
              </span>
            )}
          </span>
          <button
            className={`toggle-panel-btn ${panelOpen ? 'active' : ''}`}
            onClick={() => setPanelOpen(!panelOpen)}
          >
            {panelOpen ? 'Hide Analysis' : 'Show Analysis'}
          </button>
        </div>
        <div className="search-overlay">
          <SearchBar onSelect={handleSearchSelect} />
        </div>
        {error && <div className="error-banner">Error: {error}</div>}
      </div>

      {panelOpen && (
        <InsightsPanel
          insights={insights}
          loading={insightsLoading}
          onClose={() => setPanelOpen(false)}
        />
      )}
    </div>
  );
}
