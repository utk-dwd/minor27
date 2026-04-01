/**
 * components/Header.tsx - Top Navigation Header Bar
 *
 * Dark charcoal header with lavender avatar, welcome text,
 * navigation links with active-state highlighting, and a
 * rounded search bar. GSAP fade-down entrance on mount.
 * Search triggers forwardGeocode and calls onLocationFound.
 */

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ViewName, GeoLocation } from '../types';
import { forwardGeocode } from '../services/api';
import { LoadingSpinner } from './LoadingSpinner';

interface HeaderProps {
  activeView: ViewName;
  onNavigate: (view: ViewName) => void;
  onLocationFound: (loc: GeoLocation) => void;
}

export function Header({ activeView, onNavigate, onLocationFound }: HeaderProps) {
  const headerRef = useRef<HTMLElement>(null);
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!headerRef.current) return;
    gsap.fromTo(
      headerRef.current,
      { opacity: 0, y: -20 },
      { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' },
    );
  }, []);

  async function handleSearch() {
    const trimmed = query.trim();
    if (!trimmed || searching) return;

    setSearching(true);
    const result = await forwardGeocode(trimmed);
    setSearching(false);

    if (result) {
      onLocationFound(result);
      if (activeView !== 'heatmap') onNavigate('heatmap');
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') handleSearch();
  }

  return (
    <header className="header" ref={headerRef}>
      <div className="header-left">
        <div className="header-avatar" />
        <span className="header-welcome">Welcome User!</span>
      </div>

      <nav className="header-nav">
        {([
          { key: 'heatmap' as ViewName, label: 'HeatMap', icon: 'pin' },
          { key: 'urgency' as ViewName, label: 'Urgency List', icon: null },
          { key: 'about' as ViewName, label: 'About', icon: null },
          { key: 'resources' as ViewName, label: 'Resources', icon: 'bookmark' },
        ]).map((item) => (
          <button
            key={item.key}
            className={`nav-link ${activeView === item.key ? 'nav-link--active' : ''}`}
            onClick={() => onNavigate(item.key)}
          >
            {item.icon === 'pin' && (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" />
              </svg>
            )}
            {item.icon === 'bookmark' && (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z" />
              </svg>
            )}
            {item.label}
          </button>
        ))}
      </nav>

      <div className="header-search">
        <input
          type="text"
          className="header-search-input"
          placeholder="Search area"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        {searching ? (
          <span className="header-search-icon">
            <LoadingSpinner size="small" />
          </span>
        ) : (
          <svg
            className="header-search-icon header-search-icon--clickable"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#888"
            strokeWidth="2"
            onClick={handleSearch}
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        )}
      </div>
    </header>
  );
}
