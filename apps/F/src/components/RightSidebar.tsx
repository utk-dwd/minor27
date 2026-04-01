/**
 * components/RightSidebar.tsx - Right Analytics Sidebar
 *
 * Composes the right sidebar from three sub-components:
 * AnnualChart (real historical data), ForecastCard (live date/time),
 * and ActionPlan (real insights). GSAP slide-in animation
 * on the entire sidebar panel from the right.
 */

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { AnnualChart } from './AnnualChart';
import { ForecastCard } from './ForecastCard';
import { ActionPlan } from './ActionPlan';
import { InsightResult, AnnualMean } from '../types';

interface RightSidebarProps {
  insights: InsightResult | null;
  historical: AnnualMean[];
  localityName: string;
  loading: boolean;
}

export function RightSidebar({ insights, historical, localityName, loading }: RightSidebarProps) {
  const sidebarRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!sidebarRef.current) return;
    gsap.fromTo(
      sidebarRef.current,
      { opacity: 0, x: 40 },
      { opacity: 1, x: 0, duration: 0.6, ease: 'power2.out', delay: 0.2 },
    );
  }, []);

  return (
    <aside className="right-sidebar" ref={sidebarRef}>
      <AnnualChart bars={historical} loading={loading} />
      <ForecastCard localityName={localityName} loading={loading} />
      <ActionPlan insights={insights} loading={loading} localityName={localityName} />
    </aside>
  );
}
