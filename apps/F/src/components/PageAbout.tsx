/**
 * components/PageAbout.tsx - About Page View
 *
 * Displays project information, the AI algorithms used
 * (Dijkstra's, Gradient Boosting, Markov Decision Process),
 * and the technology stack. Animates in with GSAP stagger.
 */

import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export function PageAbout() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const items = containerRef.current.querySelectorAll('.about-card');
    gsap.fromTo(
      items,
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 0.5, stagger: 0.12, ease: 'power2.out' },
    );
  }, []);

  return (
    <div className="page-content" ref={containerRef}>
      <h2 className="page-title about-card">About This Project</h2>

      <div className="about-card about-section">
        <h3>Intelligent Urban Heatmap Insights</h3>
        <p>
          This application delivers an advanced web experience for visualizing
          and analyzing urban heat zones, powered by real-time weather data and
          AI-driven prediction models. Users can search any locality, view
          interactive heatmap overlays, and receive actionable insights for
          combating the urban heat island effect.
        </p>
      </div>

      <div className="about-card about-section">
        <h3>AI Models &amp; Algorithms</h3>
        <div className="about-grid">
          <div className="about-algo">
            <span className="algo-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#C4B7E6" strokeWidth="2">
                <circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><circle cx="18" cy="6" r="3"/>
                <line x1="8.5" y1="7.5" x2="15.5" y2="16.5"/><line x1="8.5" y1="6" x2="15" y2="6"/>
              </svg>
            </span>
            <h4>Dijkstra's Algorithm</h4>
            <p>Computes optimal intervention routes through heat zones for cost-effective cooling strategies.</p>
          </div>
          <div className="about-algo">
            <span className="algo-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FF9529" strokeWidth="2">
                <polyline points="4 18 8 14 12 16 16 10 20 6"/>
                <line x1="4" y1="4" x2="4" y2="20"/><line x1="4" y1="20" x2="20" y2="20"/>
              </svg>
            </span>
            <h4>Gradient Boosting</h4>
            <p>Ensemble ML models predict future heat trends for more accurate urban planning and early warnings.</p>
          </div>
          <div className="about-algo">
            <span className="algo-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4a90d9" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2"/>
                <line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/>
                <line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/>
              </svg>
            </span>
            <h4>Markov Decision Process</h4>
            <p>Time-dependent modeling for dynamic decision-making on when and where to deploy cooling interventions.</p>
          </div>
        </div>
      </div>

      <div className="about-card about-section">
        <h3>Technology Stack</h3>
        <div className="about-tags">
          {['React', 'Vite', 'NestJS', 'Leaflet', 'Open-Meteo API', 'GSAP', 'Turborepo', 'TypeScript'].map((t) => (
            <span key={t} className="about-tag">{t}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
