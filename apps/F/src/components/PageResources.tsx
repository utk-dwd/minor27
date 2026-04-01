/**
 * components/PageResources.tsx - Resources Page View
 *
 * Lists climate data sources, research references, and useful
 * external links related to urban heat island mitigation.
 * Animates cards in with GSAP stagger on mount.
 */

import { useEffect, useRef } from 'react';
import gsap from 'gsap';

const RESOURCES = [
  {
    category: 'Weather Data APIs',
    items: [
      { title: 'Open-Meteo', desc: 'Free weather API — current, forecast, and historical data with no API key required.' },
      { title: 'Ambee Climate API', desc: 'Hyperlocal environmental data including air quality, pollen, and weather.' },
      { title: 'Google Weather API', desc: 'Google\'s weather layer integration for high-fidelity forecasting.' },
    ],
  },
  {
    category: 'Research & References',
    items: [
      { title: 'Urban Heat Island Effect — EPA', desc: 'Comprehensive overview of causes, impacts, and mitigation strategies.' },
      { title: 'IPCC AR6 Report', desc: 'Latest climate science on global warming trends and projections.' },
      { title: 'NASA GISS Surface Temperature', desc: 'Global temperature anomaly datasets dating back to 1880.' },
    ],
  },
  {
    category: 'Mitigation Strategies',
    items: [
      { title: 'Cool Roofs Handbook', desc: 'Guide to reflective roofing materials and their thermal impact.' },
      { title: 'Urban Greening Toolkit', desc: 'Best practices for increasing vegetation cover in dense urban zones.' },
      { title: 'Permeable Pavement Design', desc: 'Engineering specifications for heat-reducing ground surfaces.' },
    ],
  },
];

export function PageResources() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const cards = containerRef.current.querySelectorAll('.resource-card');
    gsap.fromTo(
      cards,
      { opacity: 0, y: 25, scale: 0.97 },
      { opacity: 1, y: 0, scale: 1, duration: 0.45, stagger: 0.08, ease: 'power2.out' },
    );
  }, []);

  return (
    <div className="page-content" ref={containerRef}>
      <h2 className="page-title resource-card">Resources</h2>

      {RESOURCES.map((group) => (
        <div key={group.category} className="resource-card resource-group">
          <h3 className="resource-category">{group.category}</h3>
          <div className="resource-items">
            {group.items.map((item) => (
              <div key={item.title} className="resource-item">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="#C4B7E6">
                  <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z" />
                </svg>
                <div>
                  <h4>{item.title}</h4>
                  <p>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
