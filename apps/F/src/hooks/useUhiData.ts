import { useState, useEffect, useRef, useCallback } from 'react';
import { fetchGrid, fetchInsights } from '../services/api';
import { UhiGridCell, AIAnalysis, GridBbox } from '../types';

export interface UhiDataResult {
  cells: UhiGridCell[] | null;
  bbox: GridBbox | null;
  baseTemp: number | null;
  heatIndex: number | null;
  insights: AIAnalysis | null;
  gridLoading: boolean;
  insightsLoading: boolean;
  error: string | null;
  reload: () => void;
}

export function useUhiData(lat: number, lng: number): UhiDataResult {
  const [cells, setCells] = useState<UhiGridCell[] | null>(null);
  const [bbox, setBbox] = useState<GridBbox | null>(null);
  const [baseTemp, setBaseTemp] = useState<number | null>(null);
  const [heatIndex, setHeatIndex] = useState<number | null>(null);
  const [insights, setInsights] = useState<AIAnalysis | null>(null);
  const [gridLoading, setGridLoading] = useState(false);
  const [insightsLoading, setInsightsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const load = useCallback(async () => {
    if (abortRef.current) abortRef.current.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    setError(null);
    setGridLoading(true);
    setInsights(null);

    try {
      const gridRes = await fetchGrid(lat, lng);
      if (ctrl.signal.aborted) return;

      setCells(gridRes.cells);
      setBbox(gridRes.bbox);
      setBaseTemp(gridRes.baseTemp);
      setHeatIndex(gridRes.heatIndex);
      setGridLoading(false);

      setTimeout(async () => {
        if (ctrl.signal.aborted) return;
        setInsightsLoading(true);
        try {
          const ins = await fetchInsights(lat, lng);
          if (!ctrl.signal.aborted) {
            setInsights(ins.analysis);
          }
        } catch {
          setInsights(null);
        }
        if (!ctrl.signal.aborted) setInsightsLoading(false);
      }, 200);
    } catch (err) {
      if (!ctrl.signal.aborted) {
        setError((err as Error).message);
        setGridLoading(false);
      }
    }
  }, [lat, lng]);

  useEffect(() => {
    load();
    return () => {
      if (abortRef.current) abortRef.current.abort();
    };
  }, [load]);

  return { cells, bbox, baseTemp, heatIndex, insights, gridLoading, insightsLoading, error, reload: load };
}
